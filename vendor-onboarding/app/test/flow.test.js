// End-to-end flow against a mock Claude API: form -> interview -> draft ->
// correction -> submit -> local CRM record. Checks the app's state machine
// and request shapes, not the model's interviewing quality.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requests = [];
let mock, app, appUrl, dataDir;

const fieldNames = JSON.parse(fs.readFileSync(path.join(appDir, "../kit/interview.json"), "utf8"));
const names = [...fieldNames.questions.flatMap((q) => q.fields), ...fieldNames.closing.fields];

function briefJson(corrected) {
  const fields = Object.fromEntries(
    names.map((n) => [n, n === "visible_signals" ? { value: "", status: "unknown" } : { value: `${n} answer`, status: "answered" }]),
  );
  if (corrected) fields.pricing = { value: "From $3,000 per build", status: "answered" };
  return {
    fields,
    referral_openness: "open",
    match_send: "Dental groups with 3+ locations missing after-hours calls.",
    match_dont_send: "Solo practices.",
    qualifying_questions: ["How many calls go unanswered?", "Who owns the phone system?", "Budget this quarter?"],
    brief_markdown: `# Client-Finding Brief: Acme Voice\n\n> **Send this vendor clients who:** dental groups\n\n## Pricing and fit\n- ${corrected ? "From $3,000" : "From $2,000"}`,
  };
}

function interviewJson(assistantTurns) {
  const q = assistantTurns + 1; // opening asks Q1
  const complete = q > 11; // Q1-10, then closing (11), then done
  return {
    reply: complete ? "Thanks. Your draft brief is next." : `Question ${q}?`,
    current_question: complete ? 12 : q,
    question_status: assistantTurns === 0 ? "none" : assistantTurns === 6 ? "unknown" : "answered",
    questions_for_sage: assistantTurns === 3 ? ["How are referral fees paid?"] : [],
    interview_complete: complete,
  };
}

function sendJson(res, text) {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({
    id: "msg_mock", type: "message", role: "assistant", model: "claude-opus-5-5",
    content: [{ type: "text", text }], stop_reason: "end_turn", stop_sequence: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  }));
}

function sendStream(res, text) {
  res.writeHead(200, { "content-type": "text/event-stream" });
  const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  ev("message_start", { message: { id: "msg_mock", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 } } });
  ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  ev("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
  ev("content_block_stop", { index: 0 });
  ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 1 } });
  ev("message_stop", {});
  res.end();
}

