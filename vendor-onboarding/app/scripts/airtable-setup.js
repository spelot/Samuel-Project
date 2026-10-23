// Creates the Vendors table in your Airtable base from kit/crm-fields.json,
// or adds any fields missing from an existing table. Safe to re-run.
// Needs a personal access token with schema.bases:read and schema.bases:write.
import { crmSchema } from "../src/kit.js";

const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = process.env;
const TABLE = process.env.AIRTABLE_TABLE || crmSchema.table;
if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
  console.error("Set AIRTABLE_TOKEN and AIRTABLE_BASE_ID in .env first.");
  process.exit(1);
}

const META = `https://api.airtable.com/v0/meta/bases/${AIRTABLE_BASE_ID}/tables`;
async function call(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${await res.text()}`);
  return res.json();
}

const toAirtable = ({ name, type, description, options }) => ({
  name,
  type,
  ...(description ? { description } : {}),
  ...(options ? { options } : {}),
});

const { tables } = await call("GET", META);
const existing = tables.find((t) => t.name === TABLE);

if (!existing) {
  await call("POST", META, { name: TABLE, fields: crmSchema.fields.map(toAirtable) });
  console.log(`Created table "${TABLE}" with ${crmSchema.fields.length} fields.`);
} else {
  const have = new Set(existing.fields.map((f) => f.name));
  const missing = crmSchema.fields.filter((f) => !have.has(f.name));
  for (const field of missing) {
    await call("POST", `${META}/${existing.id}/fields`, toAirtable(field));
    console.log(`Added field ${field.name}`);
  }
  console.log(missing.length ? `Done. Added ${missing.length} fields.` : `Table "${TABLE}" already has every field.`);
}
