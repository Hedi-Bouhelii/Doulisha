'use client';

import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

/** People Doulisha could not write to: a phone number opens a WhatsApp chat (COM-02). */
export function ContactYourself({
  people,
  text = '',
}: {
  people: { name: string; phone: string | null }[];
  /** Filled in the chat, ready to send. */
  text?: string;
}) {
  const t = useTranslations('Organizer');
  if (people.length === 0) return null;
  return (
    <div data-testid="contact-yourself">
      <p className="text-sm font-semibold">{t('contactTitle', { count: people.length })}</p>
      <ul className="mt-2 max-h-60 space-y-2 overflow-y-auto">
        {people.map((person, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-2 text-sm text-foreground"
          >
            <span className="min-w-0 flex-1">
              <span dir="auto" className="block truncate font-medium">
                {person.name}
              </span>
              <span className="ltr-nums text-xs text-muted-foreground">
                {person.phone ?? t('contactNoPhone')}
              </span>
            </span>
            {person.phone ? (
              <Button asChild variant="outline" size="sm" className="min-h-11">
                <a
                  href={`https://wa.me/${person.phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle aria-hidden="true" />
                  WhatsApp
                </a>
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
