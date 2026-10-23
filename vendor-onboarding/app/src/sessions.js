// File-backed session store. One JSON file per vendor session, so a vendor
// can save and come back, and the pilot report can read every attempt.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DATA_DIR = path.resolve(process.env.DATA_DIR || "data");
const SESSIONS_DIR = path.join(DATA_DIR, "sessions");
fs.mkdirSync(SESSIONS_DIR, { recursive: true });

const ID_PATTERN = /^[0-9a-f-]{36}$/;
const fileFor = (id) => path.join(SESSIONS_DIR, `${id}.json`);

export function createSession(form, formStartedAt) {
  const now = new Date().toISOString();
  const session = {
    id: crypto.randomUUID(),
    stage: "interview", // interview -> review -> submitted
    created_at: now,
    form_started_at: formStartedAt || now,
    form,
    messages: [], // Claude API history, append-only
    transcript: [], // { role: "agent" | "vendor", text, at }
    current_question: 0,
    question_status: {},
    questions_for_sage: [],
    draft: null,
    corrections: [],
    marketers_may_use: null,
    submitted_at: null,
    crm_record_id: null,
  };
  saveSession(session);
  return session;
}

export function loadSession(id) {
  if (!ID_PATTERN.test(id || "")) return null;
  try {
    return JSON.parse(fs.readFileSync(fileFor(id), "utf8"));
  } catch {
    return null;
  }
}

export function saveSession(session) {
  session.updated_at = new Date().toISOString();
  const tmp = `${fileFor(session.id)}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(session, null, 2));
  fs.renameSync(tmp, fileFor(session.id));
}

export function listSessions() {
  return fs
    .readdirSync(SESSIONS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(SESSIONS_DIR, f), "utf8")));
}

// Serialize work per session so a double-click can't fork the history.
const locks = new Map();
export async function withSessionLock(id, fn) {
  const prev = locks.get(id) || Promise.resolve();
  let release;
  const next = new Promise((r) => (release = r));
  const chained = prev.then(() => next);
  locks.set(id, chained);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(id) === chained) locks.delete(id);
  }
}
