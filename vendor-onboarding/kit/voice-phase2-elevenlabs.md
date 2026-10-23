# Phase 2: Voice Interview on ElevenLabs

Not built in v1. Text runs the pilot first. Add voice when the text flow's completion rate and brief quality are known, so you can tell whether voice helps or hurts.

## Design

Same interview, same brief, same CRM record. Voice only replaces the chat box.

1. Vendor fills the same form in the app. The app creates the session as today.
2. Vendor picks "Talk instead of type." The app starts an ElevenLabs conversation and passes form answers as **dynamic variables** (`{{ contact_name }}`, `{{ company_name }}`, `{{ vendor_types }}`, `{{ primary_offer }}`, `{{ session_id }}`) through `conversation_initiation_client_data`.
3. The ElevenLabs agent runs the interview. When the call ends, a **`post_call_transcription`** webhook posts the transcript to the app, keyed by `session_id`.
4. The app drops that transcript into the same session and runs the existing brief-drafting step. Vendor review, submission, and Airtable are unchanged.

Keeping the brief drafting in the app (not in ElevenLabs data collection) means one schema, one prompt, and identical briefs from either channel.

## Agent prompt (six sections)

Build it from `agent-system-prompt.md`, mapped to ElevenLabs' required headings:

- **# Personality:** Sage's AI onboarding assistant. Brief, plain, neutral.
- **# Environment:** Voice call with an AI vendor who already filled a form. Form values arrive as dynamic variables.
- **# Tone:** One short question per turn. No lists read aloud. Don't read URLs or emails back.
- **# Goal:** The ten questions and closing question from `interview.json`, in order, max two follow-ups each.
- **# Guardrails:** Copy the Accuracy and Authority rules verbatim. Add the two voice-only rules below. This step is important: never promise clients, never negotiate, never say the vendor is approved.
- **# Tools:** End call (system tool) after the closing question.

## Voice-only rules

- **Recording consent comes first.** The first message asks for consent to record. If the vendor says no, end the call and point them back to the text interview. The form checkbox does not cover audio.
- **Links and handles go by text.** If the vendor mentions a link, ask them to add it in the form's links field instead of spelling it out.

## Settings to decide

- **Text normalization:** use `elevenlabs` (TTS-side). Transcripts stay clean for the brief-drafting step.
- **Webhook security:** verify the webhook signature before accepting a transcript. Check the current ElevenLabs docs for the header and secret setup.
- **Audio retention:** decide whether to keep `post_call_audio` at all. If not, don't enable it.

## Before launch

- Attorney review of the recording-consent wording (two-party consent states, including California).
- Scenario tests: vendor declines recording, vendor asks "how many clients will I get?", vendor tries to negotiate a referral fee, vendor says "skip" twice in a row.
- Run five voice interviews against five text interviews and compare completion time and brief usability.
