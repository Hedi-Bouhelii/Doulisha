import 'server-only';

import { createHmac } from 'node:crypto';

import type { ServiceDeps } from '@doulisha/api';
import { withTransaction } from '@doulisha/db';
import { after } from 'next/server';
import { createMockProvider, manualProvider } from '@doulisha/payments';
import {
  createCloudinaryStorage,
  createLocalMediaStorage,
  createLocalProvider,
  type MediaStorage,
} from '@doulisha/storage';

import { getServerEnv, onlinePaymentsEnabled } from '@/env';

import { createTracker } from './analytics';
import { getSenders, sendBuyerNotice } from './messages';
import { whatsappDeps } from './whatsapp';

/**
 * Secrets for the mock gateway and local uploads, derived from the auth secret
 * so local setup needs no extra variables. Real providers get their own keys.
 */
export function derivedSecret(purpose: 'mock-payments' | 'uploads' | 'media') {
  return createHmac('sha256', getServerEnv().BETTER_AUTH_SECRET).update(purpose).digest('hex');
}

let deps: ServiceDeps | undefined;

/** Infrastructure injected into the API services (see packages/api/src/deps.ts). */
export function getServiceDeps(): ServiceDeps {
  if (deps) return deps;
  const env = getServerEnv();
  const appUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
  const { delivers } = getSenders();
  deps = {
    transaction: (fn) => withTransaction(env.DATABASE_URL, fn),
    payments: {
      ...(onlinePaymentsEnabled(env) && {
        mock: createMockProvider({
          secret: derivedSecret('mock-payments'),
          gatewayUrl: (input, providerRef) =>
            `${appUrl}/${input.locale}/checkout/mock-pay?payment=${input.paymentId}&ref=${encodeURIComponent(providerRef)}&amount=${input.amountMillimes}&order=${input.orderReference}`,
        }),
      }),
      manual: manualProvider,
    },
    storage: createLocalProvider({ secret: derivedSecret('uploads') }),
    media: mediaStorage(env),
    appUrl,
    background: (work) => after(work),
    track: createTracker(env),
    whatsapp: whatsappDeps(env),
  };
  // While nothing can deliver, changes wait and no message passes for sent.
  if (delivers.sms || delivers.email) {
    deps.notify = (notice) => sendBuyerNotice(notice, appUrl);
    deps.channels = delivers;
  }
  return deps;
}

/**
 * Module MED storage (ADR 0026): Cloudinary when its keys are set, local disk
 * otherwise (env.ts refuses a partial set of keys).
 */
function mediaStorage(env: ReturnType<typeof getServerEnv>): MediaStorage {
  const folder = env.CLOUDINARY_UPLOAD_FOLDER;
  if (
    env.STORAGE_PROVIDER === 'cloudinary' &&
    env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
    env.NEXT_PUBLIC_CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  ) {
    return createCloudinaryStorage({
      cloudName: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      apiKey: env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
      folder,
    });
  }
  return createLocalMediaStorage({ secret: derivedSecret('media'), folder });
}

/** The mock provider with its webhook builder (for the simulated gateway page). */
export function getMockPayments() {
  return createMockProvider({ secret: derivedSecret('mock-payments'), gatewayUrl: () => '' });
}
