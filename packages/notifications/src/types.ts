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

export interface WhatsAppSender {
  send(message: WhatsAppMessage): Promise<void>;
  sendCode(message: WhatsAppCode): Promise<void>;
}

export type OutboxEntry =
  | { channel: 'whatsapp'; sentAt: string; to: string; body: string }
  | ({ channel: 'sms'; sentAt: string } & SmsMessage)
  | ({ channel: 'email'; sentAt: string } & Omit<EmailMessage, 'images'>);
