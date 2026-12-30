import type { WhatsAppLocale, WhatsAppTemplateName } from './whatsapp-templates';

export interface SmsMessage {
  to: string;
  body: string;
}

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Pictures shown in the page as `cid:<id>` (QR codes). */
  images?: readonly { id: string; png: Buffer }[];
  /** News, not an answer to something they did: mail apps show their own "unsubscribe" button. */
  unsubscribeUrl?: string;
}

/** Sends SMS (OTP and critical reminders). Real providers arrive in Phase 6. */
export interface SmsSender {
  send(message: SmsMessage): Promise<void>;
}

/** Sends transactional e-mail. */
export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

/** WAP-02: an approved template, filled in. `path` is the page its button opens, without the leading slash. */
export interface WhatsAppMessage {
  /** E.164. */
  to: string;
  template: WhatsAppTemplateName;
  locale: WhatsAppLocale;
  values: readonly string[];
  path: string;
}

export interface WhatsAppCode {
  to: string;
  locale: WhatsAppLocale;
  code: string;
}

/**
 * WAP-01: a free answer, which Meta allows (and does not charge) within 24
 * hours of the person's own message. Longer texts than Meta takes are cut.
 */
export interface WhatsAppReply {
  to: string;
  body: string;
  /** Up to 3, titles of 20 characters. */
  buttons?: readonly { id: string; title: string }[];
  /** Up to 10 rows, titles of 24 characters and descriptions of 72. */
  list?: {
    button: string;
    rows: readonly { id: string; title: string; description?: string }[];
  };
}

export interface WhatsAppSender {
  send(message: WhatsAppMessage): Promise<void>;
  sendCode(message: WhatsAppCode): Promise<void>;
  reply(message: WhatsAppReply): Promise<void>;
}

export type OutboxEntry =
  | { channel: 'whatsapp'; sentAt: string; to: string; body: string }
  | ({ channel: 'sms'; sentAt: string } & SmsMessage)
  | ({ channel: 'email'; sentAt: string } & Omit<EmailMessage, 'images'>);
