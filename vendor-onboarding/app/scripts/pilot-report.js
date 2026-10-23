// Pilot metrics from local session files: completion rate, time to
// complete, where vendors drop off, and which questions produce gaps.
import { listSessions } from "../src/sessions.js";
import { interview } from "../src/kit.js";

const sessions = listSessions();
if (sessions.length === 0) {
  console.log("No sessions yet.");
  process.exit(0);
}

const total = interview.questions.length;
const submitted = sessions.filter((s) => s.stage === "submitted");
const finishedInterview = sessions.filter((s) => s.interview_completed_at);
const pct = (n) => `${Math.round((n / sessions.length) * 100)}%`;

const minutes = submitted
  .map((s) => (Date.parse(s.submitted_at) - Date.parse(s.form_started_at)) / 60000)
  .sort((a, b) => a - b);
const median = minutes.length ? minutes[Math.floor((minutes.length - 1) / 2)] : null;

console.log("COMPLETION");
console.log(`  Started:              ${sessions.length}`);
console.log(`  Finished interview:   ${finishedInterview.length} (${pct(finishedInterview.length)})`);
console.log(`  Submitted brief:      ${submitted.length} (${pct(submitted.length)})`);

console.log("\nTIME TO COMPLETE (form start to submit)");
if (median === null) console.log("  No submissions yet.");
else console.log(`  Median ${median.toFixed(1)} min · range ${minutes[0].toFixed(1)} to ${minutes.at(-1).toFixed(1)} min · target 20 to 25`);

console.log("\nWHERE UNFINISHED SESSIONS STOPPED");
const stopped = sessions.filter((s) => !s.interview_completed_at);
if (stopped.length === 0) console.log("  None.");
const counts = {};
for (const s of stopped) {
  const q = s.current_question;
  const label = q === 0 ? "before Q1" : q <= total ? `Q${q}` : "closing question";
  counts[label] = (counts[label] || 0) + 1;
}
for (const [label, n] of Object.entries(counts)) console.log(`  ${label}: ${n}`);

console.log("\nGAPS BY QUESTION (finished interviews)");
console.log("  Cut any question that keeps producing unknown or skipped.");
for (const q of interview.questions) {
  const statuses = finishedInterview.map((s) => s.question_status[q.id]);
  const unknown = statuses.filter((x) => x === "unknown").length;
  const skipped = statuses.filter((x) => x === "skipped").length;
  console.log(`  Q${String(q.id).padEnd(2)} unknown ${unknown} · skipped ${skipped} · ${q.question}`);
}

console.log("\nBRIEF USABILITY");
console.log("  Not measured here. Ask each marketer after an intro: could you find, qualify, and pitch from the brief alone?");
