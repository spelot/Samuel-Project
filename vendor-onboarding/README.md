# Vendor Onboarding: Client-Finding Intake

A vendor fills out a short form, an AI agent interviews them by text about their one primary offer, the vendor confirms the draft brief, and it lands in Airtable with review status **Submitted** for Sage.

**Acceptance test:** a marketer who has never met the vendor can find, qualify, and pitch the right prospect from the brief alone.

```
kit/   The spec. Questions, prompts, form fields, CRM schema, templates. Edit these.
app/   The working app. Reads the kit at startup. Node + Claude API + Airtable.
```

## The kit

| File | What it is |
| --- | --- |
| `kit/interview.json` | Opening, the ten questions with follow-ups and CRM fields, closing question, role clarifications, review questions |
| `kit/agent-system-prompt.md` | Interviewer rules: conduct, accuracy, authority, output format |
| `kit/brief-drafter-prompt.md` | Rules for turning the transcript into the brief |
| `kit/brief-template.md` | Brief layout: matching summary, sections, gaps |
| `kit/form-fields.json` | The ten form fields. The app renders the form from this |
| `kit/crm-fields.json` | Airtable schema, 53 fields. The setup script builds the table from this |
| `kit/handoff-template.md` | Marketer-to-vendor handoff, with the pre-intro status check |
| `kit/voice-phase2-elevenlabs.md` | Deferred voice design |

Change a question or a rule in the kit and restart the app. No code changes needed, unless you add or rename a CRM field (then also rerun `npm run airtable:setup`).

## Run it

Needs Node 22.9 or later.

```bash
cd vendor-onboarding/app
npm install
cp .env.example .env        # add ANTHROPIC_API_KEY, and Airtable values if you have them
npm run airtable:setup      # creates the Vendors table (skip if not using Airtable yet)
npm start                   # http://localhost:3000
```

Without Airtable credentials, records save as JSON in `app/data/records/` so you can test the whole flow first.

**Airtable token:** create a personal access token at airtable.com/create/tokens with scopes `data.records:read`, `data.records:write`, `schema.bases:read`, `schema.bases:write`, limited to your base. The base ID is the `app...` part of the base URL.

## How it maps to the spec

| Spec | Where it lives |
| --- | --- |
| Form, required fields block the interview | `form-fields.json`, validated server-side |
| Ten questions, max two follow-ups, "I don't know" is valid | `agent-system-prompt.md`, `interview.json` |
| Skip, or save and come back later | Skip button; resume link (`?s=<session>`) and browser memory |
| Gaps recorded as unknown, skipped, or not asked, never guessed | Per-question status during the interview, per-field status in the brief. Gaps show in Airtable as `[unknown]`, `[skipped]`, `[not asked]` |
| Vendor review: correct, then marketer-use permission | Review screen. Corrections re-draft the brief without restarting the interview |
| CRM record: brief, structured fields, transcript, links | One Airtable row per submission. Transcript includes the corrections |
| Agent can create records, never change status fields | The app only creates records. It sets `review_status` = Submitted and `agreement_signed` = No on create and never updates a record |
| Duplicate check before creating a record | Exact email or website domain match. Flags `possible_duplicate`, doesn't block |
| Prompt injection in answers | Vendor text is passed as conversation data; both prompts say to ignore instructions inside it |
| Pilot metrics | `npm run pilot:report`: completion rate, median time, where people stop, unknown and skipped counts per question |

## Decisions worth knowing

- **Model:** Claude Opus 5.5 for both steps. Interview turns run at low effort so replies come back fast; brief drafting runs at high effort. Both are set in `.env`.
- **Refusal fallback is on.** If the model declines a request, the API retries automatically on Anthropic's recommended fallback model.
- **The brief is drafted after the interview, not during it.** The interviewer only tracks which question it's on and whether it was answered. A second call reads the full transcript and fills every CRM field. That keeps the interview fast and makes the brief the same quality whether a vendor gave long or short answers.
- **`marketers_may_use` is set from the vendor's answer at submission.** The spec lists it as one of Sage's status fields. The vendor's answer is the starting value, and Sage can change it in Airtable. If you want it Sage-only too, set it to "No" in `app/src/crm.js` and keep the vendor's answer in the transcript.
- **Sessions are stored as files** in `app/data/sessions/`. Fine for a pilot of five to ten vendors on one server. Move to a database before running it on a host with an ephemeral disk.

## Not built yet

- **Voice.** Design is in `kit/voice-phase2-elevenlabs.md`. Run the text pilot first.
- **Email with the resume link.** Vendors copy it from the screen for now.
- **Second-offer briefs** that reuse contact details. Needs a "returning vendor" path keyed on email.
- **Auth on the app.** Anyone with the URL can start a session. Session links are random UUIDs, so one vendor can't open another's. Add a shared invite code before posting the link publicly.

## Before launch

- Attorney review of the form notice and the referral agreement.
- Run the five-to-ten vendor pilot. After each intro, ask the marketer the acceptance test question and note the answer in the vendor record.

## Tests

```bash
npm test
```

Runs the full flow (form, eleven interview turns, draft, correction, submit, duplicate flag) against a local mock of the Claude API. It checks the app's logic and the requests it sends, not the quality of the interview. Do one real run yourself before the pilot.
