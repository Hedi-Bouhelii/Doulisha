# Decisions

Decisions that settle the open questions of the cahier (section 16) so work can continue without waiting.
They take precedence over the cahier. The founder can change any of them; when that happens, update this file first.

Status: **Default** = chosen so work can proceed; the founder may revise it. **Confirmed** = decided by the founder.

| # | Topic | Decision | Status |
|---|---|---|---|
| D1 | Money collection | Doulisha does **not** collect or hold participants' money. Payments stay offline (D17, bank transfer with proof, cash at the door); Doulisha records and tracks them. Do not build online payment (Konnect, Flouci), payouts, commissions or cost split. A payment ledger table may be designed so online payment can be added later. | Default |
| D2 | Wording and legal posture | Use "join a trip" / "rejoindre une sortie", never "buy a trip" or "travel agency" wording. Doulisha is an intermediary platform; the organizer is responsible for the trip. | Default |
| D3 | AI model provider | Provider-agnostic AI gateway (module AI-01). Configured by environment variables (`AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`). Must support structured (JSON-schema) outputs and handle Arabic, French, English and Tunisian Darija. If no key is set, AI features run on a deterministic fallback (Planner question bank only, template captions) and show no error to users. | Default |
| D4 | Names of the two doors | Traveler side: **Doulisha**. Organizer side: **Doulisha for Organizers** (route `/organizers`). | Default |
| D5 | Places as paying customers | Not before V1. In phase 1 the places catalog is imported from OpenStreetMap only; no claim flow, no paid listings. | Default |
| D6 | Domain | Keep the current Vercel domain. Every absolute URL (links, Open Graph, e-mails, WhatsApp) comes from `NEXT_PUBLIC_SITE_URL`, so switching domains later is a configuration change. | Default |
| D7 | WhatsApp | Official **WhatsApp Cloud API** directly (no unofficial gateway). Everything behind the feature flag `WHATSAPP_ENABLED`. The founder creates the Meta business account, number and templates; until then, build and test with mocks. | Default |
| D8 | Media provider | **Cloudinary**, following the MED rules (cahier section 6 and `cahier-v2.1-details.md`). | Confirmed (cahier v2.1) |
| D9 | Places data | OpenStreetMap data imported into our own database by a scheduled job; never queried live from the app. Attribution "© OpenStreetMap contributors" wherever catalog data shows. | Confirmed (cahier v2.2) |
| D10 | Missing accounts or keys | Never block on them. Build the feature behind a flag with a mock or fallback, list the missing key in `docs/founder-actions.md`, and move on. | Default |
| D11 | Production | `main` deploys the live product. Only the founder merges into `main`. Claude Code works on branches and merges into `develop` (preview deployments). | Default |
