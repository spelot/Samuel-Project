// Writes the submitted vendor record to Airtable, or to data/records/ when
// Airtable isn't configured. This module only creates records. It never
// updates one, so review_status and agreement_signed stay Sage's to change.
import fs from "node:fs";
import path from "node:path";
import { interviewFieldNames } from "./kit.js";

const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = process.env;
const TABLE = process.env.AIRTABLE_TABLE || "Vendors";
const API = "https://api.airtable.com/v0";
const RECORDS_DIR = path.resolve(process.env.DATA_DIR || "data", "records");

export const airtableEnabled = Boolean(AIRTABLE_TOKEN && AIRTABLE_BASE_ID);

const GAP_LABEL = { unknown: "[unknown]", skipped: "[skipped]", not_asked: "[not asked]" };

async function airtable(method, urlPath, body) {
  const res = await fetch(`${API}/${AIRTABLE_BASE_ID}/${encodeURIComponent(TABLE)}${urlPath}`, {
    method,
    headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Airtable ${method} ${res.status}: ${await res.text()}`);
  return res.json();
}

export function websiteDomain(website) {
  if (!website || /^\s*none\s*$/i.test(website)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website.trim()}`);
    return url.hostname.toLowerCase().replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

const formulaString = (s) => `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

// Matches on exact email or website domain. Flags, never blocks: Sage decides.
async function findDuplicates(email, domain) {
  if (airtableEnabled) {
    const clauses = [`LOWER({email})=${formulaString(email.toLowerCase())}`];
    if (domain) clauses.push(`FIND(${formulaString(domain)}, LOWER({website}))`);
    const params = new URLSearchParams({ filterByFormula: `OR(${clauses.join(",")})`, pageSize: "10" });
    params.append("fields[]", "email");
    const data = await airtable("GET", `?${params}`);
    return data.records.map((r) => r.id);
  }
  if (!fs.existsSync(RECORDS_DIR)) return [];
  return fs
    .readdirSync(RECORDS_DIR)
    .map((f) => JSON.parse(fs.readFileSync(path.join(RECORDS_DIR, f), "utf8")))
    .filter(
      (r) =>
        r.fields.email?.toLowerCase() === email.toLowerCase() ||
        (domain && websiteDomain(r.fields.website) === domain),
    )
    .map((r) => r.id);
}

export function buildFields(session) {
  const { form, draft } = session;
  const transcript = session.transcript
    .map((t) => `[${t.at}] ${t.role === "agent" ? "Agent" : "Vendor"}: ${t.text}`)
    .join("\n\n");
  const corrections = session.corrections.map((c) => `[${c.at}] Vendor correction: ${c.text}`).join("\n\n");

  const fields = {
    contact_name: form.contact_name,
    email: form.email,
    phone: form.phone || undefined,
    company_name: form.company_name,
    vendor_types: form.vendor_types,
    primary_offer: form.primary_offer,
    website: form.website || undefined,
    links: form.links || undefined,
    source: form.source || undefined,
    notice_ack_at: form.notice_ack_at,
    questions_for_sage: session.questions_for_sage.join("\n") || undefined,
    match_send: draft.match_send,
    match_dont_send: draft.match_dont_send,
    qualifying_questions: draft.qualifying_questions.map((q, i) => `${i + 1}. ${q}`).join("\n"),
    brief: draft.brief_markdown,
    brief_confirmed_at: session.submitted_at,
    field_status: JSON.stringify(
      Object.fromEntries(Object.entries(draft.fields).map(([k, v]) => [k, v.status])),
      null,
      2,
    ),
    transcript: corrections ? `${transcript}\n\n--- Review ---\n\n${corrections}` : transcript,
    review_status: "Submitted",
    agreement_signed: "No",
    marketers_may_use: session.marketers_may_use,
    interview_minutes:
      Math.round(((Date.parse(session.submitted_at) - Date.parse(session.form_started_at)) / 60000) * 10) / 10,
    session_id: session.id,
  };
  for (const name of interviewFieldNames) {
    if (name === "referral_openness") continue;
    const f = draft.fields[name];
    fields[name] = f.status === "answered" ? f.value : GAP_LABEL[f.status];
  }
  fields.referral_openness = draft.referral_openness;
  return Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined && v !== ""));
}

export async function createVendorRecord(session) {
  const fields = buildFields(session);
  const dupes = await findDuplicates(fields.email, websiteDomain(fields.website));
  if (dupes.length) fields.possible_duplicate = dupes.join("\n");

  if (airtableEnabled) {
    const data = await airtable("POST", "", { records: [{ fields }], typecast: true });
    return data.records[0].id;
  }
  fs.mkdirSync(RECORDS_DIR, { recursive: true });
  const id = `local_${session.id}`;
  fs.writeFileSync(path.join(RECORDS_DIR, `${id}.json`), JSON.stringify({ id, fields }, null, 2));
  return id;
}
