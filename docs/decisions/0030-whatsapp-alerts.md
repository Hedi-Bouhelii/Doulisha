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
- Messages from organizers to Doulisha need a webhook, which comes with WAP-01 in phase 2.
