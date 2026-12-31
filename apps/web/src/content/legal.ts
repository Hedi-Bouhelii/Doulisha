import type { Locale } from '@doulisha/i18n';

/**
 * Draft Privacy, Terms and data deletion texts (ADR 0019). Written from what
 * the app really stores and does; not legal advice. To be checked against
 * Tunisian personal-data law (organic law 2004-63) before a public launch.
 * Operator and contact decided by the founder on 2026-09-29; the contact is
 * replaced by NEXT_PUBLIC_SUPPORT_EMAIL when it is set (F-08).
 */
export const LEGAL_CONTACT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'bouhelii.hedi@gmail.com';
export const LEGAL_UPDATED = new Date('2026-12-30T00:00:00+01:00');

export type LegalKind = 'privacy' | 'terms' | 'dataDeletion' | 'organizerAgreement';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalDocument {
  intro: string;
  sections: LegalSection[];
}

const fr: Record<LegalKind, LegalDocument> = {
  privacy: {
    intro:
      'Doulisha est une plateforme pour découvrir, organiser et réserver des événements et activités en Tunisie. Cette page explique quelles données Doulisha enregistre, pourquoi, et comment vous gardez la main dessus.',
    sections: [
      {
        heading: 'Qui est responsable de vos données',
        paragraphs: [
          `Le service est Doulisha, un projet en cours de développement. Pour toute question sur vos données : ${LEGAL_CONTACT}.`,
        ],
      },
      {
        heading: 'Ce que nous enregistrons',
        items: [
          'Votre compte : nom, numéro de téléphone et/ou adresse e-mail, ville, mot de passe (enregistré chiffré, jamais en clair).',
          'Si vous vous connectez avec Google ou Facebook : votre nom, votre adresse e-mail (si le service la fournit), votre photo de profil et l’identifiant de votre compte chez ce service. Nous ne lisons ni vos amis, ni vos publications, et nous ne publions rien en votre nom.',
          'Vos réservations : les noms, téléphones et e-mails des participants que vous indiquez, les réponses aux questions de l’organisateur, le point de rendez-vous choisi, les billets et leurs QR codes, les entrées validées à l’accueil.',
          'Les paiements : le moyen de paiement choisi, les montants, les reçus D17 ou de virement que vous envoyez, et les décisions de l’organisateur (paiement confirmé ou reçu refusé).',
          'Les organisateurs : les informations de leur profil public (nom, présentation, photos, liens vers leurs réseaux, contacts) et les coordonnées de paiement qu’ils choisissent de montrer aux acheteurs (numéro D17, RIB).',
          'Les invitations privées : la liste des invités et leurs réponses.',
          'Le lien par lequel vous êtes arrivé sur un événement (par exemple « partagé sur WhatsApp »), pour que l’organisateur sache quels partages fonctionnent.',
        ],
      },
      {
        heading: 'Pourquoi',
        items: [
          'Vous connecter et protéger votre compte (codes par SMS ou e-mail, mot de passe, Google, Facebook).',
          'Réserver des places, émettre les billets et permettre à l’organisateur de gérer son événement (liste des participants, paiements, accueil).',
          'Vous envoyer les messages liés à vos réservations : codes, confirmation de paiement, reçu refusé, réservation annulée, rappels.',
          'Afficher les profils publics des organisateurs et les événements publics.',
        ],
        paragraphs: ['Doulisha n’affiche pas de publicité et ne vend pas vos données.'],
      },
      {
        heading: 'Qui voit quoi',
        items: [
          'L’organisateur d’un événement voit les informations des participants de cet événement : noms, contacts, réponses, paiements et reçus.',
          'Les personnes qu’il désigne pour l’aider à l’entrée voient les noms, téléphones et billets de cet événement, jusqu’au lendemain.',
          'Si vous cochez la case prévue à la réservation, il peut vous inviter à ses prochains événements : une fois par semaine au plus. Vous arrêtez quand vous voulez, par le lien de l’e-mail ou dans « Mon compte ».',
          'Les événements privés ne sont jamais listés ni indexés par les moteurs de recherche ; leur liste d’invités n’est visible que par les hôtes et les invités.',
          'Le profil public d’un organisateur est visible par tous.',
        ],
      },
      {
        heading: 'Prestataires techniques',
        paragraphs: [
          'Pour fonctionner, Doulisha utilise des prestataires qui traitent des données pour son compte : Neon (base de données), Vercel (hébergement du site), Google et Meta (Facebook) uniquement pour la connexion si vous la choisissez. Certains de ces serveurs se trouvent hors de Tunisie, notamment aux États-Unis. Un service d’envoi de SMS sera ajouté avant le lancement public ; cette page sera mise à jour.',
          'S’y ajoutent, lorsque la fonction est active : Cloudinary (photos et reçus de paiement), Resend (envoi des e-mails), Sentry (rapports d’erreurs, dont nous retirons les noms, contacts et liens privés) et PostHog (statistiques d’utilisation, sans nom, contact ni adresse IP). WhatsApp (Meta) reçoit les alertes et les réponses que demande un organisateur qui a relié son numéro ; elles peuvent contenir le nom des participants et les montants, jamais leur téléphone. Le numéro d’une personne sans compte qui nous écrit sur WhatsApp est effacé après une semaine. Les cartes sont dessinées avec OpenFreeMap, qui reçoit l’adresse IP et la zone affichée, jamais votre compte ni votre position exacte. Lorsque Google Maps est actif, Google reçoit les mots cherchés, votre position arrondie à environ un kilomètre si vous la partagez, et, pour la carte et les photos, votre adresse IP ; jamais votre nom ni votre compte. Lorsque les lieux de Tripadvisor sont actifs, un service tiers (Travel Advisor, sur RapidAPI) reçoit l’activité et la zone cherchées, à environ un kilomètre près, et Tripadvisor reçoit votre adresse IP lorsque ses photos s’affichent ; jamais votre nom ni votre compte. Un fournisseur d’IA (Anthropic ou OpenAI) peut recevoir la phrase que vous écrivez pour chercher une sortie, le titre et la description d’un événement pour en proposer une accroche, ou la question qu’un organisateur nous écrit sur WhatsApp pour la comprendre, sans votre nom ni votre compte.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'Doulisha utilise uniquement les cookies nécessaires : garder votre session ouverte, retenir votre langue et permettre de réserver sans compte (session invitée). Aucun cookie publicitaire ni de suivi. Pour nos statistiques, un numéro aléatoire reste dans l’onglet du navigateur et disparaît quand vous le fermez.',
        ],
      },
      {
        heading: 'Combien de temps',
        paragraphs: [
          'Vos données de compte sont gardées tant que votre compte existe. Les traces des réservations et des paiements peuvent être gardées plus longtemps lorsque c’est nécessaire pour les organisateurs et la comptabilité, puis supprimées.',
        ],
      },
      {
        heading: 'Vos droits',
        paragraphs: [
          `Vous pouvez demander à consulter, corriger ou supprimer vos données en écrivant à ${LEGAL_CONTACT}. Vous pouvez aussi retirer Google ou Facebook de votre compte à tout moment depuis « Mon compte ». Pour supprimer votre compte, voir la page « Suppression des données ».`,
        ],
      },
      {
        heading: 'Modifications',
        paragraphs: [
          'Cette politique peut évoluer avec le service. La date de mise à jour figure en haut de la page.',
        ],
      },
    ],
  },
  terms: {
    intro:
      'Ces conditions s’appliquent à toute personne qui utilise Doulisha : participants, invités, hôtes d’invitations privées et organisateurs.',
    sections: [
      {
        heading: 'Le service',
        paragraphs: [
          'Doulisha permet de découvrir des événements et activités, de réserver des places, de créer des événements et d’envoyer des invitations privées. Doulisha est un projet en cours de développement : des fonctions peuvent changer, être interrompues ou comporter des erreurs.',
        ],
      },
      {
        heading: 'Votre compte',
        items: [
          'Donnez des informations exactes et gardez votre mot de passe et vos codes pour vous.',
          'Vous êtes responsable de ce qui est fait depuis votre compte.',
          'Vous pouvez vous connecter par code (SMS ou e-mail), par mot de passe, ou avec Google ou Facebook.',
        ],
      },
      {
        heading: 'Organisateurs',
        items: [
          'L’organisateur est seul responsable de son événement : exactitude des informations, sécurité, autorisations, déroulement et remboursements selon la politique d’annulation affichée sur l’événement.',
          'Les paiements par D17, virement ou espèces sont versés directement à l’organisateur. Doulisha ne reçoit pas et ne garde pas cet argent.',
          'L’organisateur n’utilise les données des participants que pour son événement et, s’ils l’ont accepté, pour les inviter aux suivants. Il ne les revend pas, ne les publie pas et respecte la loi organique n° 2004-63 sur la protection des données personnelles.',
          'Les remboursements sont dus et versés par l’organisateur, qui a reçu l’argent, selon la politique d’annulation affichée. S’il annule l’événement, il rembourse tout.',
          'Avant de publier son premier événement, l’organisateur accepte l’accord organisateur.',
        ],
      },
      {
        heading: 'Participants',
        items: [
          'Une réservation est confirmée quand le billet affiche son QR code. Pour D17 et le virement, cela arrive quand l’organisateur a confirmé le paiement.',
          'Respectez les règles de l’organisateur et les consignes de sécurité.',
          'Les annulations et remboursements suivent la politique affichée sur l’événement.',
        ],
      },
      {
        heading: 'Contenus',
        paragraphs: [
          'Vous restez propriétaire de ce que vous publiez (textes, photos). Vous autorisez Doulisha à l’afficher pour faire fonctionner le service. Les contenus illégaux, trompeurs, haineux ou qui portent atteinte à autrui sont interdits et peuvent être retirés, et le compte suspendu.',
        ],
      },
      {
        heading: 'Événements privés',
        items: [
          'Une invitation privée n’est jamais listée ni proposée aux moteurs de recherche. Toute personne qui a le lien peut l’ouvrir : partagez-le avec soin.',
          'La liste des invités n’est visible que par les hôtes et les invités, et l’hôte peut la masquer aux invités.',
          'L’hôte n’utilise les réponses et les contacts de ses invités que pour cet événement.',
        ],
      },
      {
        heading: 'Responsabilité',
        paragraphs: [
          'Doulisha met en relation participants et organisateurs mais n’organise pas les événements. Dans la limite permise par la loi, Doulisha n’est pas responsable du déroulement d’un événement ni des échanges d’argent entre participants et organisateurs.',
        ],
      },
      {
        heading: 'Droit applicable et contact',
        paragraphs: [
          `Ces conditions sont régies par le droit tunisien. Pour toute question : ${LEGAL_CONTACT}. Elles peuvent évoluer ; la date de mise à jour figure en haut de la page.`,
        ],
      },
    ],
  },
  organizerAgreement: {
    intro:
      'Cet accord s’applique à toute personne qui publie un événement sur Doulisha. Vous l’acceptez une fois, avant votre première publication, en plus des conditions d’utilisation.',
    sections: [
      {
        heading: 'Votre événement',
        items: [
          'Vous êtes responsable de votre événement : informations exactes, sécurité des participants, encadrement, assurance et autorisations nécessaires.',
          'Certaines activités sont réglementées en Tunisie, par exemple la vente de voyages organisés. Vérifiez que vous avez le droit de les proposer.',
          'Doulisha est un intermédiaire : elle n’organise pas l’événement et ne le garantit pas.',
        ],
      },
      {
        heading: 'L’argent',
        items: [
          'Les participants vous paient directement (D17, virement, espèces). Doulisha ne reçoit pas cet argent et ne prend pas de commission.',
          'Vous confirmez les paiements que vous avez vraiment reçus, et vous remboursez selon la politique d’annulation affichée.',
          'Si vous annulez l’événement, vous remboursez entièrement les participants.',
        ],
      },
      {
        heading: 'Les données des participants',
        items: [
          'Vous voyez les noms, contacts, réponses et reçus des participants pour organiser cet événement, et pour rien d’autre.',
          'Vous ne les vendez pas, ne les publiez pas et ne les ajoutez pas à une liste publicitaire sans leur accord.',
          'Vous gardez en sécurité les listes exportées (Excel, PDF) et vous les supprimez quand elles ne servent plus. La loi organique n° 2004-63 s’applique à vous aussi.',
        ],
      },
      {
        heading: 'Contenus et respect',
        items: [
          'Vous avez le droit d’utiliser les textes et photos que vous publiez.',
          'Les événements illégaux, trompeurs, haineux ou dangereux sont retirés, et le compte peut être suspendu.',
          `Une question ou un problème : ${LEGAL_CONTACT}.`,
        ],
      },
    ],
  },
  dataDeletion: {
    intro:
      'Vous pouvez à tout moment demander la suppression de votre compte Doulisha et de vos données.',
    sections: [
      {
        heading: 'Demander la suppression',
        items: [
          `Écrivez à ${LEGAL_CONTACT} avec pour objet « Suppression de compte ».`,
          'Envoyez-le depuis l’adresse e-mail de votre compte, ou indiquez le numéro de téléphone de votre compte, pour que nous puissions vérifier qu’il s’agit bien de vous.',
          'Nous supprimons le compte dans un délai de 30 jours et vous le confirmons par écrit.',
        ],
      },
      {
        heading: 'Ce qui est supprimé',
        items: [
          'Votre compte, votre profil et votre photo.',
          'Les connexions Google ou Facebook liées à votre compte.',
          'Votre profil organisateur et ses photos, si vous en avez un.',
        ],
      },
      {
        heading: 'Ce qui peut être gardé',
        paragraphs: [
          'Les traces des réservations et paiements déjà effectués peuvent être gardées lorsque c’est nécessaire pour les organisateurs et la comptabilité, sans être liées à un compte actif, puis supprimées.',
        ],
      },
      {
        heading: 'Retirer Doulisha de Google ou Facebook',
        items: [
          'Depuis Doulisha : « Mon compte » → « Moyens de connexion » → « Retirer ».',
          'Depuis Facebook : Paramètres → Applications et sites web → Doulisha → Retirer.',
          'Depuis Google : myaccount.google.com → Sécurité → Applications tierces connectées → Doulisha → Supprimer l’accès.',
        ],
      },
    ],
  },
};

