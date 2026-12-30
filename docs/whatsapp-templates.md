# WhatsApp message templates (WAP-02)

WhatsApp only delivers a message we start when Meta has approved its template. Create these in
**WhatsApp Manager → Message templates**, each in the three languages, with exactly these names and
texts. The texts come from `packages/notifications/src/whatsapp-templates.ts`; a test fails when the
two differ. The Arabic texts need a read by an Arabic speaker before they are submitted.

## doulisha_code

- Category: **Authentication**, with a **Copy code** button. Meta writes the text.
- Code expiry: 10 minutes. Languages: French, English, Arabic.

The five templates below:

- Category: **Utility**.
- One button, type **Visit website**, URL type **Dynamic**: `https://<the site's domain>/{{1}}`.
  Sample for the button: `fr/organizer/events/123`.

## doulisha_new_booking

Variables and samples: `{{1}}` event (Randonnée à Zaghouan), `{{2}}` buyer (Amira B.), `{{3}}` places (2), `{{4}}` status (confirmée), `{{5}}` places taken (18/25).

French (fr), button "Ouvrir l’événement":

```text
Nouvelle réservation pour {{1}}.
Nom : {{2}}
Places : {{3}}
État : {{4}}
Remplissage : {{5}} places prises.
```

English (en), button "Open the event":

```text
New booking for {{1}}.
Name: {{2}}
Places: {{3}}
Status: {{4}}
So far: {{5}} places taken.
```

Arabic (ar), button "فتح الفعالية":

```text
حجز جديد في {{1}}.
الاسم: {{2}}
الأماكن: {{3}}
الحالة: {{4}}
المجموع: {{5}} من الأماكن المحجوزة.
```

## doulisha_receipt

Variables and samples: `{{1}}` event (Randonnée à Zaghouan), `{{2}}` buyer (Amira B.), `{{3}}` amount (90 DT).

French (fr), button "Vérifier le reçu":

```text
Un reçu de paiement est à vérifier pour {{1}}.
Nom : {{2}}
Montant attendu : {{3}}.
La place est gardée en attendant votre réponse.
```

English (en), button "Check the receipt":

```text
A payment receipt is waiting for you, for {{1}}.
Name: {{2}}
Amount due: {{3}}.
The place is kept until you answer.
```

Arabic (ar), button "مراجعة الوصل":

```text
وصل دفع ينتظر مراجعتك في {{1}}.
الاسم: {{2}}
المبلغ المنتظر: {{3}}.
المكان محفوظ إلى حين إجابتك.
```

## doulisha_event_full

Variables and samples: `{{1}}` event (Randonnée à Zaghouan), `{{2}}` places (25).

French (fr), button "Ouvrir l’événement":

```text
Bonne nouvelle : {{1}} est complet, avec {{2}} places prises.
```

English (en), button "Open the event":

```text
Good news: {{1}} is full, with {{2}} places taken.
```

Arabic (ar), button "فتح الفعالية":

```text
خبر سار: اكتمل العدد في {{1}}، مع {{2}} من الأماكن المحجوزة.
```

## doulisha_cancellation

Variables and samples: `{{1}}` event (Randonnée à Zaghouan), `{{2}}` buyer (Amira B.), `{{3}}` places (2), `{{4}}` places taken (16/25).

French (fr), button "Ouvrir l’événement":

```text
Une réservation a été annulée pour {{1}}.
Nom : {{2}}
Places libérées : {{3}}
Il reste {{4}} places prises.
```

English (en), button "Open the event":

```text
A booking was cancelled for {{1}}.
Name: {{2}}
Places freed: {{3}}
There are now {{4}} places taken.
```

Arabic (ar), button "فتح الفعالية":

```text
تم إلغاء حجز في {{1}}.
الاسم: {{2}}
الأماكن المحررة: {{3}}
بقي {{4}} من الأماكن المحجوزة.
```

## doulisha_evening

Variables and samples: `{{1}}` event (Randonnée à Zaghouan), `{{2}}` date and time (samedi 3 octobre à 07:00), `{{3}}` confirmed places (22), `{{4}}` places waiting for payment (3).

French (fr), button "Voir la liste":

```text
C’est demain : {{1}}, {{2}}.
Places confirmées : {{3}}
En attente de paiement : {{4}}
La liste des participants est prête.
```

English (en), button "See the list":

```text
It is tomorrow: {{1}}, {{2}}.
Confirmed places: {{3}}
Waiting for payment: {{4}}
Your participant list is ready.
```

Arabic (ar), button "عرض القائمة":

```text
الموعد غدا: {{1}}، {{2}}.
الأماكن المؤكدة: {{3}}
في انتظار الدفع: {{4}}
قائمة المشاركين جاهزة.
```
