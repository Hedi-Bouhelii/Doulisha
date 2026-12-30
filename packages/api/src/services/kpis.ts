import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { toTunisInput } from '@doulisha/i18n';
import { and, count, countDistinct, eq, gte, isNotNull, ne, sql, type SQL } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';

/** Goals of the pilot (cahier 15.2, end of February 2027). */
export const PILOT_GOALS = {
  activeOrganizers: 10,
  tripsPublished: 15,
  onlineShare: 0.5,
  bookings: 150,
} as const;

export interface MonthKpis {
  /** "2027-01", in Tunisia. */
  month: string;
  /** Organizers who published a trip or received a booking. */
  activeOrganizers: number;
  /** Public and unlisted trips published. */
  tripsPublished: number;
  /** Confirmed bookings, made on Doulisha or added by the organizer. */
  bookings: number;
  onlineBookings: number;
  privateTrips: number;
  newAccounts: number;
}

/** The last `n` months in Tunisia, the current one last. */
export function lastMonths(now: Date, n: number): string[] {
  const [year, month] = toTunisInput(now).split('-').map(Number) as [number, number];
  return Array.from({ length: n }, (_, i) =>
    new Date(Date.UTC(year, month - n + i, 1)).toISOString().slice(0, 7),
  );
}

const monthOf = (column: PgColumn): SQL<string> =>
  sql<string>`to_char(${column} at time zone 'Africa/Tunis', 'YYYY-MM')`;

/** ADM-02: the figures the pilot is judged on, month by month. Counts only, no personal data. */
export async function pilotKpis(db: Executor, now = new Date(), months = 6) {
  const e = schema.events;
  const o = schema.orders;
  const names = lastMonths(now, months);
  // Tunisia is one hour ahead of UTC all year; the month's name decides, this only trims the read.
  const since = new Date(Date.parse(`${names[0]}-01T00:00:00Z`) - 3_600_000);
  const publicTrip = and(isNotNull(e.publishedAt), ne(e.visibility, 'private'));
  const organizer = sql<string>`coalesce(${e.organizerProfileId}, ${e.creatorId})`;
  // A person may book several tickets in one order: it is one booking.
  const confirmed = sql`exists (select 1 from ${schema.bookings} where ${schema.bookings.orderId} = ${o.id} and ${schema.bookings.status} = 'confirmed')`;
  const published = monthOf(e.publishedAt);
  const booked = monthOf(o.createdAt);
  const created = monthOf(e.createdAt);
  const joined = monthOf(schema.users.createdAt);

  const [trips, orders, active, privateTrips, accounts, [total], [places]] = await Promise.all([
    db
      .select({ month: published, n: count() })
      .from(e)
      .where(and(publicTrip, gte(e.publishedAt, since)))
      .groupBy(published),
    db
      .select({
        month: booked,
        n: count(),
        online: sql<number>`(count(*) filter (where ${o.source} = 'online'))::int`,
      })
      .from(o)
      .where(and(confirmed, gte(o.createdAt, since)))
      .groupBy(booked),
    db
      .select({ month: sql<string>`month`, n: sql<number>`count(distinct organizer)::int` })
      .from(
        sql`(
          select ${published} as month, ${organizer} as organizer from ${e}
            where ${publicTrip} and ${e.publishedAt} >= ${since.toISOString()}
          union
          select ${booked}, ${organizer} from ${o} inner join ${e} on ${e.id} = ${o.eventId}
            where ${confirmed} and ${publicTrip} and ${o.createdAt} >= ${since.toISOString()}
        ) as activity`,
      )
      .groupBy(sql`month`),
    db
      .select({ month: created, n: count() })
      .from(e)
      .where(and(eq(e.visibility, 'private'), ne(e.status, 'draft'), gte(e.createdAt, since)))
      .groupBy(created),
    db
      .select({ month: joined, n: count() })
      .from(schema.users)
      .where(and(eq(schema.users.isAnonymous, false), gte(schema.users.createdAt, since)))
      .groupBy(joined),
    db
      .select({ n: countDistinct(o.id) })
      .from(o)
      .where(confirmed),
    db.select({ n: count() }).from(schema.places).where(ne(schema.places.status, 'hidden')),
  ]);

  const at = (rows: { month: string; n: number }[], month: string) =>
    rows.find((row) => row.month === month)?.n ?? 0;
  return {
    goals: PILOT_GOALS,
    totalBookings: total?.n ?? 0,
    catalogPlaces: places?.n ?? 0,
    months: names.map((month): MonthKpis => ({
      month,
      activeOrganizers: at(active, month),
      tripsPublished: at(trips, month),
      bookings: at(orders, month),
      onlineBookings: orders.find((row) => row.month === month)?.online ?? 0,
      privateTrips: at(privateTrips, month),
      newAccounts: at(accounts, month),
    })),
  };
}