const en: Record<LegalKind, LegalDocument> = {
  privacy: {
    intro:
      'Doulisha is a platform to discover, organize and book events and activities in Tunisia. This page explains what data Doulisha stores, why, and how you stay in control.',
    sections: [
      {
        heading: 'Who is responsible for your data',
        paragraphs: [
          `The service is Doulisha, a project in development. For any question about your data: ${LEGAL_CONTACT}.`,
        ],
      },
      {
        heading: 'What we store',
        items: [
          'Your account: name, phone number and/or email address, city, password (stored hashed, never in plain text).',
          'If you sign in with Google or Facebook: your name, your email address (if the service provides it), your profile photo and your account ID at that service. We do not read your friends or your posts, and we never post on your behalf.',
          'Your bookings: the names, phones and emails of the attendees you enter, answers to the organizer’s questions, the chosen meeting point, tickets and their QR codes, and check-ins at the door.',
          'Payments: the payment method chosen, amounts, the D17 or transfer receipts you send, and the organizer’s decisions (payment confirmed or receipt refused).',
          'Organizers: their public profile (name, description, photos, social links, contacts) and the payment details they choose to show buyers (D17 number, RIB).',
          'Private invitations: the guest list and the answers.',
          'The link that brought you to an event (for example “shared on WhatsApp”), so the organizer knows which shares work.',
        ],
      },
      {
        heading: 'Why',
        items: [
          'To sign you in and protect your account (SMS or email codes, password, Google, Facebook).',
          'To book places, issue tickets and let the organizer run the event (attendee list, payments, check-in).',
          'To send you messages about your bookings: codes, payment confirmation, receipt refused, reservation cancelled, reminders.',
          'To show organizers’ public profiles and public events.',
        ],
        paragraphs: ['Doulisha shows no advertising and does not sell your data.'],
      },
      {
        heading: 'Who sees what',
        items: [
          'The organizer of an event sees the details of that event’s attendees: names, contacts, answers, payments and receipts.',
          'People they choose to help at the door see the names, phones and tickets of that event, until the next day.',
          'If you tick the box when booking, they may invite you to their next events, once a week at most. You can stop at any time, with the link in the e-mail or in “My account”.',
          'Private events are never listed or indexed by search engines; their guest list is visible only to hosts and guests.',
          'An organizer’s public profile is visible to everyone.',
        ],
      },
      {
        heading: 'Technical providers',
        paragraphs: [
          'To run, Doulisha uses providers that process data on its behalf: Neon (database), Vercel (website hosting), and Google and Meta (Facebook) only for sign-in if you choose it. Some of these servers are outside Tunisia, notably in the United States. An SMS service will be added before the public launch; this page will be updated.',
          'Also, when the feature is active: Cloudinary (photos and payment receipts), Resend (sending e-mails), Sentry (error reports, from which we remove names, contacts and private links) and PostHog (usage statistics, without names, contacts or IP addresses). WhatsApp (Meta) receives the alerts and answers requested by an organizer who linked their number; they may contain participants’ names and amounts, never their phone. The number of a person without an account who writes to us on WhatsApp is deleted after a week. Maps are drawn with OpenFreeMap, which receives the IP address and the area shown, never your account or your exact position. When Google Maps is active, Google receives the words searched, your position rounded to about one kilometre if you share it and, for the map and photos, your IP address; never your name or account. When places of Tripadvisor are active, a third-party service (Travel Advisor, on RapidAPI) receives the activity and the area searched, to about one kilometre, and Tripadvisor receives your IP address when its photos are shown; never your name or account. An AI provider (Anthropic or OpenAI) may receive the sentence you write to look for an outing, an event’s title and description to suggest an opening line, or the question an organizer writes to us on WhatsApp to understand it, without your name or account.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'Doulisha uses only necessary cookies: keeping you signed in, remembering your language and letting you book without an account (guest session). No advertising or tracking cookies. For our statistics, a random number stays in the browser tab and disappears when you close it.',
        ],
      },
      {
        heading: 'How long',
        paragraphs: [
          'Account data is kept while your account exists. Records of bookings and payments may be kept longer when organizers and accounting need them, then deleted.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          `You can ask to see, correct or delete your data by writing to ${LEGAL_CONTACT}. You can also remove Google or Facebook from your account at any time in “My account”. To delete your account, see the “Data deletion” page.`,
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [
          'This policy may change with the service. The date of the last update is at the top of the page.',
        ],
      },
    ],
  },
  terms: {
    intro:
      'These terms apply to everyone who uses Doulisha: participants, guests, hosts of private invitations and organizers.',
    sections: [
      {
        heading: 'The service',
        paragraphs: [
          'Doulisha lets you discover events and activities, book places, create events and send private invitations. Doulisha is a project in development: features may change, stop or contain errors.',
        ],
      },
      {
        heading: 'Your account',
        items: [
          'Give accurate information and keep your password and codes to yourself.',
          'You are responsible for what is done from your account.',
          'You can sign in with a code (SMS or email), a password, or with Google or Facebook.',
        ],
      },
      {
        heading: 'Organizers',
        items: [
          'The organizer alone is responsible for their event: accurate information, safety, permits, how it runs, and refunds under the cancellation policy shown on the event.',
          'Payments by D17, transfer or cash go directly to the organizer. Doulisha does not receive or hold that money.',
          'Organizers use attendees’ data only for their event and, if attendees agreed, to invite them to the next ones. They do not sell or publish it, and they respect organic law 2004-63 on personal data.',
          'Refunds are owed and paid by the organizer, who received the money, under the cancellation policy shown. If they cancel the event, they refund everything.',
          'Before publishing a first event, organizers accept the organizer agreement.',
        ],
      },
      {
        heading: 'Participants',
        items: [
          'A booking is confirmed when the ticket shows its QR code. For D17 and transfers, that happens once the organizer has confirmed the payment.',
          'Follow the organizer’s rules and the safety instructions.',
          'Cancellations and refunds follow the policy shown on the event.',
        ],
      },
      {
        heading: 'Content',
        paragraphs: [
          'You keep ownership of what you publish (texts, photos). You allow Doulisha to display it to run the service. Illegal, misleading or hateful content, or content that harms others, is forbidden and may be removed, and the account suspended.',
        ],
      },
      {
        heading: 'Private events',
        items: [
          'A private invitation is never listed or offered to search engines. Anyone who has the link can open it: share it with care.',
          'The guest list is visible only to hosts and guests, and the host can hide it from guests.',
          'Hosts use their guests’ answers and contacts only for that event.',
        ],
      },
      {
        heading: 'Liability',
        paragraphs: [
          'Doulisha connects participants and organizers but does not organize the events. To the extent permitted by law, Doulisha is not responsible for how an event runs or for money exchanged between participants and organizers.',
        ],
      },
      {
        heading: 'Governing law and contact',
        paragraphs: [
          `These terms are governed by Tunisian law. For any question: ${LEGAL_CONTACT}. They may change; the date of the last update is at the top of the page.`,
        ],
      },
    ],
  },
  organizerAgreement: {
    intro:
      'This agreement applies to anyone who publishes an event on Doulisha. You accept it once, before your first event is published, in addition to the terms of use.',
    sections: [
      {
        heading: 'Your event',
        items: [
          'You are responsible for your event: accurate information, participants’ safety, supervision, insurance and the permits it needs.',
          'Some activities are regulated in Tunisia, for example selling organized travel. Check that you are allowed to offer them.',
          'Doulisha is an intermediary: it does not organize or guarantee the event.',
        ],
      },
      {
        heading: 'Money',
        items: [
          'Participants pay you directly (D17, bank transfer, cash). Doulisha does not receive that money and takes no commission.',
          'You confirm payments you really received, and you refund under the cancellation policy shown.',
          'If you cancel the event, you refund participants in full.',
        ],
      },
      {
        heading: 'Participants’ data',
        items: [
          'You see participants’ names, contacts, answers and receipts to run this event, and for nothing else.',
          'You do not sell or publish them, or add them to a marketing list without their consent.',
          'You keep exported lists (Excel, PDF) safe and delete them when they are no longer needed. Organic law 2004-63 applies to you too.',
        ],
      },
      {
        heading: 'Content and respect',
        items: [
          'You have the right to use the texts and photos you publish.',
          'Illegal, misleading, hateful or dangerous events are removed, and the account may be suspended.',
          `A question or a problem: ${LEGAL_CONTACT}.`,
        ],
      },
    ],
  },
  dataDeletion: {
    intro: 'You can ask at any time for your Doulisha account and your data to be deleted.',
    sections: [
      {
        heading: 'Ask for deletion',
        items: [
          `Write to ${LEGAL_CONTACT} with the subject “Account deletion”.`,
          'Send it from your account’s email address, or give your account’s phone number, so we can check it is really you.',
          'We delete the account within 30 days and confirm it to you in writing.',
        ],
      },
      {
        heading: 'What is deleted',
        items: [
          'Your account, your profile and your photo.',
          'The Google or Facebook connections linked to your account.',
          'Your organizer profile and its photos, if you have one.',
        ],
      },
      {
        heading: 'What may be kept',
        paragraphs: [
          'Records of bookings and payments already made may be kept when organizers and accounting need them, no longer linked to an active account, then deleted.',
        ],
      },
      {
        heading: 'Remove Doulisha from Google or Facebook',
        items: [
          'In Doulisha: “My account” → “Sign-in methods” → “Remove”.',
          'In Facebook: Settings → Apps and websites → Doulisha → Remove.',
          'In Google: myaccount.google.com → Security → Third-party connections → Doulisha → Delete connections.',
        ],
      },
    ],
  },
};

const ar: Record<LegalKind, LegalDocument> = {
  privacy: {
    intro:
      'دوليشة منصة لاكتشاف الفعاليات والأنشطة في تونس وتنظيمها والحجز فيها. تشرح هذه الصفحة البيانات التي تحفظها دوليشة، ولماذا، وكيف تبقى متحكّمًا فيها.',
    sections: [
      {
        heading: 'من المسؤول عن بياناتك',
        paragraphs: [
          `الخدمة هي دوليشة، وهي مشروع قيد التطوير. لأي سؤال عن بياناتك: ${LEGAL_CONTACT}.`,
        ],
      },
      {
        heading: 'ما الذي نحفظه',
        items: [
          'حسابك: الاسم، رقم الهاتف و/أو البريد الإلكتروني، المدينة، كلمة المرور (محفوظة مشفّرة، وليس كنصّ عادي أبدًا).',
          'إذا سجّلت الدخول عبر Google أو Facebook: اسمك، بريدك الإلكتروني (إذا وفّرته الخدمة)، صورة ملفك الشخصي ومعرّف حسابك لدى تلك الخدمة. لا نقرأ أصدقاءك ولا منشوراتك، ولا ننشر شيئًا باسمك.',
          'حجوزاتك: أسماء المشاركين وهواتفهم وبريدهم كما تكتبها، الإجابات على أسئلة المنظّم، نقطة الالتقاء المختارة، التذاكر ورموز QR، وتسجيلات الدخول عند الاستقبال.',
          'المدفوعات: طريقة الدفع المختارة، المبالغ، وصولات D17 أو التحويل التي ترسلها، وقرارات المنظّم (تأكيد الدفع أو رفض الوصل).',
          'المنظّمون: معلومات ملفهم العام (الاسم، التقديم، الصور، روابط الشبكات، وسائل الاتصال) وبيانات الدفع التي يختارون إظهارها للمشترين (رقم D17، الـRIB).',
          'الدعوات الخاصة: قائمة المدعوين وردودهم.',
          'الرابط الذي أوصلك إلى الفعالية (مثلًا «مشاركة عبر واتساب»)، ليعرف المنظّم أي المشاركات تنجح.',
        ],
      },
      {
        heading: 'لماذا',
        items: [
          'لتسجيل دخولك وحماية حسابك (رموز عبر SMS أو البريد، كلمة المرور، Google، Facebook).',
          'لحجز الأماكن وإصدار التذاكر وتمكين المنظّم من إدارة فعاليته (قائمة المشاركين، المدفوعات، الاستقبال).',
          'لإرسال الرسائل المتعلقة بحجوزاتك: الرموز، تأكيد الدفع، رفض الوصل، إلغاء الحجز، التذكيرات.',
          'لعرض الملفات العامة للمنظّمين والفعاليات العامة.',
        ],
        paragraphs: ['لا تعرض دوليشة إعلانات ولا تبيع بياناتك.'],
      },
      {
        heading: 'من يرى ماذا',
        items: [
          'يرى منظّم الفعالية بيانات المشاركين في فعاليته: الأسماء، وسائل الاتصال، الإجابات، المدفوعات والوصولات.',
          'من يختارهم للمساعدة عند الدخول يرون أسماء المشاركين في هذه الفعالية وهواتفهم وتذاكرهم، إلى اليوم الموالي.',
          'إذا وضعت علامة في الخانة المخصّصة عند الحجز، يمكنه دعوتك إلى فعالياته القادمة، مرة في الأسبوع على الأكثر. يمكنك إيقاف ذلك متى شئت، من رابط الرسالة أو من «حسابي».',
          'الفعاليات الخاصة لا تُعرض ولا تفهرسها محركات البحث أبدًا، وقائمة مدعوّيها لا يراها إلا المضيفون والمدعوون.',
          'الملف العام للمنظّم ظاهر للجميع.',
        ],
      },
      {
        heading: 'مزوّدو الخدمات التقنية',
        paragraphs: [
          'لكي تعمل، تستعين دوليشة بمزوّدين يعالجون البيانات لحسابها: Neon (قاعدة البيانات)، Vercel (استضافة الموقع)، وGoogle وMeta (Facebook) لتسجيل الدخول فقط إذا اخترته. بعض هذه الخوادم خارج تونس، خاصة في الولايات المتحدة. ستُضاف خدمة إرسال الرسائل القصيرة قبل الإطلاق العام، وسنحدّث هذه الصفحة.',
          'وتُضاف إليها، عند تفعيل الخاصية: Cloudinary (الصور ووصولات الدفع)، Resend (إرسال البريد الإلكتروني)، Sentry (تقارير الأعطال، بعد حذف الأسماء ووسائل الاتصال والروابط الخاصة منها) وPostHog (إحصائيات الاستعمال، دون اسم ولا وسيلة اتصال ولا عنوان IP). ويتلقى واتساب (Meta) التنبيهات والإجابات التي يطلبها منظم ربط رقمه؛ وقد تتضمن أسماء المشاركين والمبالغ، دون أرقام هواتفهم أبدًا. ويُحذف بعد أسبوع رقم من يكتب لنا على واتساب دون حساب. وتُرسم الخرائط بواسطة OpenFreeMap الذي يصله عنوان IP والمنطقة المعروضة، دون حسابك ولا موقعك الدقيق. وعند تفعيل Google Maps تتلقى Google الكلمات التي تبحث عنها، وموقعك مقرّبًا إلى حوالي كيلومتر واحد إن شاركته، وعنوان IP للخريطة والصور؛ دون اسمك ولا حسابك أبدًا. وعند تفعيل أماكن Tripadvisor تتلقى خدمة طرف ثالث (Travel Advisor على RapidAPI) النشاط والمنطقة التي تبحث فيها، بدقة كيلومتر واحد تقريبًا، ويتلقى Tripadvisor عنوان IP عند عرض صوره؛ دون اسمك ولا حسابك أبدًا. وقد يتلقى مزوّد ذكاء اصطناعي (Anthropic أو OpenAI) الجملة التي تكتبها للبحث عن خرجة، أو عنوان فعالية ووصفها لاقتراح جملة افتتاحية، أو السؤال الذي يكتبه لنا منظم على واتساب لفهمه، دون اسمك ولا حسابك.',
        ],
      },
      {
        heading: 'ملفات تعريف الارتباط (الكوكيز)',
        paragraphs: [
          'تستعمل دوليشة الكوكيز الضرورية فقط: إبقاء جلستك مفتوحة، تذكّر لغتك، والسماح بالحجز دون حساب (جلسة ضيف). لا كوكيز إعلانية ولا للتتبّع. ولإحصائياتنا، يبقى رقم عشوائي في نافذة المتصفّح ويختفي عند إغلاقها.',
        ],
      },
      {
        heading: 'مدة الحفظ',
        paragraphs: [
          'تُحفظ بيانات حسابك ما دام حسابك موجودًا. قد تُحفظ سجلات الحجوزات والمدفوعات مدة أطول عند حاجة المنظّمين والمحاسبة إليها، ثم تُحذف.',
        ],
      },
      {
        heading: 'حقوقك',
        paragraphs: [
          `يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالكتابة إلى ${LEGAL_CONTACT}. ويمكنك أيضًا إزالة Google أو Facebook من حسابك في أي وقت من «حسابي». لحذف حسابك، راجع صفحة «حذف البيانات».`,
        ],
      },
      {
        heading: 'التعديلات',
        paragraphs: ['قد تتغيّر هذه السياسة مع تطوّر الخدمة. تاريخ آخر تحديث مذكور أعلى الصفحة.'],
      },
    ],
  },
  terms: {
    intro:
      'تنطبق هذه الشروط على كل من يستعمل دوليشة: المشاركين، الضيوف، مضيفي الدعوات الخاصة والمنظّمين.',
    sections: [
      {
        heading: 'الخدمة',
        paragraphs: [
          'تتيح دوليشة اكتشاف الفعاليات والأنشطة، وحجز الأماكن، وإنشاء الفعاليات، وإرسال الدعوات الخاصة. دوليشة مشروع قيد التطوير: قد تتغيّر بعض الخصائص أو تتوقف أو تحتوي على أخطاء.',
        ],
      },
      {
        heading: 'حسابك',
        items: [
          'قدّم معلومات صحيحة واحتفظ بكلمة مرورك ورموزك لنفسك.',
          'أنت مسؤول عمّا يتم من خلال حسابك.',
          'يمكنك تسجيل الدخول برمز (SMS أو بريد)، أو بكلمة مرور، أو عبر Google أو Facebook.',
        ],
      },
      {
        heading: 'المنظّمون',
        items: [
          'المنظّم وحده مسؤول عن فعاليته: صحة المعلومات، السلامة، التراخيص، سير الفعالية، والاسترداد حسب سياسة الإلغاء المعروضة في الفعالية.',
          'المدفوعات عبر D17 أو التحويل أو نقدًا تذهب مباشرة إلى المنظّم. دوليشة لا تستلم هذا المال ولا تحتفظ به.',
          'لا يستعمل المنظّم بيانات المشاركين إلا لفعاليته، ولدعوتهم إلى الفعاليات القادمة إذا وافقوا.',
          'يلتزم المنظّم بالقانون الأساسي عدد 63 لسنة 2004 المتعلّق بحماية المعطيات الشخصية: لا يبيع بيانات المشاركين ولا ينشرها.',
          'الاسترداد واجب على المنظّم، الذي استلم المال، حسب سياسة الإلغاء المعروضة. وإذا ألغى الفعالية يعيد المبلغ كاملًا.',
          'قبل نشر أول فعالية، يوافق المنظّم على اتفاقية المنظّم.',
        ],
      },
      {
        heading: 'المشاركون',
        items: [
          'يكون الحجز مؤكدًا عندما تُظهر التذكرة رمز QR. بالنسبة إلى D17 والتحويل، يحدث ذلك بعد أن يؤكد المنظّم الدفع.',
          'احترم قواعد المنظّم وتعليمات السلامة.',
          'يخضع الإلغاء والاسترداد للسياسة المعروضة في الفعالية.',
        ],
      },
      {
        heading: 'المحتوى',
        paragraphs: [
          'تبقى مالكًا لما تنشره (نصوص، صور)، وتسمح لدوليشة بعرضه لتشغيل الخدمة. يُمنع المحتوى غير القانوني أو المضلّل أو الذي يحضّ على الكراهية أو يمسّ بالآخرين، ويمكن حذفه وتعليق الحساب.',
        ],
      },
      {
        heading: 'الفعاليات الخاصة',
        items: [
          'لا تُدرج الدعوة الخاصة أبدًا ولا تُعرض على محرّكات البحث. كل من لديه الرابط يمكنه فتحها: شاركه بحذر.',
          'لا يرى قائمة الضيوف إلا المضيفون والضيوف، ويمكن للمضيف إخفاؤها عن الضيوف.',
          'لا يستعمل المضيف أجوبة ضيوفه ووسائل الاتصال بهم إلا لهذه الفعالية.',
        ],
      },
      {
        heading: 'المسؤولية',
        paragraphs: [
          'تربط دوليشة بين المشاركين والمنظّمين لكنها لا تنظّم الفعاليات. في الحدود التي يسمح بها القانون، لا تتحمّل دوليشة مسؤولية سير الفعالية ولا المبالغ المتبادلة بين المشاركين والمنظّمين.',
        ],
      },
      {
        heading: 'القانون المطبّق والاتصال',
        paragraphs: [
          `تخضع هذه الشروط للقانون التونسي. لأي سؤال: ${LEGAL_CONTACT}. قد تتغيّر هذه الشروط، وتاريخ آخر تحديث مذكور أعلى الصفحة.`,
        ],
      },
    ],
  },
  // TODO(i18n-review)
  organizerAgreement: {
    intro:
      'تنطبق هذه الاتفاقية على كل من ينشر فعالية على دوليشة. توافق عليها مرة واحدة، قبل نشر فعاليتك الأولى، إضافةً إلى شروط الاستخدام.',
    sections: [
      {
        heading: 'فعاليتك',
        items: [
          'أنت مسؤول عن فعاليتك: صحة المعلومات، سلامة المشاركين، التأطير، التأمين والتراخيص اللازمة.',
          'بعض الأنشطة منظّمة بالقانون في تونس، مثل بيع الرحلات المنظّمة. تأكّد من أن لك الحق في تقديمها.',
          'دوليشة وسيط: لا تنظّم الفعالية ولا تضمنها.',
        ],
      },
      {
        heading: 'المال',
        items: [
          'يدفع لك المشاركون مباشرة (D17، تحويل بنكي، نقدًا). لا تستلم دوليشة هذا المال ولا تأخذ عمولة.',
          'تؤكّد المبالغ التي استلمتها فعلًا، وتعيد المال حسب سياسة الإلغاء المعروضة.',
          'إذا ألغيت الفعالية تعيد للمشاركين المبلغ كاملًا.',
        ],
      },
      {
        heading: 'بيانات المشاركين',
        items: [
          'ترى أسماء المشاركين ووسائل الاتصال بهم وأجوبتهم ووصولاتهم لتنظيم هذه الفعالية فقط.',
          'لا تبيعها ولا تنشرها ولا تضيفها إلى قائمة إعلانية دون موافقتهم.',
          'تحفظ القوائم التي تصدّرها (Excel وPDF) بأمان وتحذفها عندما لا تعود لازمة. القانون الأساسي عدد 63 لسنة 2004 ينطبق عليك أيضًا.',
        ],
      },
      {
        heading: 'المحتوى والاحترام',
        items: [
          'لك الحق في استعمال النصوص والصور التي تنشرها.',
          'تُحذف الفعاليات غير القانونية أو المضلّلة أو التي تحرّض على الكراهية أو الخطرة، وقد يُعلّق الحساب.',
          `لأي سؤال أو مشكل: ${LEGAL_CONTACT}.`,
        ],
      },
    ],
  },
  dataDeletion: {
    intro: 'يمكنك في أي وقت طلب حذف حسابك في دوليشة وبياناتك.',
    sections: [
      {
        heading: 'طلب الحذف',
        items: [
          `اكتب إلى ${LEGAL_CONTACT} مع الموضوع «حذف الحساب».`,
          'أرسله من البريد الإلكتروني لحسابك، أو اذكر رقم الهاتف المرتبط بحسابك، لنتحقّق من أنك صاحب الحساب.',
          'نحذف الحساب خلال 30 يومًا ونؤكّد لك ذلك كتابيًا.',
        ],
      },
      {
        heading: 'ما يُحذف',
        items: [
          'حسابك وملفك الشخصي وصورتك.',
          'روابط Google أو Facebook المرتبطة بحسابك.',
          'ملفك كمنظّم وصوره، إن وُجد.',
        ],
      },
      {
        heading: 'ما قد يُحتفظ به',
        paragraphs: [
          'قد تُحفظ سجلات الحجوزات والمدفوعات التي تمّت عند حاجة المنظّمين والمحاسبة إليها، دون ربطها بحساب نشط، ثم تُحذف.',
        ],
      },
      {
        heading: 'إزالة دوليشة من Google أو Facebook',
        items: [
          'من دوليشة: «حسابي» ← «طرق تسجيل الدخول» ← «إزالة».',
          'من Facebook: الإعدادات ← التطبيقات ومواقع الويب ← Doulisha ← إزالة.',
          'من Google: myaccount.google.com ← الأمان ← اتصالات الجهات الخارجية ← Doulisha ← حذف الاتصالات.',
        ],
      },
    ],
  },
};

export const legalDocuments: Record<Locale, Record<LegalKind, LegalDocument>> = { ar, fr, en };
