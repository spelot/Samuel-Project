// Loads the onboarding kit. The kit files are the source of truth for
// questions, prompts, form fields, and CRM schema; code only reads them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const KIT_DIR = path.resolve(here, "../../kit");

const readText = (name) => fs.readFileSync(path.join(KIT_DIR, name), "utf8");
const readJson = (name) => JSON.parse(readText(name));

// Markdown prompt files carry a human-facing header above the first "---".
const promptBody = (name) => {
  const text = readText(name);
  const idx = text.indexOf("\n---\n");
  return idx === -1 ? text : text.slice(idx + 5).trim();
};

export const interview = readJson("interview.json");
export const formFields = readJson("form-fields.json");
export const crmSchema = readJson("crm-fields.json");
export const briefTemplate = readText("brief-template.md");

const questionList = interview.questions
  .map((q) => `${q.id}. ${q.question}\n   Follow-ups if thin (max two): ${q.followups.join(" / ")}`)
  .join("\n");
const roleList = Object.entries(interview.role_clarifications)
  .map(([role, q]) => `- ${role}: "${q}"`)
  .join("\n");

export const agentSystemPrompt = `${promptBody("agent-system-prompt.md")}

## Opening text

${interview.opening}

## Questions

${questionList}

11. Closing: ${interview.closing.question}

## Role-specific clarification examples

${roleList}`;

export const drafterSystemPrompt = `${promptBody("brief-drafter-prompt.md")}

## Brief template

${briefTemplate}`;

// Every per-question CRM field, in interview order, plus the closing fields.
export const interviewFieldNames = [
  ...interview.questions.flatMap((q) => q.fields),
  ...interview.closing.fields,
];
