import type { EmailSender, SmsSender } from './types';

/**
 * Stands in for a provider that is not set up on the live site: nothing is
 * sent, and the log says so without the recipient or the message (codes and
 * phone numbers do not belong in server logs).
 */
export function createMissingSender(channel: 'sms' | 'email'): SmsSender & EmailSender {
  return {
    send() {
      console.warn(`${channel} not sent: no provider is configured.`);
      return Promise.resolve();
    },
  };
}
