import type { Tx } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import type { PaymentProvider, PaymentProviderId } from '@doulisha/payments';
import type { MediaStorage, StorageProvider } from '@doulisha/storage';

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
  /** Channels that really reach people. Absent: both. */
  channels?: { sms: boolean; email: boolean };
  /** Runs long work (telling every participant) after the answer. Absent: it runs at once. */
  background?: ((work: () => Promise<void>) => void) | undefined;
  /** Records a funnel step (F-04). Returns at once; absent when statistics are off. */
  track?: ((event: TrackedEvent) => void) | undefined;
}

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
    /** Only joins `visit` with the account. */
    | null;
  /** The account, or the random id of a browser tab for visitors. */
  by: { userId: string } | { visit: string };
  eventId: string;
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
