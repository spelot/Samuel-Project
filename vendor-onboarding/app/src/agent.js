// Claude calls: one interview turn at a time, then brief drafting and revision.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { agentSystemPrompt, drafterSystemPrompt, interview, interviewFieldNames } from "./kit.js";

const client = new Anthropic();
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
// Interview turns are short chat replies; drafting is the hard part.
const INTERVIEW_EFFORT = process.env.INTERVIEW_EFFORT || "low";
const DRAFT_EFFORT = process.env.DRAFT_EFFORT || "high";

// Server-side fallback: if the model declines, the API retries on
// Anthropic's recommended substitute instead of returning the refusal.
const FALLBACK = { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };

const CLOSING_QUESTION = interview.questions.length + 1;
const DONE = CLOSING_QUESTION + 1;

export class AgentError extends Error {}

const TurnSchema = z.object({
  reply: z.string(),
  current_question: z.number().int(),
  question_status: z.enum(["answered", "unknown", "skipped", "none"]),
  questions_for_sage: z.array(z.string()),
  interview_complete: z.boolean(),
});

const FieldSchema = z.object({
  value: z.string(),
  status: z.enum(["answered", "unknown", "skipped", "not_asked"]),
});

const BriefSchema = z.object({
  fields: z.object(Object.fromEntries(interviewFieldNames.map((n) => [n, FieldSchema]))),
  referral_openness: z.enum(["open", "not open", "needs discussion", "unknown", "skipped", "not asked"]),
  match_send: z.string(),
  match_dont_send: z.string(),
  qualifying_questions: z.array(z.string()),
  brief_markdown: z.string(),
});

function checkStop(message) {
  if (message.stop_reason === "refusal") {
    throw new AgentError("The assistant couldn't continue with that answer. Try rephrasing it, or skip the question.");
  }
  if (message.stop_reason === "max_tokens") {
    throw new AgentError("The response was cut off. Please try again.");
  }
  if (!message.parsed_output) {
    throw new AgentError("The assistant's response couldn't be read. Please try again.");
  }
}

// Replay content unchanged (thinking blocks included) so history stays
// append-only; only drop the SDK's client-side parse result.
const replayable = (content) =>
  content.map((block) => {
    if (block.type !== "text" || !("parsed_output" in block)) return block;
    const { parsed_output, ...rest } = block;
    return rest;
  });

const formBlock = (form) =>
  `<vendor_form>\n${JSON.stringify(form, null, 2)}\n</vendor_form>`;

/**
 * Advance the interview by one turn. Pass vendorText = null to start.
 * Mutates and returns the session; the caller saves it.
 */
export async function interviewTurn(session, vendorText) {
  const now = new Date().toISOString();
  if (session.messages.length === 0) {
    session.messages.push({
      role: "user",
      content: `${formBlock(session.form)}\n\nThe vendor submitted the form above. Send your opening and question 1.`,
    });
  } else {
    session.messages.push({ role: "user", content: vendorText });
    session.transcript.push({ role: "vendor", text: vendorText, at: now });
  }

  let message;
  try {
    message = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      ...FALLBACK,
      cache_control: { type: "ephemeral" },
      system: agentSystemPrompt,
      messages: session.messages,
      output_config: { effort: INTERVIEW_EFFORT, format: betaZodOutputFormat(TurnSchema) },
    });
    checkStop(message);
  } catch (err) {
    // Roll back the vendor turn so a retry doesn't double it.
    session.messages.pop();
    if (vendorText !== null) session.transcript.pop();
    throw err;
  }

  const turn = message.parsed_output;
  session.messages.push({ role: "assistant", content: replayable(message.content) });
  session.transcript.push({ role: "agent", text: turn.reply, at: new Date().toISOString() });

  if (turn.question_status !== "none" && session.current_question >= 1) {
    session.question_status[session.current_question] = turn.question_status;
  }
  session.questions_for_sage.push(...turn.questions_for_sage);
  session.current_question = turn.interview_complete
    ? DONE
    : Math.min(Math.max(turn.current_question, 1), CLOSING_QUESTION);
  if (turn.interview_complete) {
    session.interview_completed_at = new Date().toISOString();
  }
  return { reply: turn.reply, complete: turn.interview_complete };
}

const transcriptText = (session) =>
  session.transcript.map((t) => `${t.role === "agent" ? "Agent" : "Vendor"}: ${t.text}`).join("\n\n");

const statusText = (session) => {
  const lines = interview.questions.map(
    (q) => `Q${q.id}: ${session.question_status[q.id] || "not recorded"}`,
  );
  lines.push(`Closing: ${session.question_status[CLOSING_QUESTION] || "not recorded"}`);
  return lines.join("\n");
};

async function runDrafter(userContent) {
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    ...FALLBACK,
    system: drafterSystemPrompt,
    messages: [{ role: "user", content: userContent }],
    output_config: { effort: DRAFT_EFFORT, format: betaZodOutputFormat(BriefSchema) },
  });
  const message = await stream.finalMessage();
  checkStop(message);
  return message.parsed_output;
}

export async function draftBrief(session) {
  session.draft = await runDrafter(
    `${formBlock(session.form)}

<question_status>
${statusText(session)}
</question_status>

<transcript>
${transcriptText(session)}
</transcript>

Draft the client-finding brief and fields.`,
  );
  return session.draft;
}

export async function reviseBrief(session, corrections) {
  const all = [...session.corrections, { text: corrections, at: new Date().toISOString() }];
  session.draft = await runDrafter(
    `${formBlock(session.form)}

<transcript>
${transcriptText(session)}
</transcript>

<current_draft>
${JSON.stringify(session.draft, null, 2)}
</current_draft>

<vendor_corrections>
${all.map((c) => c.text).join("\n\n")}
</vendor_corrections>

Apply the vendor's corrections to the draft. Change nothing else.`,
  );
  session.corrections = all;
  return session.draft;
}
