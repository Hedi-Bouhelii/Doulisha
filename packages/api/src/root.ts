import { accountRouter } from './routers/account';
import { adminRouter } from './routers/admin';
import { analyticsRouter } from './routers/analytics';
import { bookingRouter } from './routers/booking';
import { chatRouter } from './routers/chat';
import { editorRouter } from './routers/editor';
import { invitationsRouter } from './routers/invitations';
import { mediaRouter } from './routers/media';
import { organizerRouter } from './routers/organizer';
import { organizersRouter } from './routers/organizers';
import { uploadsRouter } from './routers/uploads';
import { catalogRouter } from './routers/catalog';
import { eventsRouter } from './routers/events';
import { favoritesRouter } from './routers/favorites';
import { reviewsRouter } from './routers/reviews';
import { staffRouter } from './routers/staff';
import { healthRouter } from './routers/health';
import { meRouter } from './routers/me';
import { membersRouter } from './routers/members';
import { placesRouter } from './routers/places';
import { safetyRouter } from './routers/safety';
import { wallRouter } from './routers/wall';
import { plannerRouter } from './routers/planner';
import { whatsappRouter } from './routers/whatsapp';
import { createCallerFactory, router } from './trpc';

/** Every router of the Doulisha API (listed in docs/API.md). */
export const appRouter = router({
  health: healthRouter,
  me: meRouter,
  account: accountRouter,
  catalog: catalogRouter,
  events: eventsRouter,
  editor: editorRouter,
  booking: bookingRouter,
  organizer: organizerRouter,
  organizers: organizersRouter,
  invitations: invitationsRouter,
  chat: chatRouter,
  wall: wallRouter,
  safety: safetyRouter,
  whatsapp: whatsappRouter,
  planner: plannerRouter,
  members: membersRouter,
  places: placesRouter,
  favorites: favoritesRouter,
  reviews: reviewsRouter,
  staff: staffRouter,
  uploads: uploadsRouter,
  media: mediaRouter,
  admin: adminRouter,
  analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;

/** Server-side caller for React Server Components. */
export const createCaller = createCallerFactory(appRouter);
