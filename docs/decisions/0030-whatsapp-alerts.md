# 0030. WhatsApp alerts to organizers

- Status: Accepted
- Date: 2026-12-30

## Context

WAP-02 asks for alerts on the organizer's own WhatsApp. D7 allows only the official Cloud API, behind `WHATSAPP_ENABLED`. Meta delivers a message we start only when its template is approved, and charges for it. The hosting plan runs each scheduled job once a day.

## Decision

- **Client:** plain `fetch` calls to the Cloud API (`v27.0`), no new dependency. Errors carry Meta's code only, never the number.
- **Proof:** a number is used only after a code sent to it was typed back: 6 digits, 10 minutes, 5 tries, 5 codes a day per account and per number. The code is stored hashed. A number belongs to one account: the last to prove it.
- **Consent:** asking for the code is the opt-in; each alert has its switch, and unlinking deletes the number.
- **Recipients:** the event's creator and the owner of its organizer profile.
- **Sending:** in the background, after the answer. A failure is logged and never undoes the action. `whatsapp_messages` holds the limit of 40 alerts a day per person and the keys of alerts that go out once.
- **Summary:** a second scheduled job at 17:00 UTC (18:00 in Tunis).

## Consequences

- Template texts live in code and in `docs/whatsapp-templates.md`; a test keeps them equal. Changing one means a new approval by Meta.
- `whatsapp_messages` is separate from `notification_log`, whose rows belong to an order.
- Messages from organizers to Doulisha come through the webhook below.

## Questions (WAP-01, WAP-03, WAP-06, added 2026-12-30)

- **Webhook:** `/api/whatsapp`. A call counts only with Meta's signature (`X-Hub-Signature-256`, made with `WHATSAPP_APP_SECRET`) and for our own number. It is answered at once and the work runs after; Meta's id of the message is stored first, so a repeated delivery is answered once.
- **Who:** a linked number is its member, without their admin role. The answers come from the services of the dashboard, so rights and figures are the same. An unknown number gets one line a day; it is kept a week.
- **What:** how a trip stands, who has to pay, who starts where, and nine help subjects with their page. There is no tool that writes. When several trips fit, or none on the day asked, the organizer chooses; the assistant never picks silently.
- **Understanding:** word lists first; the AI gateway only for what they miss, and only to name the question. It is given nothing about the trips, and none of its words are sent.
- **Limits:** 60 answers a day per person; names but no phone numbers; what was written is not stored.
