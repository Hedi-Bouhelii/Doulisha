import type { AiOptions } from '@doulisha/ai';
import type { Tx } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import type { PaymentProvider, PaymentProviderId } from '@doulisha/payments';
import type { MediaStorage, StorageProvider } from '@doulisha/storage';
import type { PlannerStepName } from '@doulisha/templates';

import type { GoogleMaps } from './google-maps';
import type { WhatsAppAnswer } from './services/whatsapp-questions';
import type { TravelAdvisor } from './travel-advisor';

/**
 * Infrastructure the services need, injected by the app so the API package
 * never reads environment variables (and tests can pass fakes).
 */
export interface ServiceDeps {
  /** Runs `fn` in a database transaction (WebSocket Pool). */
  transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
  payments: Partial<Record<PaymentProviderId, PaymentProvider>>;
  /** Event wall photos (local keys, before MED). */
  storage: StorageProvider;
  /** Module MED: Cloudinary, or local disk without keys (ADR 0026). */
  media: MediaStorage;
  /** Absolute base URL of the web app, e.g. https://doulisha.tn. */
  appUrl: string;
  /**
   * Sends a message to a buyer (SMS, or email when there is no phone). The app
   * renders the text in the buyer's language. Optional: tests and scripts skip it.
   */
  notify?: (notice: BuyerNotice) => Promise<void>;
  /** SOC-01: e-mails a member the new trips of those they follow. Absent while e-mail is not set up. */
  sendNews?: (news: FollowNews) => Promise<void>;
  /** PRT-06: invites a past participant by e-mail. Absent while e-mail is not set up. */
  sendInvite?: (invite: TripInvite) => Promise<void>;
  /** WAP-02: WhatsApp messages to organizers. Absent while WHATSAPP_ENABLED is off. */
  whatsapp?:
    | {
        sendCode: (message: { to: string; locale: Locale; code: string }) => Promise<void>;
        /** WAP-01: answers someone who just wrote. */
        sendAnswer: (message: {
          to: string;
          locale: Locale;
          answer: WhatsAppAnswer;
        }) => Promise<void>;
        sendAlert: (
          alert: OrganizerAlert & {
            to: string;
            locale: Locale;
            eventId: string;
            eventTitle: string;
          },
        ) => Promise<void>;
      }
    | undefined;
  /** AI-01: absent without a key; every feature then does without it (D3). */
  ai?: AiOptions | undefined;
  /** Places, addresses and towns from Google Maps. Absent without a key: our catalog answers. */
  google?: GoogleMaps | undefined;
  /** Places of Tripadvisor, when Google does not answer (ADR 0034). Absent while it is off. */
  tripadvisor?: TravelAdvisor | undefined;
  /** Channels that really reach people. Absent: both. */
  channels?: { sms: boolean; email: boolean };
  /** Runs long work (telling every participant) after the answer. Absent: it runs at once. */
  background?: ((work: () => Promise<void>) => void) | undefined;
  /** Records a funnel step (F-04). Returns at once; absent when statistics are off. */
  track?: ((event: TrackedEvent) => void) | undefined;
}

export interface FollowNews {
  /** For the link that stops these e-mails. */
  userId: string;
  to: string;
  locale: Locale;
  trips: { slug: string; title: string; startsAt: Date; city: string | null; organizer: string }[];
  /** New trips that did not fit. */
  more: number;
}

export interface TripInvite {
  /** With the organizer, for the link that stops these e-mails. */
  userId: string;
  organizer: { id: string; name: string };
  to: string;
  locale: Locale;
  trip: { slug: string; title: string; startsAt: Date; city: string | null };
  note: string | null;
}

/** What just happened to an event, for the people who run it (WAP-02). */
export type OrganizerAlert =
  | {
      kind: 'new_booking';
      buyer: string;
      places: number;
      status: 'confirmed' | 'awaiting_payment' | 'waitlisted';
      /** "18/25", or "18" without a limit. */
      fill: string;
    }
  | { kind: 'receipt'; buyer: string; amountMillimes: number }
  | { kind: 'event_full'; places: number }
  | { kind: 'cancellation'; buyer: string; places: number; fill: string }
  | { kind: 'evening'; startsAt: Date; confirmed: number; waiting: number };

/** A funnel step. Never a name, phone, e-mail, address or free text. */
export interface TrackedEvent {
  name:
    | 'event_created'
    | 'event_published'
    | 'link_opened'
    | 'booking_started'
    | 'booking_confirmed'
    | 'proof_validated'
    | 'ticket_scanned'
    /** REC-07 */
    | `planner_${PlannerStepName}`
    /** Only joins `visit` with the account. */
    | null;
  /** The account, or the random id of a browser tab for visitors. */
  by: { userId: string } | { visit: string };
  /** Absent for the Planner's steps. */
  eventId?: string;
  /** An intent, a question or a refinement of the Planner. */
  detail?: string;
  /** `utm_source` of the shared link. */
  source?: string;
  /** The tab in which this account just booked. */
  visit?: string;
}

/** What happened to a booking, for the message sent to its buyer (ADR 0018). */
export interface BuyerNotice {
  kind:
    | 'booking_confirmed'
    | 'booking_reserved'
    | 'booking_waitlisted'
    | 'waitlist_offer'
    | 'payment_confirmed'
    | 'receipt_rejected'
    | 'reservation_cancelled'
    | 'reminder'
    | 'event_changed'
    | 'event_cancelled'
    | 'broadcast';
  locale: Locale;
  reference: string;
  /** The buyer, or the person the organizer added. */
  name: string;
  /** False for people the organizer added: the ticket page would not open for them. */
  hasPage: boolean;
  eventTitle: string;
  startsAt: Date;
  /** Venue, address and city; only the city while the address is hidden from this buyer. */
  place: string;
  /** Confirmed places, for the QR codes in the e-mail. */
  tickets: { fullName: string; ticketCode: string }[];
  /** When an unpaid reservation, or an offered place, lapses. */
  deadline?: Date | null;
  to: { phone: string | null; email: string | null };
  amountMillimes?: number;
  /** For rejected receipts: wrong_amount, unreadable, not_received or other. */
  reason?: string | null;
  note?: string | null;
}
