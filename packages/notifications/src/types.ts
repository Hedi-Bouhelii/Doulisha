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

export type OutboxEntry =
  | ({ channel: 'sms'; sentAt: string } & SmsMessage)
  | ({ channel: 'email'; sentAt: string } & Omit<EmailMessage, 'images'>);