before(async () => {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "vendor-onboarding-test-"));
  mock = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const body = JSON.parse(raw);
      requests.push({ url: req.url, headers: req.headers, body });
      const system = typeof body.system === "string" ? body.system : "";
      if (system.startsWith("You turn a vendor onboarding interview")) {
        const corrected = body.messages[0].content.includes("<vendor_corrections>");
        return sendStream(res, JSON.stringify(briefJson(corrected)));
      }
      const assistantTurns = body.messages.filter((m) => m.role === "assistant").length;
      sendJson(res, JSON.stringify(interviewJson(assistantTurns)));
    });
  });
  await new Promise((r) => mock.listen(0, r));
  const port = 4100 + Math.floor(Math.random() * 500);
  appUrl = `http://localhost:${port}`;
  app = spawn(process.execPath, ["src/server.js"], {
    cwd: appDir,
    env: {
      ...process.env, PORT: String(port), DATA_DIR: dataDir,
      ANTHROPIC_API_KEY: "test", ANTHROPIC_BASE_URL: `http://localhost:${mock.address().port}`,
      AIRTABLE_TOKEN: "", AIRTABLE_BASE_ID: "",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise((r) => app.stdout.on("data", (d) => d.toString().includes("running") && r()));
});

after(() => {
  app?.kill();
  mock?.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

const post = async (p, body) => {
  const res = await fetch(appUrl + p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body || {}) });
  return { status: res.status, data: await res.json() };
};

const form = {
  contact_name: "Dana Ruiz", email: "dana@acmevoice.ai", company_name: "Acme Voice",
  vendor_types: ["voice agent builder", "not a real option"], primary_offer: "After-hours voice receptionist for dental groups",
  website: "https://www.acmevoice.ai", notice_ack: true, form_started_at: new Date(Date.now() - 22 * 60000).toISOString(),
};

test("rejects a form without the notice checkbox", async () => {
  const { status, data } = await post("/api/sessions", { ...form, notice_ack: false });
  assert.equal(status, 400);
  assert.match(data.error, /Notice/);
});

test("full flow: form, interview, review, correction, submit", async () => {
  let { status, data } = await post("/api/sessions", form);
  assert.equal(status, 200);
  assert.equal(data.stage, "interview");
  assert.equal(data.current_question, 1);
  const id = data.id;

  // First request: static system prompt, form passed as data, fallbacks on.
  const first = requests.find((r) => !r.body.stream);
  assert.equal(first.body.model, "claude-opus-5-5");
  assert.equal(first.body.fallbacks, "default");
  assert.match(first.headers["anthropic-beta"], /server-side-fallback-2026-07-01/);
  assert.equal(first.body.output_config.effort, "low");
  assert.equal(first.body.output_config.format.type, "json_schema");
  assert.ok(first.body.messages[0].content.includes("<vendor_form>"));
  assert.ok(!first.body.system.includes("dana@acmevoice.ai"), "system prompt stays static and cacheable");

  for (let i = 0; i < 11; i++) {
    ({ status, data } = await post(`/api/sessions/${id}/answer`, { text: i === 5 ? "I don't know" : `Answer ${i + 1}` }));
    assert.equal(status, 200, JSON.stringify(data));
  }
  assert.equal(data.stage, "review");
  assert.match(data.brief, /From \$2,000/);

  // History replayed append-only: no client-side parse fields sent back.
  const last = requests.filter((r) => !r.body.stream).at(-1);
  for (const m of last.body.messages.filter((m) => m.role === "assistant")) {
    for (const b of m.content) assert.ok(!("parsed_output" in b));
  }

  ({ data } = await post(`/api/sessions/${id}/answer`, { text: "late answer" }));
  assert.match(data.error, /already finished/);

  ({ status, data } = await post(`/api/sessions/${id}/revise`, { corrections: "Pricing starts at $3,000." }));
  assert.equal(status, 200);
  assert.match(data.brief, /From \$3,000/);

  ({ status } = await post(`/api/sessions/${id}/submit`, {}));
  assert.equal(status, 400, "must answer the marketer-sharing question");

  ({ status, data } = await post(`/api/sessions/${id}/submit`, { marketers_may_use: "Yes" }));
  assert.equal(status, 200);
  assert.equal(data.stage, "submitted");

  const record = JSON.parse(fs.readFileSync(path.join(dataDir, "records", `local_${id}.json`), "utf8"));
  const f = record.fields;
  assert.equal(f.review_status, "Submitted");
  assert.equal(f.agreement_signed, "No");
  assert.equal(f.marketers_may_use, "Yes");
  assert.deepEqual(f.vendor_types, ["voice agent builder"]);
  assert.equal(f.visible_signals, "[unknown]");
  assert.equal(f.pricing, "From $3,000 per build");
  assert.equal(f.referral_openness, "open");
  assert.match(f.questions_for_sage, /referral fees/);
  assert.match(f.transcript, /Vendor correction: Pricing starts at \$3,000/);
  assert.ok(f.interview_minutes >= 21 && f.interview_minutes < 30);
  assert.equal(f.possible_duplicate, undefined);

  // Every CRM field written exists in the Airtable schema.
  const schema = JSON.parse(fs.readFileSync(path.join(appDir, "../kit/crm-fields.json"), "utf8"));
  const known = new Set(schema.fields.map((x) => x.name));
  for (const k of Object.keys(f)) assert.ok(known.has(k), `unknown CRM field ${k}`);

  const session = JSON.parse(fs.readFileSync(path.join(dataDir, "sessions", `${id}.json`), "utf8"));
  assert.equal(session.question_status["6"], "unknown");

  ({ data } = await post(`/api/sessions/${id}/submit`, { marketers_may_use: "No" }));
  assert.match(data.error, /can't be submitted/, "no resubmission");
});

test("second vendor with the same website domain is flagged as a duplicate", async () => {
  let { data } = await post("/api/sessions", { ...form, email: "other@acmevoice.ai", website: "acmevoice.ai/team" });
  const id = data.id;
  for (let i = 0; i < 11; i++) ({ data } = await post(`/api/sessions/${id}/answer`, { text: "ok" }));
  ({ data } = await post(`/api/sessions/${id}/submit`, { marketers_may_use: "No" }));
  const record = JSON.parse(fs.readFileSync(path.join(dataDir, "records", `local_${id}.json`), "utf8"));
  assert.match(record.fields.possible_duplicate, /^local_/);
});

test("unknown session ids are rejected", async () => {
  const res = await fetch(`${appUrl}/api/sessions/../../etc/passwd`);
  assert.equal(res.status, 404);
});
