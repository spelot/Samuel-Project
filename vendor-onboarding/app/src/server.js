import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { formFields, interview } from "./kit.js";
import { createSession, loadSession, saveSession, withSessionLock } from "./sessions.js";
import { AgentError, draftBrief, interviewTurn, reviseBrief } from "./agent.js";
import { airtableEnabled, createVendorRecord } from "./crm.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.resolve(here, "../public")));

const MAX_ANSWER_CHARS = 4000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// What the browser may see. Never the raw API history.
const publicView = (s) => ({
  id: s.id,
  stage: s.stage,
  company_name: s.form.company_name,
  primary_offer: s.form.primary_offer,
  current_question: s.current_question,
  total_questions: interview.questions.length,
  transcript: s.transcript.map(({ role, text }) => ({ role, text })),
  brief: s.draft?.brief_markdown ?? null,
  marketers_may_use: s.marketers_may_use,
});

const asyncRoute = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err instanceof AgentError) return res.status(502).json({ error: err.message });
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(503).json({ error: "The assistant is busy. Wait a minute and try again." });
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Claude API error:", err.status, err.message);
      return res.status(502).json({ error: "The assistant is unavailable right now. Your progress is saved." });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Your progress is saved." });
  }
};

function withSession(handler) {
  return asyncRoute(async (req, res) => {
    if (!loadSession(req.params.id)) return res.status(404).json({ error: "Session not found." });
    await withSessionLock(req.params.id, async () => {
      const session = loadSession(req.params.id); // re-read inside the lock
      await handler(req, res, session);
    });
  });
}

function cleanForm(body) {
  const form = {};
  const errors = [];
  for (const field of formFields.fields) {
    let value = body[field.name];
    if (field.type === "multiselect") {
      value = (Array.isArray(value) ? value : []).filter((v) => field.options.includes(v));
      if (field.required && value.length === 0) errors.push(field.label);
      form[field.name] = value;
    } else if (field.type === "checkbox") {
      if (field.required && value !== true) errors.push("Notice acknowledgement");
      form[field.crm_field] = value === true ? new Date().toISOString() : null;
    } else {
      value = typeof value === "string" ? value.trim().slice(0, 2000) : "";
      if (field.required && !value) errors.push(field.label);
      form[field.name] = value;
    }
  }
  if (form.email && !EMAIL.test(form.email)) errors.push("A valid email");
  return { form, errors };
}

app.get("/api/config", (_req, res) => {
  res.json({ form: formFields.fields, total_questions: interview.questions.length, review_questions: interview.review_questions });
});

app.post(
  "/api/sessions",
  asyncRoute(async (req, res) => {
    const { form, errors } = cleanForm(req.body || {});
    if (errors.length) return res.status(400).json({ error: `Required: ${errors.join(", ")}` });
    const started = Date.parse(req.body.form_started_at);
    const session = createSession(form, Number.isFinite(started) ? new Date(started).toISOString() : null);
    // The session exists from here on. If the opening call fails, return the
    // session anyway so the browser can retry via /start without re-entering the form.
    try {
      await withSessionLock(session.id, () => interviewTurn(session, null));
      saveSession(session);
      res.json(publicView(session));
    } catch (err) {
      console.error("Opening turn failed:", err.message);
      res.json({ ...publicView(session), error: "The assistant didn't start. Press Retry." });
    }
  }),
);

app.get("/api/sessions/:id", withSession(async (_req, res, session) => res.json(publicView(session))));

// Retry the opening if the first call failed after the session was created.
app.post(
  "/api/sessions/:id/start",
  withSession(async (_req, res, session) => {
    if (session.messages.length === 0) {
      await interviewTurn(session, null);
      saveSession(session);
    }
    res.json(publicView(session));
  }),
);

app.post(
  "/api/sessions/:id/answer",
  withSession(async (req, res, session) => {
    if (session.stage !== "interview") return res.status(409).json({ error: "The interview is already finished." });
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text) return res.status(400).json({ error: "Type an answer, or press Skip." });
    if (text.length > MAX_ANSWER_CHARS) {
      return res.status(400).json({ error: `Keep answers under ${MAX_ANSWER_CHARS} characters.` });
    }
    const { complete } = await interviewTurn(session, text);
    saveSession(session);
    if (complete) {
      await draftBrief(session);
      session.stage = "review";
      saveSession(session);
    }
    res.json(publicView(session));
  }),
);

// Re-run drafting if the interview finished but drafting failed.
app.post(
  "/api/sessions/:id/draft",
  withSession(async (_req, res, session) => {
    if (session.stage === "interview" && session.interview_completed_at) {
      await draftBrief(session);
      session.stage = "review";
      saveSession(session);
    }
    res.json(publicView(session));
  }),
);

app.post(
  "/api/sessions/:id/revise",
  withSession(async (req, res, session) => {
    if (session.stage !== "review") return res.status(409).json({ error: "There's no draft to correct yet." });
    const text = typeof req.body?.corrections === "string" ? req.body.corrections.trim() : "";
    if (!text) return res.status(400).json({ error: "Tell us what to correct." });
    if (text.length > MAX_ANSWER_CHARS) {
      return res.status(400).json({ error: `Keep corrections under ${MAX_ANSWER_CHARS} characters.` });
    }
    await reviseBrief(session, text);
    saveSession(session);
    res.json(publicView(session));
  }),
);

app.post(
  "/api/sessions/:id/submit",
  withSession(async (req, res, session) => {
    if (session.stage !== "review") return res.status(409).json({ error: "This brief can't be submitted right now." });
    const share = req.body?.marketers_may_use;
    if (share !== "Yes" && share !== "No") {
      return res.status(400).json({ error: "Answer whether Sage may share this brief with his marketers." });
    }
    session.marketers_may_use = share;
    session.submitted_at = new Date().toISOString();
    session.crm_record_id = await createVendorRecord(session);
    session.stage = "submitted";
    saveSession(session);
    res.json(publicView(session));
  }),
);

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Vendor onboarding running on http://localhost:${port}`);
  console.log(airtableEnabled ? "CRM: Airtable" : "CRM: local files in data/records (set AIRTABLE_TOKEN and AIRTABLE_BASE_ID for Airtable)");
});
