/**
 * @doulisha/api: tRPC routers (thin), services (business rules) and permissions.
 * Layering: UI → router → service → Drizzle (docs/ARCHITECTURE.md).
 */
export { createContext, type Context } from './context';
export type { BuyerNotice, FollowNews, ServiceDeps, TrackedEvent, TripInvite } from './deps';
export { createGoogleMaps, type GoogleMaps } from './google-maps';
export { askGoogle } from './services/google-calls';
export { createTravelAdvisor, type TravelAdvisor } from './travel-advisor';
export { publishProblems, type PublishProblem } from './domain/publish';
export { quoteOrder } from './domain/pricing';
export {
  canRemoveProvider,
  type SignInMethods,
  type SocialProvider,
} from './domain/sign-in-methods';
export { handlePaymentEvent } from './services/payments';
export { runDailyJob, runEveningJob } from './services/jobs';
export {
  answerWhatsApp,
  type WhatsAppAnswer,
  type WhatsAppEvent,
} from './services/whatsapp-questions';
export { setNewsEmails } from './services/follow-news';
export { stopContact } from './services/past-people';
export { getProofForViewer } from './services/tickets';
export { loadProofMedia } from './services/media-refs';
export { loadManagedEvent } from './services/event-editor';
export { listAttendees, type AttendeePayment } from './services/organizer-tools';
export { AppError, type AppErrorCode } from './errors';
export * from './permissions';
export { appRouter, createCaller, type AppRouter } from './root';
export type { CategoryDto } from './services/catalog';
export type { EventDetailDto } from './services/event-detail';
export type { EventCardDto } from './services/events';
