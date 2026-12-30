'use client';

import { getDirection, type Locale } from '@doulisha/i18n';
import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { WhatsAppIcon } from '@/components/doulisha/social-icons';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CAPTION_NETWORKS, type CaptionNetwork } from '@/lib/studio';

import { LanguageTabs } from './language-tabs';

type Texts = Record<CaptionNetwork, string>;

/** STU-02: a caption per network, to change and paste. */
export function Captions({
  initialLocale,
  captions,
}: {
  initialLocale: Locale;
  captions: Record<Locale, Texts>;
}) {
  const t = useTranslations('Studio');
  const [locale, setLocale] = useState(initialLocale);
  const [texts, setTexts] = useState(captions);
  const [copied, setCopied] = useState<CaptionNetwork | null>(null);

  async function copy(network: CaptionNetwork) {
    try {
      await navigator.clipboard.writeText(texts[locale][network]);
      setCopied(network);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Without access to the clipboard, the text is selected to be copied by hand.
      const field = document.getElementById(`caption-${network}`);
      if (field instanceof HTMLTextAreaElement) field.select();
    }
  }

  return (
    <section aria-labelledby="captions-title">
      <h2 id="captions-title" className="mb-1 font-sans text-lg font-semibold">
        {t('captions')}
      </h2>
      <p className="mb-5 text-sm text-muted-foreground">{t('captionsHint')}</p>
      <LanguageTabs value={locale} onChange={setLocale} testId="caption-language" />
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {CAPTION_NETWORKS.map((network) => (
          <div
            key={network}
            className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4"
          >
            <Label htmlFor={`caption-${network}`}>{t(`networks.${network}`)}</Label>
            <Textarea
              id={`caption-${network}`}
              dir={getDirection(locale)}
              value={texts[locale][network]}
              rows={12}
              onChange={(e) =>
                setTexts({ ...texts, [locale]: { ...texts[locale], [network]: e.target.value } })
              }
              data-testid={`caption-${network}`}
            />
            <div className="mt-auto flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="min-h-11"
                onClick={() => void copy(network)}
                data-testid={`caption-copy-${network}`}
              >
                {copied === network ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copied === network ? t('copied') : t('copy')}
              </Button>
              {network === 'whatsapp' ? (
                <Button asChild variant="outline" className="min-h-11">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(texts[locale].whatsapp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon className="size-5 text-[#25A55F]" />
                    {t('share')}
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
