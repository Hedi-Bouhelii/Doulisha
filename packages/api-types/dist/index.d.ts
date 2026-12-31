import * as _trpc_server from '@trpc/server';
import { inferRouterInputs, inferRouterOutputs } from '@trpc/server';
import * as drizzle_orm_pg_core from 'drizzle-orm/pg-core';
import * as drizzle_orm from 'drizzle-orm';
import * as _better_auth_expo from '@better-auth/expo';
import * as better_auth_plugins from 'better-auth/plugins';
import * as zod_v4_core from 'zod/v4/core';
import * as zod from 'zod';
import * as better_auth from 'better-auth';
import * as drizzle_orm_neon_serverless from 'drizzle-orm/neon-serverless';
import * as _neondatabase_serverless from '@neondatabase/serverless';
import { Pool } from '@neondatabase/serverless';
import * as drizzle_orm_neon_http from 'drizzle-orm/neon-http';

/** AI-01: one row per call to a model, for the daily limit and the costs. Never the text or the person. */
declare const aiCalls: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "ai_calls";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "ai_calls";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        task: drizzle_orm_pg_core.PgColumn<{
            name: "task";
            tableName: "ai_calls";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        model: drizzle_orm_pg_core.PgColumn<{
            name: "model";
            tableName: "ai_calls";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        inputTokens: drizzle_orm_pg_core.PgColumn<{
            name: "inputTokens";
            tableName: "ai_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        outputTokens: drizzle_orm_pg_core.PgColumn<{
            name: "outputTokens";
            tableName: "ai_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        costMicros: drizzle_orm_pg_core.PgColumn<{
            name: "costMicros";
            tableName: "ai_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        durationMs: drizzle_orm_pg_core.PgColumn<{
            name: "durationMs";
            tableName: "ai_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        outcome: drizzle_orm_pg_core.PgColumn<{
            name: "outcome";
            tableName: "ai_calls";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "ai_calls";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

/** Primary key: UUID v7 (time-sortable), generated by Postgres 18 (ADR 0007). */
declare const id: () => drizzle_orm.HasDefault<drizzle_orm.IsPrimaryKey<drizzle_orm.NotNull<drizzle_orm_pg_core.PgUUIDBuilderInitial<"">>>>;
declare const createdAt: () => drizzle_orm.HasDefault<drizzle_orm.NotNull<drizzle_orm_pg_core.PgTimestampBuilderInitial<"">>>;
declare const updatedAt: () => drizzle_orm.HasDefault<drizzle_orm.HasDefault<drizzle_orm.NotNull<drizzle_orm_pg_core.PgTimestampBuilderInitial<"">>>>;
/** Soft delete for user content (BUILD_PROMPT section 5). */
declare const deletedAt: () => drizzle_orm_pg_core.PgTimestampBuilderInitial<"">;
declare const timestamps: () => {
    createdAt: drizzle_orm.HasDefault<drizzle_orm.NotNull<drizzle_orm_pg_core.PgTimestampBuilderInitial<"">>>;
    updatedAt: drizzle_orm.HasDefault<drizzle_orm.HasDefault<drizzle_orm.NotNull<drizzle_orm_pg_core.PgTimestampBuilderInitial<"">>>>;
};
/** Text in the three interface languages, e.g. category names. */
interface LocalizedText$1 {
    ar: string;
    fr: string;
    en: string;
}
/**
 * PostGIS `geography(Point, 4326)`: distances in metres, GiST-indexable.
 * Stored and read as WGS84 longitude/latitude.
 */
interface GeoPoint {
    lng: number;
    lat: number;
}
declare const geographyPoint: {
    (): drizzle_orm_pg_core.PgCustomColumnBuilder<{
        name: "";
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPoint;
        driverParam: string;
        enumValues: undefined;
    }>;
    <TConfig extends Record<string, any>>(fieldConfig?: TConfig | undefined): drizzle_orm_pg_core.PgCustomColumnBuilder<{
        name: "";
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPoint;
        driverParam: string;
        enumValues: undefined;
    }>;
    <TName extends string>(dbName: TName, fieldConfig?: unknown): drizzle_orm_pg_core.PgCustomColumnBuilder<{
        name: TName;
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPoint;
        driverParam: string;
        enumValues: undefined;
    }>;
};
/**
 * Parses the hex EWKB that Postgres returns for a geography point
 * (little- or big-endian, with or without SRID).
 */
declare function parseEwkbPoint(hex: string): GeoPoint;

/** SHR-04 attribution captured from the shared link. */
interface Utm {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
}
/**
 * PAY-01 unified checkout: one order per purchase (tickets, slots, provider
 * deposits, gift-pool contributions). All amounts are in millimes (1 TND = 1000).
 */
declare const orders: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "orders";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "orders";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "orders";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "orders";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reference: drizzle_orm_pg_core.PgColumn<{
            name: "reference";
            tableName: "orders";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        buyerId: drizzle_orm_pg_core.PgColumn<{
            name: "buyerId";
            tableName: "orders";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "orders";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "orders";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ticket" | "slot" | "provider_deposit" | "contribution";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ticket", "slot", "provider_deposit", "contribution"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        source: drizzle_orm_pg_core.PgColumn<{
            name: "source";
            tableName: "orders";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "online" | "manual";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["online", "manual"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "orders";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "cancelled" | "paid" | "pending" | "awaiting_payment" | "partially_paid" | "refunded" | "expired";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pending", "awaiting_payment", "partially_paid", "paid", "cancelled", "refunded", "expired"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        totalMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "totalMillimes";
            tableName: "orders";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paidMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "paidMillimes";
            tableName: "orders";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        balanceDueAt: drizzle_orm_pg_core.PgColumn<{
            name: "balanceDueAt";
            tableName: "orders";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        currency: drizzle_orm_pg_core.PgColumn<{
            name: "currency";
            tableName: "orders";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        idempotencyKey: drizzle_orm_pg_core.PgColumn<{
            name: "idempotencyKey";
            tableName: "orders";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        utm: drizzle_orm_pg_core.PgColumn<{
            name: "utm";
            tableName: "orders";
            dataType: "json";
            columnType: "PgJsonb";
            data: Utm;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Utm;
        }>;
        locale: drizzle_orm_pg_core.PgColumn<{
            name: "locale";
            tableName: "orders";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ar" | "fr" | "en";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ar", "fr", "en"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Places reserved for an order, per ticket type. Holds expire (`holdExpiresAt`). */
declare const bookings: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "bookings";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "bookings";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "bookings";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        orderId: drizzle_orm_pg_core.PgColumn<{
            name: "orderId";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        occurrenceId: drizzle_orm_pg_core.PgColumn<{
            name: "occurrenceId";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ticketTypeId: drizzle_orm_pg_core.PgColumn<{
            name: "ticketTypeId";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        meetingPointId: drizzle_orm_pg_core.PgColumn<{
            name: "meetingPointId";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        quantity: drizzle_orm_pg_core.PgColumn<{
            name: "quantity";
            tableName: "bookings";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        places: drizzle_orm_pg_core.PgColumn<{
            name: "places";
            tableName: "bookings";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "bookings";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "cancelled" | "expired" | "held" | "confirmed" | "waitlisted" | "offered";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["held", "confirmed", "waitlisted", "offered", "cancelled", "expired"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        holdExpiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "holdExpiresAt";
            tableName: "bookings";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        waitlistPosition: drizzle_orm_pg_core.PgColumn<{
            name: "waitlistPosition";
            tableName: "bookings";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        offerExpiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "offerExpiresAt";
            tableName: "bookings";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PRT-01 one row per person, with their e-ticket (TKT-04) and check-in (TKT-05). */
declare const attendees: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "attendees";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "attendees";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "attendees";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bookingId: drizzle_orm_pg_core.PgColumn<{
            name: "bookingId";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        fullName: drizzle_orm_pg_core.PgColumn<{
            name: "fullName";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        phone: drizzle_orm_pg_core.PgColumn<{
            name: "phone";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        email: drizzle_orm_pg_core.PgColumn<{
            name: "email";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        answers: drizzle_orm_pg_core.PgColumn<{
            name: "answers";
            tableName: "attendees";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<string, string>;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<string, string>;
        }>;
        ticketCode: drizzle_orm_pg_core.PgColumn<{
            name: "ticketCode";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        notes: drizzle_orm_pg_core.PgColumn<{
            name: "notes";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        checkedInAt: drizzle_orm_pg_core.PgColumn<{
            name: "checkedInAt";
            tableName: "attendees";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        checkedInById: drizzle_orm_pg_core.PgColumn<{
            name: "checkedInById";
            tableName: "attendees";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PAY-02 payments; `providerRef` is the gateway's id (never card data). */
declare const payments: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "payments";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "payments";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "payments";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "payments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        orderId: drizzle_orm_pg_core.PgColumn<{
            name: "orderId";
            tableName: "payments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        provider: drizzle_orm_pg_core.PgColumn<{
            name: "provider";
            tableName: "payments";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "manual" | "mock" | "konnect" | "flouci";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["mock", "manual", "konnect", "flouci"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        method: drizzle_orm_pg_core.PgColumn<{
            name: "method";
            tableName: "payments";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "card" | "e_dinar" | "d17" | "cash" | "bank_transfer";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["card", "e_dinar", "d17", "cash", "bank_transfer"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "payments";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "cancelled" | "pending" | "refunded" | "succeeded" | "failed";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pending", "succeeded", "failed", "cancelled", "refunded"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        amountMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "amountMillimes";
            tableName: "payments";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        providerRef: drizzle_orm_pg_core.PgColumn<{
            name: "providerRef";
            tableName: "payments";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        idempotencyKey: drizzle_orm_pg_core.PgColumn<{
            name: "idempotencyKey";
            tableName: "payments";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        confirmedById: drizzle_orm_pg_core.PgColumn<{
            name: "confirmedById";
            tableName: "payments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paidAt: drizzle_orm_pg_core.PgColumn<{
            name: "paidAt";
            tableName: "payments";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        raw: drizzle_orm_pg_core.PgColumn<{
            name: "raw";
            tableName: "payments";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<string, unknown>;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<string, unknown>;
        }>;
    };
    dialect: "pg";
}>;
/** PRT-03 proofs of cash, transfer or D17 payments (private bucket). */
declare const paymentProofs: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "payment_proofs";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paymentId: drizzle_orm_pg_core.PgColumn<{
            name: "paymentId";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        uploadedById: drizzle_orm_pg_core.PgColumn<{
            name: "uploadedById";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        fileKey: drizzle_orm_pg_core.PgColumn<{
            name: "fileKey";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        mediaId: drizzle_orm_pg_core.PgColumn<{
            name: "mediaId";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "pending" | "approved" | "rejected";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pending", "approved", "rejected"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reviewedById: drizzle_orm_pg_core.PgColumn<{
            name: "reviewedById";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reviewedAt: drizzle_orm_pg_core.PgColumn<{
            name: "reviewedAt";
            tableName: "payment_proofs";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        note: drizzle_orm_pg_core.PgColumn<{
            name: "note";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        rejectionReason: drizzle_orm_pg_core.PgColumn<{
            name: "rejectionReason";
            tableName: "payment_proofs";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "payment_proofs";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PAY-04 refunds from the cancellation policy, approved by the organizer. */
declare const refunds: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "refunds";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "refunds";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "refunds";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        orderId: drizzle_orm_pg_core.PgColumn<{
            name: "orderId";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paymentId: drizzle_orm_pg_core.PgColumn<{
            name: "paymentId";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        amountMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "amountMillimes";
            tableName: "refunds";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reason: drizzle_orm_pg_core.PgColumn<{
            name: "reason";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "approved" | "rejected" | "requested" | "processed";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["requested", "approved", "rejected", "processed"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        requestedById: drizzle_orm_pg_core.PgColumn<{
            name: "requestedById";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        approvedById: drizzle_orm_pg_core.PgColumn<{
            name: "approvedById";
            tableName: "refunds";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        processedAt: drizzle_orm_pg_core.PgColumn<{
            name: "processedAt";
            tableName: "refunds";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * Double-entry ledger. Every money movement writes entries that share a
 * `transactionId` and balance (sum of debits = sum of credits).
 * Accounts are strings such as `organizer:<id>`, `platform:fees`, `gateway:konnect`.
 */
declare const ledgerEntries: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "ledger_entries";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        transactionId: drizzle_orm_pg_core.PgColumn<{
            name: "transactionId";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        account: drizzle_orm_pg_core.PgColumn<{
            name: "account";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        direction: drizzle_orm_pg_core.PgColumn<{
            name: "direction";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "debit" | "credit";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["debit", "credit"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        amountMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "amountMillimes";
            tableName: "ledger_entries";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        orderId: drizzle_orm_pg_core.PgColumn<{
            name: "orderId";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paymentId: drizzle_orm_pg_core.PgColumn<{
            name: "paymentId";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        refundId: drizzle_orm_pg_core.PgColumn<{
            name: "refundId";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        payoutId: drizzle_orm_pg_core.PgColumn<{
            name: "payoutId";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        description: drizzle_orm_pg_core.PgColumn<{
            name: "description";
            tableName: "ledger_entries";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "ledger_entries";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PAY-06 payouts to organizers, providers and hosts (V1 flow; table ready). */
declare const payouts: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "payouts";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "payouts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "payouts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "payouts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        recipientId: drizzle_orm_pg_core.PgColumn<{
            name: "recipientId";
            tableName: "payouts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        amountMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "amountMillimes";
            tableName: "payouts";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "payouts";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "paid" | "pending" | "failed";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pending", "paid", "failed"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reference: drizzle_orm_pg_core.PgColumn<{
            name: "reference";
            tableName: "payouts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paidAt: drizzle_orm_pg_core.PgColumn<{
            name: "paidAt";
            tableName: "payouts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** ORG-02 organizer plans and the free trial (spec 10.1). */
declare const subscriptions: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "subscriptions";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "subscriptions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "subscriptions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "subscriptions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "subscriptions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        plan: drizzle_orm_pg_core.PgColumn<{
            name: "plan";
            tableName: "subscriptions";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "free" | "starter" | "per_event" | "pro" | "provider_pro" | "club";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["free", "starter", "per_event", "pro", "provider_pro", "club"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "subscriptions";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "cancelled" | "expired" | "trialing" | "active" | "past_due";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["trialing", "active", "past_due", "cancelled", "expired"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        trialEndsAt: drizzle_orm_pg_core.PgColumn<{
            name: "trialEndsAt";
            tableName: "subscriptions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        trialPaidEventsUsed: drizzle_orm_pg_core.PgColumn<{
            name: "trialPaidEventsUsed";
            tableName: "subscriptions";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        currentPeriodEnd: drizzle_orm_pg_core.PgColumn<{
            name: "currentPeriodEnd";
            tableName: "subscriptions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** TKT-06 promo codes (V1 feature; table ready). */
declare const promoCodes: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "promo_codes";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "promo_codes";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "promo_codes";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "promo_codes";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        code: drizzle_orm_pg_core.PgColumn<{
            name: "code";
            tableName: "promo_codes";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ownerId: drizzle_orm_pg_core.PgColumn<{
            name: "ownerId";
            tableName: "promo_codes";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "promo_codes";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ticketTypeId: drizzle_orm_pg_core.PgColumn<{
            name: "ticketTypeId";
            tableName: "promo_codes";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "promo_codes";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "percent" | "amount";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["percent", "amount"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        value: drizzle_orm_pg_core.PgColumn<{
            name: "value";
            tableName: "promo_codes";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        maxUses: drizzle_orm_pg_core.PgColumn<{
            name: "maxUses";
            tableName: "promo_codes";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        usedCount: drizzle_orm_pg_core.PgColumn<{
            name: "usedCount";
            tableName: "promo_codes";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        validFrom: drizzle_orm_pg_core.PgColumn<{
            name: "validFrom";
            tableName: "promo_codes";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        validUntil: drizzle_orm_pg_core.PgColumn<{
            name: "validUntil";
            tableName: "promo_codes";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PAY-08 invoices (VAT 19% on subscriptions and commissions). */
declare const invoices: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "invoices";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "invoices";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "invoices";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "invoices";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        number: drizzle_orm_pg_core.PgColumn<{
            name: "number";
            tableName: "invoices";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "invoices";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        subscriptionId: drizzle_orm_pg_core.PgColumn<{
            name: "subscriptionId";
            tableName: "invoices";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        orderId: drizzle_orm_pg_core.PgColumn<{
            name: "orderId";
            tableName: "invoices";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        amountExclVatMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "amountExclVatMillimes";
            tableName: "invoices";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        vatMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "vatMillimes";
            tableName: "invoices";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        totalMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "totalMillimes";
            tableName: "invoices";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        fileKey: drizzle_orm_pg_core.PgColumn<{
            name: "fileKey";
            tableName: "invoices";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        issuedAt: drizzle_orm_pg_core.PgColumn<{
            name: "issuedAt";
            tableName: "invoices";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Messages already sent by the daily job, so running it twice never sends one twice (F-05). */
declare const notificationLog: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "notification_log";
    schema: undefined;
    columns: {
        key: drizzle_orm_pg_core.PgColumn<{
            name: "key";
            tableName: "notification_log";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        orderId: drizzle_orm_pg_core.PgColumn<{
            name: "orderId";
            tableName: "notification_log";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sentAt: drizzle_orm_pg_core.PgColumn<{
            name: "sentAt";
            tableName: "notification_log";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** WAP-02: WhatsApp messages sent, for the daily limits and so that nothing is sent twice. */
declare const whatsappMessages: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "whatsapp_messages";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "whatsapp_messages";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "whatsapp_messages";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "whatsapp_messages";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        phone: drizzle_orm_pg_core.PgColumn<{
            name: "phone";
            tableName: "whatsapp_messages";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "whatsapp_messages";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        key: drizzle_orm_pg_core.PgColumn<{
            name: "key";
            tableName: "whatsapp_messages";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "whatsapp_messages";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * WAP-01: messages received on WhatsApp, so each is answered once and nobody
 * is answered without end. What was written is never kept.
 */
declare const whatsappInbound: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "whatsapp_inbound";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "whatsapp_inbound";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "whatsapp_inbound";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        onceKey: drizzle_orm_pg_core.PgColumn<{
            name: "onceKey";
            tableName: "whatsapp_inbound";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        answer: drizzle_orm_pg_core.PgColumn<{
            name: "answer";
            tableName: "whatsapp_inbound";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "whatsapp_inbound";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Messages an organizer sent to everyone with a booking (COM-02). */
declare const broadcasts: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "broadcasts";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "broadcasts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "broadcasts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        authorId: drizzle_orm_pg_core.PgColumn<{
            name: "authorId";
            tableName: "broadcasts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        message: drizzle_orm_pg_core.PgColumn<{
            name: "message";
            tableName: "broadcasts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        told: drizzle_orm_pg_core.PgColumn<{
            name: "told";
            tableName: "broadcasts";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        unreached: drizzle_orm_pg_core.PgColumn<{
            name: "unreached";
            tableName: "broadcasts";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "broadcasts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

/** Global roles held by one account (spec section 5, ACC-05). Hosting a private event needs no role. */
declare const userRole: drizzle_orm_pg_core.PgEnum<["participant", "organizer", "provider", "brand", "admin"]>;
declare const locale: drizzle_orm_pg_core.PgEnum<["ar", "fr", "en"]>;
/** ACC-06 privacy settings. */
declare const profileVisibility: drizzle_orm_pg_core.PgEnum<["public", "friends", "private"]>;
declare const inviteAudience: drizzle_orm_pg_core.PgEnum<["everyone", "friends", "nobody"]>;
declare const legalStatus: drizzle_orm_pg_core.PgEnum<["association", "company", "independent"]>;
/** PRV-02 provider types. */
declare const providerType: drizzle_orm_pg_core.PgEnum<["venue", "catering", "decoration", "dj_sound", "photo_video", "animator", "transport", "guide_coach", "gear_rental", "lodging", "insurance"]>;
/** ACC-04 documents. */
declare const verificationDocument: drizzle_orm_pg_core.PgEnum<["national_id", "jort", "rne", "tourism_licence"]>;
declare const reviewStatus: drizzle_orm_pg_core.PgEnum<["pending", "approved", "rejected"]>;
declare const notificationChannel: drizzle_orm_pg_core.PgEnum<["push", "email", "sms"]>;
declare const friendshipStatus: drizzle_orm_pg_core.PgEnum<["pending", "accepted", "declined"]>;
declare const followTarget: drizzle_orm_pg_core.PgEnum<["user", "organizer", "provider"]>;
/** COM-05 a participant and an event's organizers; COM-06 a private event's group chat. */
declare const conversationKind: drizzle_orm_pg_core.PgEnum<["organizer", "group"]>;
declare const reactionTarget: drizzle_orm_pg_core.PgEnum<["post", "comment", "media"]>;
declare const reactionKind: drizzle_orm_pg_core.PgEnum<["like", "love", "fire", "clap", "haha"]>;
declare const mediaKind: drizzle_orm_pg_core.PgEnum<["image", "video", "document", "gpx"]>;
declare const storageBucket: drizzle_orm_pg_core.PgEnum<["public", "private"]>;
/** Where a media file's bytes are (ADR 0026): Cloudinary, or local disk for runs without keys. */
declare const mediaProvider: drizzle_orm_pg_core.PgEnum<["local", "cloudinary"]>;
/** MED spec 2.3: what an image is used for. */
declare const mediaPurpose: drizzle_orm_pg_core.PgEnum<["cover", "gallery", "avatar", "logo", "proof", "place"]>;
declare const reportTarget: drizzle_orm_pg_core.PgEnum<["event", "post", "comment", "user", "organizer", "provider", "message", "place", "review"]>;
/** F-10: what an organizer sends the team from the dashboard. */
declare const feedbackKind: drizzle_orm_pg_core.PgEnum<["problem", "suggestion"]>;
declare const feedbackStatus: drizzle_orm_pg_core.PgEnum<["open", "done"]>;
/** PLC-01: places catalog, imported from OpenStreetMap. */
declare const osmType: drizzle_orm_pg_core.PgEnum<["node", "way", "relation"]>;
declare const placeCategory: drizzle_orm_pg_core.PgEnum<["nature", "camping", "parks", "sport", "stays", "culture", "wellness", "food", "entertainment"]>;
declare const placeStatus: drizzle_orm_pg_core.PgEnum<["imported", "verified", "claimed", "hidden"]>;
declare const reportStatus: drizzle_orm_pg_core.PgEnum<["open", "reviewing", "actioned", "dismissed"]>;
/** The four event models (6.1). */
declare const eventModel: drizzle_orm_pg_core.PgEnum<["ticketed", "group_trip", "private", "slot_booking"]>;
/**
 * Lifecycle (6.3). Private events reuse it: `published` means "invitations sent",
 * `ongoing` means "happening".
 */
declare const eventStatus: drizzle_orm_pg_core.PgEnum<["draft", "published", "full", "closed", "ongoing", "completed", "cancelled"]>;
/** EVT-03. `community` visibility arrives with communities in V1. */
declare const eventVisibility: drizzle_orm_pg_core.PgEnum<["public", "unlisted", "private"]>;
/** EVT-05. */
declare const cancellationPolicy: drizzle_orm_pg_core.PgEnum<["flexible", "moderate", "strict"]>;
/** TKT-01. */
declare const registrationType: drizzle_orm_pg_core.PgEnum<["free_rsvp", "paid", "deposit", "pay_at_door"]>;
/** TKT-02. */
declare const ticketKind: drizzle_orm_pg_core.PgEnum<["standard", "early_bird", "vip", "student", "couple", "group"]>;
declare const questionType: drizzle_orm_pg_core.PgEnum<["text", "select", "number"]>;
/** RSVP states (6.4). */
declare const rsvpStatus: drizzle_orm_pg_core.PgEnum<["invited", "seen", "going", "maybe", "not_going"]>;
declare const invitationChannel: drizzle_orm_pg_core.PgEnum<["link", "friend", "contact"]>;
declare const orderKind: drizzle_orm_pg_core.PgEnum<["ticket", "slot", "provider_deposit", "contribution"]>;
declare const orderSource: drizzle_orm_pg_core.PgEnum<["online", "manual"]>;
declare const orderStatus: drizzle_orm_pg_core.PgEnum<["pending", "awaiting_payment", "partially_paid", "paid", "cancelled", "refunded", "expired"]>;
/** A booking holds places; `held` expires unless paid or confirmed (NFR peak load). */
declare const bookingStatus: drizzle_orm_pg_core.PgEnum<["held", "confirmed", "waitlisted", "offered", "cancelled", "expired"]>;
declare const paymentProvider: drizzle_orm_pg_core.PgEnum<["mock", "manual", "konnect", "flouci"]>;
declare const paymentMethod: drizzle_orm_pg_core.PgEnum<["card", "e_dinar", "d17", "cash", "bank_transfer"]>;
declare const paymentStatus: drizzle_orm_pg_core.PgEnum<["pending", "succeeded", "failed", "cancelled", "refunded"]>;
declare const refundStatus: drizzle_orm_pg_core.PgEnum<["requested", "approved", "rejected", "processed"]>;
declare const ledgerDirection: drizzle_orm_pg_core.PgEnum<["debit", "credit"]>;
declare const payoutStatus: drizzle_orm_pg_core.PgEnum<["pending", "paid", "failed"]>;
/** Plans from spec section 10.2. */
declare const subscriptionPlan: drizzle_orm_pg_core.PgEnum<["free", "starter", "per_event", "pro", "provider_pro", "club"]>;
declare const subscriptionStatus: drizzle_orm_pg_core.PgEnum<["trialing", "active", "past_due", "cancelled", "expired"]>;
declare const discountKind: drizzle_orm_pg_core.PgEnum<["percent", "amount"]>;

/**
 * EVT-08: what the Planner needs to recommend a trip. The activities are the
 * sub-options of the Planner's question bank (cahier 3.4), so an answer finds
 * the trips that match it. Budget is read from the event's price, never asked.
 */
declare const INTENT_ACTIVITIES: {
    readonly sport: readonly ["running", "workout", "cycling", "ball_sports", "swimming", "climbing", "water_sports", "bowling"];
    readonly nature: readonly ["hiking", "beach", "forest_walk", "camping", "waterfall", "viewpoint"];
    readonly food: readonly ["restaurant", "cooking_class", "food_tour", "brunch", "picnic"];
    readonly culture: readonly ["museum", "medina_walk", "heritage_site", "workshop"];
    readonly relax: readonly ["wellness", "quiet_beach", "guest_house"];
    readonly night: readonly ["concert", "party", "show", "cinema"];
    readonly kids: readonly ["park", "animals", "kids_activity"];
};
type Intent = keyof typeof INTENT_ACTIVITIES;
declare const LEVELS: readonly ["easy", "moderate", "challenging"];
type Level = (typeof LEVELS)[number];

type PlannerIntent = Intent | 'surprise';
/** Answers a question can set. */
declare const ANSWER_FIELDS: readonly ["activity", "when", "who", "level", "budget", "area"];
type AnswerField = (typeof ANSWER_FIELDS)[number];
/** `google` and `tripadvisor` are places of theirs, by their id: the one thing of theirs we may keep. */
type AnchorKind = 'place' | 'trip' | 'google' | 'tripadvisor';

/** Filters of Travel Advisor: only one value of each is applied, and a `type` needs its category. */
type TripadvisorList = {
    of: 'attraction';
    category: string;
    type?: string;
} | {
    of: 'restaurant';
    meal?: string;
};

/** Languages supported by Doulisha (specification section 8). */
declare const locales: readonly ["ar", "fr", "en"];
type Locale = (typeof locales)[number];

/**
 * @doulisha/i18n: locales, messages (ar, fr, en) and formatters (TND, Africa/Tunis dates).
 * Framework-free so the future mobile app can reuse it (ADR 0006).
 */

/** Text written in the three interface languages (categories, templates). */
interface LocalizedText {
    ar: string;
    fr: string;
    en: string;
}

type CancellationPolicy = 'flexible' | 'moderate' | 'strict';
type RegistrationType = 'free_rsvp' | 'paid' | 'deposit' | 'pay_at_door';
/** Modules a template switches on (spec 6.2). */
type TemplateModule = 'tickets' | 'payments' | 'attendees' | 'checkin' | 'waitlist' | 'itinerary' | 'meeting_points' | 'invitations' | 'rsvp' | 'gift_pool' | 'providers' | 'slots';
interface FieldBase {
    /** Key inside `events.details`. */
    key: string;
    label: LocalizedText;
    help?: LocalizedText;
    required?: boolean;
}
type TemplateField = (FieldBase & {
    type: 'number';
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
}) | (FieldBase & {
    type: 'text';
    maxLength?: number;
    multiline?: boolean;
}) | (FieldBase & {
    type: 'select';
    options: {
        value: string;
        label: LocalizedText;
    }[];
    multiple?: boolean;
}) | (FieldBase & {
    type: 'boolean';
})
/** A media id pointing to an uploaded GPX track. */
 | (FieldBase & {
    type: 'gpx';
});
/** EVT-05 brief as stored on an event, in the event's language. */
interface EventBrief {
    whatToBring?: string[];
    dressCode?: string;
    rules?: string;
    safety?: string;
}
/** Default brief offered by the wizard, in the three interface languages. */
interface LocalizedBrief {
    whatToBring?: LocalizedText[];
    dressCode?: LocalizedText;
    rules?: LocalizedText;
    safety?: LocalizedText;
}
/** JSON stored in `templates.definition`. Admins can edit it (EVT-09). */
interface TemplateDefinitionData {
    fields: TemplateField[];
    defaultBrief: LocalizedBrief;
    cancellationPolicy: CancellationPolicy;
    registrationTypes: RegistrationType[];
    modules: TemplateModule[];
    /** Keys of `fields` exposed as search filters (DSC-01). */
    searchFilters: string[];
    /** Visual style for generated share images (SHR-02). */
    shareStyle: {
        accent: string;
        layout: 'photo' | 'poster' | 'invitation';
    };
    defaultVisibility: 'public' | 'unlisted' | 'private';
}

/**
 * REC-03: one question of the Planner. Admins change its words, its order,
 * its choices and the intents that get it. The values a choice can take are
 * fixed, because the search has to understand them.
 */
interface PlannerQuestion {
    key: string;
    /** Place in the order of questions. */
    sort: number;
    field: AnswerField;
    /** Intents that get this question. */
    intents: PlannerIntent[];
    text: LocalizedText;
    /** Values offered, in order. Their names are translated with the site. Empty for a town. */
    choices: string[];
    isActive: boolean;
}

/**
 * REC-07: the steps of the Planner that are counted, with what each may say.
 * Only fixed words: a count never holds a name, a place or a sentence.
 */
declare const PLANNER_STEPS: {
    readonly opened: readonly [""];
    readonly intent: readonly [...("sport" | "nature" | "food" | "culture" | "relax" | "night" | "kids")[], "surprise"];
    readonly asked: readonly ["activity", "when", "who", "level", "budget", "area"];
    readonly answered: readonly ["activity", "when", "who", "level", "budget", "area"];
    readonly skipped: readonly ["activity", "when", "who", "level", "budget", "area"];
    readonly results: readonly [""];
    readonly refined: readonly ["closer", "easier", "cheaper", "scenic", "indoor", "family"];
    /** What the visitor did with the results. */
    readonly trip: readonly [""];
    readonly make_trip: readonly [""];
    readonly save: readonly [""];
    readonly share: readonly [""];
    readonly want: readonly [""];
};
type PlannerStepName = keyof typeof PLANNER_STEPS;

/** Spec 1.3 categories. Names in ar/fr/en; each has an icon and accent colour. */
declare const categories: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "categories";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "categories";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "categories";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "categories";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        slug: drizzle_orm_pg_core.PgColumn<{
            name: "slug";
            tableName: "categories";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "categories";
            dataType: "json";
            columnType: "PgJsonb";
            data: LocalizedText$1;
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: LocalizedText$1;
        }>;
        icon: drizzle_orm_pg_core.PgColumn<{
            name: "icon";
            tableName: "categories";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        accent: drizzle_orm_pg_core.PgColumn<{
            name: "accent";
            tableName: "categories";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "categories";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        isActive: drizzle_orm_pg_core.PgColumn<{
            name: "isActive";
            tableName: "categories";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * EVT-09 category templates, editable by admins as data. The template's
 * `definition` drives the wizard fields, brief, policy, modules and filters.
 */
declare const templates: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "templates";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "templates";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "templates";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "templates";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        key: drizzle_orm_pg_core.PgColumn<{
            name: "key";
            tableName: "templates";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        categoryId: drizzle_orm_pg_core.PgColumn<{
            name: "categoryId";
            tableName: "templates";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        model: drizzle_orm_pg_core.PgColumn<{
            name: "model";
            tableName: "templates";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ticketed" | "group_trip" | "private" | "slot_booking";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ticketed", "group_trip", "private", "slot_booking"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "templates";
            dataType: "json";
            columnType: "PgJsonb";
            data: LocalizedText$1;
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: LocalizedText$1;
        }>;
        definition: drizzle_orm_pg_core.PgColumn<{
            name: "definition";
            tableName: "templates";
            dataType: "json";
            columnType: "PgJsonb";
            data: TemplateDefinitionData;
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: TemplateDefinitionData;
        }>;
        version: drizzle_orm_pg_core.PgColumn<{
            name: "version";
            tableName: "templates";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        isActive: drizzle_orm_pg_core.PgColumn<{
            name: "isActive";
            tableName: "templates";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * REC-03: the Planner's questions, edited by admins. `field`, `intents` and
 * `choices` hold values of `@doulisha/templates`, checked before every change.
 */
declare const plannerQuestions: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "planner_questions";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "planner_questions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "planner_questions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        key: drizzle_orm_pg_core.PgColumn<{
            name: "key";
            tableName: "planner_questions";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "planner_questions";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        field: drizzle_orm_pg_core.PgColumn<{
            name: "field";
            tableName: "planner_questions";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        intents: drizzle_orm_pg_core.PgColumn<{
            name: "intents";
            tableName: "planner_questions";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "planner_questions";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        text: drizzle_orm_pg_core.PgColumn<{
            name: "text";
            tableName: "planner_questions";
            dataType: "json";
            columnType: "PgJsonb";
            data: LocalizedText$1;
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: LocalizedText$1;
        }>;
        choices: drizzle_orm_pg_core.PgColumn<{
            name: "choices";
            tableName: "planner_questions";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "planner_questions";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        isActive: drizzle_orm_pg_core.PgColumn<{
            name: "isActive";
            tableName: "planner_questions";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** What participants were last told about an event (F-05). */
interface AnnouncedEvent {
    /** ISO date. */
    startsAt: string;
    venueName: string | null;
    address: string | null;
    city: string | null;
}
/** One table for every kind of event (ARCHITECTURE section 4). */
declare const events: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "events";
    schema: undefined;
    columns: {
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        slug: drizzle_orm_pg_core.PgColumn<{
            name: "slug";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        organizerProfileId: drizzle_orm_pg_core.PgColumn<{
            name: "organizerProfileId";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        creatorId: drizzle_orm_pg_core.PgColumn<{
            name: "creatorId";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        templateId: drizzle_orm_pg_core.PgColumn<{
            name: "templateId";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        categoryId: drizzle_orm_pg_core.PgColumn<{
            name: "categoryId";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        model: drizzle_orm_pg_core.PgColumn<{
            name: "model";
            tableName: "events";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ticketed" | "group_trip" | "private" | "slot_booking";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ticketed", "group_trip", "private", "slot_booking"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "events";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["draft", "published", "full", "closed", "ongoing", "completed", "cancelled"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        visibility: drizzle_orm_pg_core.PgColumn<{
            name: "visibility";
            tableName: "events";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "private" | "public" | "unlisted";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["public", "unlisted", "private"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        title: drizzle_orm_pg_core.PgColumn<{
            name: "title";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        description: drizzle_orm_pg_core.PgColumn<{
            name: "description";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        language: drizzle_orm_pg_core.PgColumn<{
            name: "language";
            tableName: "events";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ar" | "fr" | "en";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ar", "fr", "en"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        coverUrl: drizzle_orm_pg_core.PgColumn<{
            name: "coverUrl";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        coverMediaId: drizzle_orm_pg_core.PgColumn<{
            name: "coverMediaId";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        startsAt: drizzle_orm_pg_core.PgColumn<{
            name: "startsAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        endsAt: drizzle_orm_pg_core.PgColumn<{
            name: "endsAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        timezone: drizzle_orm_pg_core.PgColumn<{
            name: "timezone";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        venueName: drizzle_orm_pg_core.PgColumn<{
            name: "venueName";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        address: drizzle_orm_pg_core.PgColumn<{
            name: "address";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        city: drizzle_orm_pg_core.PgColumn<{
            name: "city";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        location: drizzle_orm_pg_core.PgColumn<{
            name: "location";
            tableName: "events";
            dataType: "custom";
            columnType: "PgCustomColumn";
            data: GeoPoint;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            pgColumnBuilderBrand: "PgCustomColumnBuilderBrand";
        }>;
        placeId: drizzle_orm_pg_core.PgColumn<{
            name: "placeId";
            tableName: "events";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        googlePlaceId: drizzle_orm_pg_core.PgColumn<{
            name: "googlePlaceId";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        locationHiddenUntilBooking: drizzle_orm_pg_core.PgColumn<{
            name: "locationHiddenUntilBooking";
            tableName: "events";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        minAge: drizzle_orm_pg_core.PgColumn<{
            name: "minAge";
            tableName: "events";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        audience: drizzle_orm_pg_core.PgColumn<{
            name: "audience";
            tableName: "events";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        activity: drizzle_orm_pg_core.PgColumn<{
            name: "activity";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity";
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity";
        }>;
        level: drizzle_orm_pg_core.PgColumn<{
            name: "level";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: "easy" | "moderate" | "challenging";
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: "easy" | "moderate" | "challenging";
        }>;
        moods: drizzle_orm_pg_core.PgColumn<{
            name: "moods";
            tableName: "events";
            dataType: "array";
            columnType: "PgArray";
            data: ("calm" | "adventure" | "festive" | "social" | "romantic" | "discovery")[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
            $type: ("calm" | "adventure" | "festive" | "social" | "romantic" | "discovery")[];
        }>;
        capacity: drizzle_orm_pg_core.PgColumn<{
            name: "capacity";
            tableName: "events";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        minToConfirm: drizzle_orm_pg_core.PgColumn<{
            name: "minToConfirm";
            tableName: "events";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        waitlistEnabled: drizzle_orm_pg_core.PgColumn<{
            name: "waitlistEnabled";
            tableName: "events";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        placesTaken: drizzle_orm_pg_core.PgColumn<{
            name: "placesTaken";
            tableName: "events";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        registrationType: drizzle_orm_pg_core.PgColumn<{
            name: "registrationType";
            tableName: "events";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "free_rsvp" | "paid" | "deposit" | "pay_at_door";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["free_rsvp", "paid", "deposit", "pay_at_door"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        priceFromMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "priceFromMillimes";
            tableName: "events";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bookingOpensAt: drizzle_orm_pg_core.PgColumn<{
            name: "bookingOpensAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bookingClosesAt: drizzle_orm_pg_core.PgColumn<{
            name: "bookingClosesAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        brief: drizzle_orm_pg_core.PgColumn<{
            name: "brief";
            tableName: "events";
            dataType: "json";
            columnType: "PgJsonb";
            data: EventBrief;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: EventBrief;
        }>;
        cancellationPolicy: drizzle_orm_pg_core.PgColumn<{
            name: "cancellationPolicy";
            tableName: "events";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "moderate" | "flexible" | "strict";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["flexible", "moderate", "strict"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        details: drizzle_orm_pg_core.PgColumn<{
            name: "details";
            tableName: "events";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<string, unknown>;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<string, unknown>;
        }>;
        whatsappGroupUrl: drizzle_orm_pg_core.PgColumn<{
            name: "whatsappGroupUrl";
            tableName: "events";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        announced: drizzle_orm_pg_core.PgColumn<{
            name: "announced";
            tableName: "events";
            dataType: "json";
            columnType: "PgJsonb";
            data: AnnouncedEvent;
            driverParam: unknown;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: AnnouncedEvent;
        }>;
        publishedAt: drizzle_orm_pg_core.PgColumn<{
            name: "publishedAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        featuredAt: drizzle_orm_pg_core.PgColumn<{
            name: "featuredAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        hiddenAt: drizzle_orm_pg_core.PgColumn<{
            name: "hiddenAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        cancelledAt: drizzle_orm_pg_core.PgColumn<{
            name: "cancelledAt";
            tableName: "events";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Dates of an event. MVP events have one occurrence; recurring events (EVT-10) are V1. */
declare const occurrences: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "occurrences";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "occurrences";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "occurrences";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "occurrences";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "occurrences";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        startsAt: drizzle_orm_pg_core.PgColumn<{
            name: "startsAt";
            tableName: "occurrences";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        endsAt: drizzle_orm_pg_core.PgColumn<{
            name: "endsAt";
            tableName: "occurrences";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        capacity: drizzle_orm_pg_core.PgColumn<{
            name: "capacity";
            tableName: "occurrences";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        isCancelled: drizzle_orm_pg_core.PgColumn<{
            name: "isCancelled";
            tableName: "occurrences";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** EVT-06 programme: timeline for one-day events, day-by-day itinerary for trips. */
declare const itinerarySteps: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "itinerary_steps";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "itinerary_steps";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "itinerary_steps";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "itinerary_steps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "itinerary_steps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        day: drizzle_orm_pg_core.PgColumn<{
            name: "day";
            tableName: "itinerary_steps";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        startsAt: drizzle_orm_pg_core.PgColumn<{
            name: "startsAt";
            tableName: "itinerary_steps";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        title: drizzle_orm_pg_core.PgColumn<{
            name: "title";
            tableName: "itinerary_steps";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        description: drizzle_orm_pg_core.PgColumn<{
            name: "description";
            tableName: "itinerary_steps";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        location: drizzle_orm_pg_core.PgColumn<{
            name: "location";
            tableName: "itinerary_steps";
            dataType: "custom";
            columnType: "PgCustomColumn";
            data: GeoPoint;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            pgColumnBuilderBrand: "PgCustomColumnBuilderBrand";
        }>;
        placeId: drizzle_orm_pg_core.PgColumn<{
            name: "placeId";
            tableName: "itinerary_steps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "itinerary_steps";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** LOG-01 pick-up points; the participant chooses one at booking. */
declare const meetingPoints: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "meeting_points";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "meeting_points";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "meeting_points";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "meeting_points";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "meeting_points";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "meeting_points";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        address: drizzle_orm_pg_core.PgColumn<{
            name: "address";
            tableName: "meeting_points";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        location: drizzle_orm_pg_core.PgColumn<{
            name: "location";
            tableName: "meeting_points";
            dataType: "custom";
            columnType: "PgCustomColumn";
            data: GeoPoint;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            pgColumnBuilderBrand: "PgCustomColumnBuilderBrand";
        }>;
        meetAt: drizzle_orm_pg_core.PgColumn<{
            name: "meetAt";
            tableName: "meeting_points";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "meeting_points";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** TKT-02 ticket types. `seatsPerTicket` is 2 for couple tickets. */
declare const ticketTypes: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "ticket_types";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "ticket_types";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "ticket_types";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "ticket_types";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "ticket_types";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "ticket_types";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "standard" | "early_bird" | "vip" | "student" | "couple" | "group";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["standard", "early_bird", "vip", "student", "couple", "group"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "ticket_types";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        description: drizzle_orm_pg_core.PgColumn<{
            name: "description";
            tableName: "ticket_types";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        priceMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "priceMillimes";
            tableName: "ticket_types";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        depositMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "depositMillimes";
            tableName: "ticket_types";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        quantity: drizzle_orm_pg_core.PgColumn<{
            name: "quantity";
            tableName: "ticket_types";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sold: drizzle_orm_pg_core.PgColumn<{
            name: "sold";
            tableName: "ticket_types";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        seatsPerTicket: drizzle_orm_pg_core.PgColumn<{
            name: "seatsPerTicket";
            tableName: "ticket_types";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        salesStartAt: drizzle_orm_pg_core.PgColumn<{
            name: "salesStartAt";
            tableName: "ticket_types";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        salesEndAt: drizzle_orm_pg_core.PgColumn<{
            name: "salesEndAt";
            tableName: "ticket_types";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "ticket_types";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        isActive: drizzle_orm_pg_core.PgColumn<{
            name: "isActive";
            tableName: "ticket_types";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** TKT-03 custom questions asked at booking. */
declare const bookingQuestions: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "booking_questions";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "booking_questions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "booking_questions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "booking_questions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "booking_questions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        label: drizzle_orm_pg_core.PgColumn<{
            name: "label";
            tableName: "booking_questions";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        type: drizzle_orm_pg_core.PgColumn<{
            name: "type";
            tableName: "booking_questions";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "number" | "text" | "select";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["text", "select", "number"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        options: drizzle_orm_pg_core.PgColumn<{
            name: "options";
            tableName: "booking_questions";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "booking_questions";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        required: drizzle_orm_pg_core.PgColumn<{
            name: "required";
            tableName: "booking_questions";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "booking_questions";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** INV-02 invitations. Phone contacts are stored only as a salted hash (spec section 8). */
declare const invitations: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "invitations";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "invitations";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "invitations";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        invitedById: drizzle_orm_pg_core.PgColumn<{
            name: "invitedById";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        inviteeUserId: drizzle_orm_pg_core.PgColumn<{
            name: "inviteeUserId";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        contactHash: drizzle_orm_pg_core.PgColumn<{
            name: "contactHash";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        channel: drizzle_orm_pg_core.PgColumn<{
            name: "channel";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "link" | "friend" | "contact";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["link", "friend", "contact"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        token: drizzle_orm_pg_core.PgColumn<{
            name: "token";
            tableName: "invitations";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        seenAt: drizzle_orm_pg_core.PgColumn<{
            name: "seenAt";
            tableName: "invitations";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * People who help at the door: they read the check-in list of one trip and
 * check people in, nothing else. A row starts as a link for one person; the
 * first member who accepts it takes it.
 */
declare const eventStaff: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "event_staff";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "event_staff";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "event_staff";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "event_staff";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "event_staff";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        label: drizzle_orm_pg_core.PgColumn<{
            name: "label";
            tableName: "event_staff";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        token: drizzle_orm_pg_core.PgColumn<{
            name: "token";
            tableName: "event_staff";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        invitedById: drizzle_orm_pg_core.PgColumn<{
            name: "invitedById";
            tableName: "event_staff";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "event_staff";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        acceptedAt: drizzle_orm_pg_core.PgColumn<{
            name: "acceptedAt";
            tableName: "event_staff";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * INV-03 RSVPs. Guests without an account get an anonymous user (Better Auth),
 * so every RSVP has a user.
 */
declare const rsvps: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "rsvps";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "rsvps";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "rsvps";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        invitationId: drizzle_orm_pg_core.PgColumn<{
            name: "invitationId";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        guestName: drizzle_orm_pg_core.PgColumn<{
            name: "guestName";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "invited" | "seen" | "going" | "maybe" | "not_going";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["invited", "seen", "going", "maybe", "not_going"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        plusOnes: drizzle_orm_pg_core.PgColumn<{
            name: "plusOnes";
            tableName: "rsvps";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        dietaryNotes: drizzle_orm_pg_core.PgColumn<{
            name: "dietaryNotes";
            tableName: "rsvps";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        respondedAt: drizzle_orm_pg_core.PgColumn<{
            name: "respondedAt";
            tableName: "rsvps";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** LOG-03 checklist items (table in MVP, UI in V1). */
declare const checklists: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "checklists";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "checklists";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "checklists";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "checklists";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "checklists";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        title: drizzle_orm_pg_core.PgColumn<{
            name: "title";
            tableName: "checklists";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        isDone: drizzle_orm_pg_core.PgColumn<{
            name: "isDone";
            tableName: "checklists";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        assigneeId: drizzle_orm_pg_core.PgColumn<{
            name: "assigneeId";
            tableName: "checklists";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "checklists";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

/** DSC-06: a trip, a place or someone's shared plan a member keeps. Exactly one of the three is set. */
declare const favorites: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "favorites";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "favorites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "favorites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "favorites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        placeId: drizzle_orm_pg_core.PgColumn<{
            name: "placeId";
            tableName: "favorites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        planId: drizzle_orm_pg_core.PgColumn<{
            name: "planId";
            tableName: "favorites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "favorites";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

declare const users: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "users";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "users";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "users";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "users";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "users";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        email: drizzle_orm_pg_core.PgColumn<{
            name: "email";
            tableName: "users";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        emailVerified: drizzle_orm_pg_core.PgColumn<{
            name: "emailVerified";
            tableName: "users";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        image: drizzle_orm_pg_core.PgColumn<{
            name: "image";
            tableName: "users";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        phoneNumber: drizzle_orm_pg_core.PgColumn<{
            name: "phoneNumber";
            tableName: "users";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        phoneNumberVerified: drizzle_orm_pg_core.PgColumn<{
            name: "phoneNumberVerified";
            tableName: "users";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        isAnonymous: drizzle_orm_pg_core.PgColumn<{
            name: "isAnonymous";
            tableName: "users";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
declare const sessions: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "sessions";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "sessions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "sessions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "sessions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "sessions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        token: drizzle_orm_pg_core.PgColumn<{
            name: "token";
            tableName: "sessions";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        expiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "expiresAt";
            tableName: "sessions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ipAddress: drizzle_orm_pg_core.PgColumn<{
            name: "ipAddress";
            tableName: "sessions";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userAgent: drizzle_orm_pg_core.PgColumn<{
            name: "userAgent";
            tableName: "sessions";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
declare const accounts: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "accounts";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "accounts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "accounts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        accountId: drizzle_orm_pg_core.PgColumn<{
            name: "accountId";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        providerId: drizzle_orm_pg_core.PgColumn<{
            name: "providerId";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        accessToken: drizzle_orm_pg_core.PgColumn<{
            name: "accessToken";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        refreshToken: drizzle_orm_pg_core.PgColumn<{
            name: "refreshToken";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        idToken: drizzle_orm_pg_core.PgColumn<{
            name: "idToken";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        accessTokenExpiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "accessTokenExpiresAt";
            tableName: "accounts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        refreshTokenExpiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "refreshTokenExpiresAt";
            tableName: "accounts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        scope: drizzle_orm_pg_core.PgColumn<{
            name: "scope";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        password: drizzle_orm_pg_core.PgColumn<{
            name: "password";
            tableName: "accounts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Better Auth "verification" model: OTP codes and magic-link tokens. */
declare const authTokens: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "auth_tokens";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "auth_tokens";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "auth_tokens";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "auth_tokens";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        identifier: drizzle_orm_pg_core.PgColumn<{
            name: "identifier";
            tableName: "auth_tokens";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        value: drizzle_orm_pg_core.PgColumn<{
            name: "value";
            tableName: "auth_tokens";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        expiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "expiresAt";
            tableName: "auth_tokens";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** ACC-05: one account, several roles. Everyone is implicitly a participant. */
declare const userRoles: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "user_roles";
    schema: undefined;
    columns: {
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "user_roles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        role: drizzle_orm_pg_core.PgColumn<{
            name: "role";
            tableName: "user_roles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "brand" | "provider" | "participant" | "organizer" | "admin";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["participant", "organizer", "provider", "brand", "admin"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        grantedAt: drizzle_orm_pg_core.PgColumn<{
            name: "grantedAt";
            tableName: "user_roles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** ACC-02 personal profile and ACC-06 privacy settings. */
declare const profiles: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "profiles";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        username: drizzle_orm_pg_core.PgColumn<{
            name: "username";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bio: drizzle_orm_pg_core.PgColumn<{
            name: "bio";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        city: drizzle_orm_pg_core.PgColumn<{
            name: "city";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        locale: drizzle_orm_pg_core.PgColumn<{
            name: "locale";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ar" | "fr" | "en";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ar", "fr", "en"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        interests: drizzle_orm_pg_core.PgColumn<{
            name: "interests";
            tableName: "profiles";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        birthday: drizzle_orm_pg_core.PgColumn<{
            name: "birthday";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgDateString";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sportLevels: drizzle_orm_pg_core.PgColumn<{
            name: "sportLevels";
            tableName: "profiles";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<string, number>;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<string, number>;
        }>;
        coverUrl: drizzle_orm_pg_core.PgColumn<{
            name: "coverUrl";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        visibility: drizzle_orm_pg_core.PgColumn<{
            name: "visibility";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "private" | "public" | "friends";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["public", "friends", "private"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        whoCanInvite: drizzle_orm_pg_core.PgColumn<{
            name: "whoCanInvite";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "friends" | "everyone" | "nobody";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["everyone", "friends", "nobody"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        attendanceVisibility: drizzle_orm_pg_core.PgColumn<{
            name: "attendanceVisibility";
            tableName: "profiles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "private" | "public" | "friends";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["public", "friends", "private"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * ACC-02 private emergency contact and medical notes, kept apart from the
 * profile with strict access. Medical notes are stored encrypted by the app.
 */
declare const profileSensitive: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "profile_sensitive";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "profile_sensitive";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "profile_sensitive";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "profile_sensitive";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        emergencyContactName: drizzle_orm_pg_core.PgColumn<{
            name: "emergencyContactName";
            tableName: "profile_sensitive";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        emergencyContactPhone: drizzle_orm_pg_core.PgColumn<{
            name: "emergencyContactPhone";
            tableName: "profile_sensitive";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        medicalNotesCiphertext: drizzle_orm_pg_core.PgColumn<{
            name: "medicalNotesCiphertext";
            tableName: "profile_sensitive";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        consentedAt: drizzle_orm_pg_core.PgColumn<{
            name: "consentedAt";
            tableName: "profile_sensitive";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** ACC-03. */
declare const organizerProfiles: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "organizer_profiles";
    schema: undefined;
    columns: {
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "organizer_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "organizer_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "organizer_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ownerUserId: drizzle_orm_pg_core.PgColumn<{
            name: "ownerUserId";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        slug: drizzle_orm_pg_core.PgColumn<{
            name: "slug";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        logoUrl: drizzle_orm_pg_core.PgColumn<{
            name: "logoUrl";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        coverUrl: drizzle_orm_pg_core.PgColumn<{
            name: "coverUrl";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        logoMediaId: drizzle_orm_pg_core.PgColumn<{
            name: "logoMediaId";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        coverMediaId: drizzle_orm_pg_core.PgColumn<{
            name: "coverMediaId";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bio: drizzle_orm_pg_core.PgColumn<{
            name: "bio";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        categories: drizzle_orm_pg_core.PgColumn<{
            name: "categories";
            tableName: "organizer_profiles";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        regions: drizzle_orm_pg_core.PgColumn<{
            name: "regions";
            tableName: "organizer_profiles";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        socialLinks: drizzle_orm_pg_core.PgColumn<{
            name: "socialLinks";
            tableName: "organizer_profiles";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<string, string>;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<string, string>;
        }>;
        legalStatus: drizzle_orm_pg_core.PgColumn<{
            name: "legalStatus";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "association" | "company" | "independent";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["association", "company", "independent"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        contactPhone: drizzle_orm_pg_core.PgColumn<{
            name: "contactPhone";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        contactEmail: drizzle_orm_pg_core.PgColumn<{
            name: "contactEmail";
            tableName: "organizer_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        paymentInstructions: drizzle_orm_pg_core.PgColumn<{
            name: "paymentInstructions";
            tableName: "organizer_profiles";
            dataType: "json";
            columnType: "PgJsonb";
            data: {
                d17Number?: string;
                bankName?: string;
                rib?: string;
                accountHolder?: string;
            };
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: {
                d17Number?: string;
                bankName?: string;
                rib?: string;
                accountHolder?: string;
            };
        }>;
        verifiedAt: drizzle_orm_pg_core.PgColumn<{
            name: "verifiedAt";
            tableName: "organizer_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * F-09: who accepted which version of the organizer agreement, and when. Kept
 * per person, because a free event can be published without a profile.
 */
declare const organizerAgreements: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "organizer_agreements";
    schema: undefined;
    columns: {
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "organizer_agreements";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        version: drizzle_orm_pg_core.PgColumn<{
            name: "version";
            tableName: "organizer_agreements";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        acceptedAt: drizzle_orm_pg_core.PgColumn<{
            name: "acceptedAt";
            tableName: "organizer_agreements";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Photos of past events on an organizer's profile (founder decision, OPEN_QUESTIONS Q21). */
declare const organizerPhotos: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "organizer_photos";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "organizer_photos";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        organizerProfileId: drizzle_orm_pg_core.PgColumn<{
            name: "organizerProfileId";
            tableName: "organizer_photos";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        url: drizzle_orm_pg_core.PgColumn<{
            name: "url";
            tableName: "organizer_photos";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        mediaId: drizzle_orm_pg_core.PgColumn<{
            name: "mediaId";
            tableName: "organizer_photos";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        caption: drizzle_orm_pg_core.PgColumn<{
            name: "caption";
            tableName: "organizer_photos";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "organizer_photos";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "organizer_photos";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PRV-01 / PRV-02 provider directory. */
declare const providerProfiles: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "provider_profiles";
    schema: undefined;
    columns: {
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "provider_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "provider_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "provider_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ownerUserId: drizzle_orm_pg_core.PgColumn<{
            name: "ownerUserId";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        slug: drizzle_orm_pg_core.PgColumn<{
            name: "slug";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        type: drizzle_orm_pg_core.PgColumn<{
            name: "type";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "venue" | "catering" | "decoration" | "dj_sound" | "photo_video" | "animator" | "transport" | "guide_coach" | "gear_rental" | "lodging" | "insurance";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["venue", "catering", "decoration", "dj_sound", "photo_video", "animator", "transport", "guide_coach", "gear_rental", "lodging", "insurance"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        city: drizzle_orm_pg_core.PgColumn<{
            name: "city";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bio: drizzle_orm_pg_core.PgColumn<{
            name: "bio";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        logoUrl: drizzle_orm_pg_core.PgColumn<{
            name: "logoUrl";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        priceMinMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "priceMinMillimes";
            tableName: "provider_profiles";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        priceMaxMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "priceMaxMillimes";
            tableName: "provider_profiles";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        phone: drizzle_orm_pg_core.PgColumn<{
            name: "phone";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        whatsapp: drizzle_orm_pg_core.PgColumn<{
            name: "whatsapp";
            tableName: "provider_profiles";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        verifiedAt: drizzle_orm_pg_core.PgColumn<{
            name: "verifiedAt";
            tableName: "provider_profiles";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * ACC-03 verification requests and decisions. Doulisha checks organizers by
 * phone; the document columns are for papers, if they are ever asked for.
 */
declare const verifications: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "verifications";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "verifications";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "verifications";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        organizerProfileId: drizzle_orm_pg_core.PgColumn<{
            name: "organizerProfileId";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        providerProfileId: drizzle_orm_pg_core.PgColumn<{
            name: "providerProfileId";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        documentType: drizzle_orm_pg_core.PgColumn<{
            name: "documentType";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "national_id" | "jort" | "rne" | "tourism_licence";
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["national_id", "jort", "rne", "tourism_licence"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        fileKey: drizzle_orm_pg_core.PgColumn<{
            name: "fileKey";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "pending" | "approved" | "rejected";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pending", "approved", "rejected"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reviewedBy: drizzle_orm_pg_core.PgColumn<{
            name: "reviewedBy";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reviewedAt: drizzle_orm_pg_core.PgColumn<{
            name: "reviewedAt";
            tableName: "verifications";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        notes: drizzle_orm_pg_core.PgColumn<{
            name: "notes";
            tableName: "verifications";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * WAP-02: the WhatsApp number an organizer proved is theirs, and the alerts
 * they want on it. A new number waits in `pendingPhone` until its code is typed.
 */
declare const whatsappLinks: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "whatsapp_links";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "whatsapp_links";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "whatsapp_links";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "whatsapp_links";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        phone: drizzle_orm_pg_core.PgColumn<{
            name: "phone";
            tableName: "whatsapp_links";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        verifiedAt: drizzle_orm_pg_core.PgColumn<{
            name: "verifiedAt";
            tableName: "whatsapp_links";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        alerts: drizzle_orm_pg_core.PgColumn<{
            name: "alerts";
            tableName: "whatsapp_links";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "whatsapp_links";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        locale: drizzle_orm_pg_core.PgColumn<{
            name: "locale";
            tableName: "whatsapp_links";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "ar" | "fr" | "en";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["ar", "fr", "en"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        pendingPhone: drizzle_orm_pg_core.PgColumn<{
            name: "pendingPhone";
            tableName: "whatsapp_links";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        codeHash: drizzle_orm_pg_core.PgColumn<{
            name: "codeHash";
            tableName: "whatsapp_links";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        codeExpiresAt: drizzle_orm_pg_core.PgColumn<{
            name: "codeExpiresAt";
            tableName: "whatsapp_links";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        codeTries: drizzle_orm_pg_core.PgColumn<{
            name: "codeTries";
            tableName: "whatsapp_links";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** COM-04 per type and channel (table in MVP, settings UI in V1). */
declare const notificationPreferences: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "notification_preferences";
    schema: undefined;
    columns: {
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "notification_preferences";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        type: drizzle_orm_pg_core.PgColumn<{
            name: "type";
            tableName: "notification_preferences";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        channel: drizzle_orm_pg_core.PgColumn<{
            name: "channel";
            tableName: "notification_preferences";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "email" | "push" | "sms";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["push", "email", "sms"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        enabled: drizzle_orm_pg_core.PgColumn<{
            name: "enabled";
            tableName: "notification_preferences";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "notification_preferences";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

/**
 * PLC-01: Doulisha's own catalog of Tunisian places, imported every week from
 * OpenStreetMap (ODbL: "© OpenStreetMap contributors" wherever it shows). The
 * import owns the columns that come from OpenStreetMap; `status` is Doulisha's.
 */
declare const places: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "places";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "places";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "places";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "places";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        osmType: drizzle_orm_pg_core.PgColumn<{
            name: "osmType";
            tableName: "places";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "node" | "way" | "relation";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["node", "way", "relation"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        osmId: drizzle_orm_pg_core.PgColumn<{
            name: "osmId";
            tableName: "places";
            dataType: "number";
            columnType: "PgBigInt53";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        category: drizzle_orm_pg_core.PgColumn<{
            name: "category";
            tableName: "places";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "nature" | "camping" | "parks" | "sport" | "stays" | "culture" | "wellness" | "food" | "entertainment";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["nature", "camping", "parks", "sport", "stays", "culture", "wellness", "food", "entertainment"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "places";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: drizzle_orm_pg_core.PgColumn<{
            name: "name";
            tableName: "places";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        nameAr: drizzle_orm_pg_core.PgColumn<{
            name: "nameAr";
            tableName: "places";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        nameFr: drizzle_orm_pg_core.PgColumn<{
            name: "nameFr";
            tableName: "places";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        nameEn: drizzle_orm_pg_core.PgColumn<{
            name: "nameEn";
            tableName: "places";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        location: drizzle_orm_pg_core.PgColumn<{
            name: "location";
            tableName: "places";
            dataType: "custom";
            columnType: "PgCustomColumn";
            data: GeoPoint;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            pgColumnBuilderBrand: "PgCustomColumnBuilderBrand";
        }>;
        governorate: drizzle_orm_pg_core.PgColumn<{
            name: "governorate";
            tableName: "places";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        tags: drizzle_orm_pg_core.PgColumn<{
            name: "tags";
            tableName: "places";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<string, string>;
            driverParam: unknown;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<string, string>;
        }>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "places";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "imported" | "verified" | "claimed" | "hidden";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["imported", "verified", "claimed", "hidden"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        lastSeenAt: drizzle_orm_pg_core.PgColumn<{
            name: "lastSeenAt";
            tableName: "places";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        missingSince: drizzle_orm_pg_core.PgColumn<{
            name: "missingSince";
            tableName: "places";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * Calls to the Google Maps web services, per day in Tunisia: they are billed,
 * so a daily budget stops them. Counts only: no visitor, no search.
 */
declare const googleCalls: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "google_calls";
    schema: undefined;
    columns: {
        day: drizzle_orm_pg_core.PgColumn<{
            name: "day";
            tableName: "google_calls";
            dataType: "string";
            columnType: "PgDateString";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "google_calls";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        count: drizzle_orm_pg_core.PgColumn<{
            name: "count";
            tableName: "google_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * Requests to Travel Advisor (ADR 0034), per month in Tunisia, against its
 * monthly quota. A count only: no visitor, no search, no place.
 */
declare const tripadvisorCalls: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "tripadvisor_calls";
    schema: undefined;
    columns: {
        month: drizzle_orm_pg_core.PgColumn<{
            name: "month";
            tableName: "tripadvisor_calls";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        count: drizzle_orm_pg_core.PgColumn<{
            name: "count";
            tableName: "tripadvisor_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        remaining: drizzle_orm_pg_core.PgColumn<{
            name: "remaining";
            tableName: "tripadvisor_calls";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        resetsAt: drizzle_orm_pg_core.PgColumn<{
            name: "resetsAt";
            tableName: "tripadvisor_calls";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PLC-01: one row per import, to see when the catalog was last refreshed and what changed. */
declare const placeImports: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "place_imports";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "place_imports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        startedAt: drizzle_orm_pg_core.PgColumn<{
            name: "startedAt";
            tableName: "place_imports";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        finishedAt: drizzle_orm_pg_core.PgColumn<{
            name: "finishedAt";
            tableName: "place_imports";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        found: drizzle_orm_pg_core.PgColumn<{
            name: "found";
            tableName: "place_imports";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        added: drizzle_orm_pg_core.PgColumn<{
            name: "added";
            tableName: "place_imports";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updated: drizzle_orm_pg_core.PgColumn<{
            name: "updated";
            tableName: "place_imports";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        missing: drizzle_orm_pg_core.PgColumn<{
            name: "missing";
            tableName: "place_imports";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        complete: drizzle_orm_pg_core.PgColumn<{
            name: "complete";
            tableName: "place_imports";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * PLC-02: what Doulisha adds to a place, kept apart from `places` so the weekly
 * import never overwrites it. The values are those of `placeDetailsSchema`.
 */
declare const placeDetails: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "place_details";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "place_details";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "place_details";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        placeId: drizzle_orm_pg_core.PgColumn<{
            name: "placeId";
            tableName: "place_details";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        description: drizzle_orm_pg_core.PgColumn<{
            name: "description";
            tableName: "place_details";
            dataType: "json";
            columnType: "PgJsonb";
            data: Record<"ar" | "fr" | "en", string | null>;
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: Record<"ar" | "fr" | "en", string | null>;
        }>;
        access: drizzle_orm_pg_core.PgColumn<{
            name: "access";
            tableName: "place_details";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "place_details";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        parking: drizzle_orm_pg_core.PgColumn<{
            name: "parking";
            tableName: "place_details";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        seasons: drizzle_orm_pg_core.PgColumn<{
            name: "seasons";
            tableName: "place_details";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "place_details";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgText";
                data: string;
                enumValues: [string, ...string[]];
                driverParam: string;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        difficulty: drizzle_orm_pg_core.PgColumn<{
            name: "difficulty";
            tableName: "place_details";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        shade: drizzle_orm_pg_core.PgColumn<{
            name: "shade";
            tableName: "place_details";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        familyFriendly: drizzle_orm_pg_core.PgColumn<{
            name: "familyFriendly";
            tableName: "place_details";
            dataType: "boolean";
            columnType: "PgBoolean";
            data: boolean;
            driverParam: boolean;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        feeMillimes: drizzle_orm_pg_core.PgColumn<{
            name: "feeMillimes";
            tableName: "place_details";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        photoIds: drizzle_orm_pg_core.PgColumn<{
            name: "photoIds";
            tableName: "place_details";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "place_details";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                enumValues: undefined;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        photoCredit: drizzle_orm_pg_core.PgColumn<{
            name: "photoCredit";
            tableName: "place_details";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        verifiedAt: drizzle_orm_pg_core.PgColumn<{
            name: "verifiedAt";
            tableName: "place_details";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedBy: drizzle_orm_pg_core.PgColumn<{
            name: "updatedBy";
            tableName: "place_details";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

/**
 * REC-06: a plan saved from the Planner. It keeps ids, read again each time it
 * is shown, so it never repeats a price or a date that has changed.
 */
declare const plans: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "plans";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "plans";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "plans";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "plans";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        publicId: drizzle_orm_pg_core.PgColumn<{
            name: "publicId";
            tableName: "plans";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "plans";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        answers: drizzle_orm_pg_core.PgColumn<{
            name: "answers";
            tableName: "plans";
            dataType: "json";
            columnType: "PgJsonb";
            data: {
                refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                when?: string | undefined;
                who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                level?: "easy" | "moderate" | "challenging" | undefined;
                budget?: "free" | "under30" | "under100" | undefined;
                area?: string | undefined;
                near?: string | undefined;
                radiusKm?: number | undefined;
            };
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: {
                refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                when?: string | undefined;
                who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                level?: "easy" | "moderate" | "challenging" | undefined;
                budget?: "free" | "under30" | "under100" | undefined;
                area?: string | undefined;
                near?: string | undefined;
                radiusKm?: number | undefined;
            };
        }>;
        placeIds: drizzle_orm_pg_core.PgColumn<{
            name: "placeIds";
            tableName: "plans";
            dataType: "array";
            columnType: "PgArray";
            data: string[];
            driverParam: string | string[];
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: drizzle_orm.Column<{
                name: "";
                tableName: "plans";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            identity: undefined;
            generated: undefined;
        }, {}, {
            baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                name: "";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                enumValues: undefined;
            }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
            size: undefined;
        }>;
        googlePlaceId: drizzle_orm_pg_core.PgColumn<{
            name: "googlePlaceId";
            tableName: "plans";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        tripadvisorPlaceId: drizzle_orm_pg_core.PgColumn<{
            name: "tripadvisorPlaceId";
            tableName: "plans";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "plans";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sharedAt: drizzle_orm_pg_core.PgColumn<{
            name: "sharedAt";
            tableName: "plans";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * REC-06: a member would like a trip nobody organizes yet. Feeds the report to
 * organizers; the alert itself comes later (V1).
 */
declare const demandAlerts: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "demand_alerts";
    schema: undefined;
    columns: {
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "demand_alerts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "demand_alerts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "demand_alerts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "demand_alerts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        answers: drizzle_orm_pg_core.PgColumn<{
            name: "answers";
            tableName: "demand_alerts";
            dataType: "json";
            columnType: "PgJsonb";
            data: {
                refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                when?: string | undefined;
                who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                level?: "easy" | "moderate" | "challenging" | undefined;
                budget?: "free" | "under30" | "under100" | undefined;
                area?: string | undefined;
                near?: string | undefined;
                radiusKm?: number | undefined;
            };
            driverParam: unknown;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: {
                refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                when?: string | undefined;
                who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                level?: "easy" | "moderate" | "challenging" | undefined;
                budget?: "free" | "under30" | "under100" | undefined;
                area?: string | undefined;
                near?: string | undefined;
                radiusKm?: number | undefined;
            };
        }>;
    };
    dialect: "pg";
}>;
/**
 * REC-07: how often each step of the Planner happened on a day in Tunisia.
 * Counts only: no visitor, no device, no time.
 */
declare const plannerSteps: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "planner_steps";
    schema: undefined;
    columns: {
        day: drizzle_orm_pg_core.PgColumn<{
            name: "day";
            tableName: "planner_steps";
            dataType: "string";
            columnType: "PgDateString";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        step: drizzle_orm_pg_core.PgColumn<{
            name: "step";
            tableName: "planner_steps";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        detail: drizzle_orm_pg_core.PgColumn<{
            name: "detail";
            tableName: "planner_steps";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        count: drizzle_orm_pg_core.PgColumn<{
            name: "count";
            tableName: "planner_steps";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** REC-07: what was searched and how much matched, to see where trips are missing. No visitor, no position. */
declare const plannerSearches: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "planner_searches";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "planner_searches";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        intent: drizzle_orm_pg_core.PgColumn<{
            name: "intent";
            tableName: "planner_searches";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        activity: drizzle_orm_pg_core.PgColumn<{
            name: "activity";
            tableName: "planner_searches";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        area: drizzle_orm_pg_core.PgColumn<{
            name: "area";
            tableName: "planner_searches";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        trips: drizzle_orm_pg_core.PgColumn<{
            name: "trips";
            tableName: "planner_searches";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        places: drizzle_orm_pg_core.PgColumn<{
            name: "places";
            tableName: "planner_searches";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "planner_searches";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

declare const usersRelations: drizzle_orm.Relations<"users", {
    profile: drizzle_orm.One<"profiles", true>;
    roles: drizzle_orm.Many<"user_roles">;
    organizerProfiles: drizzle_orm.Many<"organizer_profiles">;
}>;
declare const userRolesRelations: drizzle_orm.Relations<"user_roles", {
    user: drizzle_orm.One<"users", true>;
}>;
declare const profilesRelations: drizzle_orm.Relations<"profiles", {
    user: drizzle_orm.One<"users", true>;
}>;
declare const organizerProfilesRelations: drizzle_orm.Relations<"organizer_profiles", {
    owner: drizzle_orm.One<"users", true>;
    events: drizzle_orm.Many<"events">;
    photos: drizzle_orm.Many<"organizer_photos">;
}>;
declare const organizerPhotosRelations: drizzle_orm.Relations<"organizer_photos", {
    organizer: drizzle_orm.One<"organizer_profiles", true>;
}>;
declare const categoriesRelations: drizzle_orm.Relations<"categories", {
    templates: drizzle_orm.Many<"templates">;
    events: drizzle_orm.Many<"events">;
}>;
declare const templatesRelations: drizzle_orm.Relations<"templates", {
    category: drizzle_orm.One<"categories", true>;
}>;
declare const eventsRelations: drizzle_orm.Relations<"events", {
    category: drizzle_orm.One<"categories", true>;
    template: drizzle_orm.One<"templates", true>;
    organizer: drizzle_orm.One<"organizer_profiles", false>;
    creator: drizzle_orm.One<"users", true>;
    ticketTypes: drizzle_orm.Many<"ticket_types">;
    meetingPoints: drizzle_orm.Many<"meeting_points">;
    invitations: drizzle_orm.Many<"invitations">;
    rsvps: drizzle_orm.Many<"rsvps">;
    bookings: drizzle_orm.Many<"bookings">;
}>;
declare const ticketTypesRelations: drizzle_orm.Relations<"ticket_types", {
    event: drizzle_orm.One<"events", true>;
}>;
declare const meetingPointsRelations: drizzle_orm.Relations<"meeting_points", {
    event: drizzle_orm.One<"events", true>;
}>;
declare const invitationsRelations: drizzle_orm.Relations<"invitations", {
    event: drizzle_orm.One<"events", true>;
}>;
declare const rsvpsRelations: drizzle_orm.Relations<"rsvps", {
    event: drizzle_orm.One<"events", true>;
    user: drizzle_orm.One<"users", true>;
}>;
declare const ordersRelations: drizzle_orm.Relations<"orders", {
    buyer: drizzle_orm.One<"users", true>;
    event: drizzle_orm.One<"events", false>;
    bookings: drizzle_orm.Many<"bookings">;
    payments: drizzle_orm.Many<"payments">;
}>;
declare const bookingsRelations: drizzle_orm.Relations<"bookings", {
    order: drizzle_orm.One<"orders", true>;
    event: drizzle_orm.One<"events", true>;
    ticketType: drizzle_orm.One<"ticket_types", false>;
    meetingPoint: drizzle_orm.One<"meeting_points", false>;
    attendees: drizzle_orm.Many<"attendees">;
}>;
declare const attendeesRelations: drizzle_orm.Relations<"attendees", {
    booking: drizzle_orm.One<"bookings", true>;
    event: drizzle_orm.One<"events", true>;
}>;
declare const paymentsRelations: drizzle_orm.Relations<"payments", {
    order: drizzle_orm.One<"orders", true>;
}>;

/** SOC-02 mutual friendship: one row per pair, in either direction. */
declare const friendships: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "friendships";
    schema: undefined;
    columns: {
        requesterId: drizzle_orm_pg_core.PgColumn<{
            name: "requesterId";
            tableName: "friendships";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        addresseeId: drizzle_orm_pg_core.PgColumn<{
            name: "addresseeId";
            tableName: "friendships";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "friendships";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "pending" | "accepted" | "declined";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pending", "accepted", "declined"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "friendships";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        respondedAt: drizzle_orm_pg_core.PgColumn<{
            name: "respondedAt";
            tableName: "friendships";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** SOC-01 follow organizers, providers or people. `targetId` points to the matching table. */
declare const follows: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "follows";
    schema: undefined;
    columns: {
        followerId: drizzle_orm_pg_core.PgColumn<{
            name: "followerId";
            tableName: "follows";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetType: drizzle_orm_pg_core.PgColumn<{
            name: "targetType";
            tableName: "follows";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "provider" | "organizer" | "user";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["user", "organizer", "provider"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetId: drizzle_orm_pg_core.PgColumn<{
            name: "targetId";
            tableName: "follows";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "follows";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** SOC-01: trips a follower was told about, so each is told once and a day has one e-mail at most. */
declare const followNotices: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "follow_notices";
    schema: undefined;
    columns: {
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "follow_notices";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "follow_notices";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "follow_notices";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * PRT-06: people who said yes, when booking, to hear about an organizer's next
 * trips. No row means no; saying stop deletes it.
 */
declare const organizerContacts: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "organizer_contacts";
    schema: undefined;
    columns: {
        organizerProfileId: drizzle_orm_pg_core.PgColumn<{
            name: "organizerProfileId";
            tableName: "organizer_contacts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "organizer_contacts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "organizer_contacts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** PRT-06: invitations sent by e-mail, so a person gets one per trip and one a week per organizer. */
declare const tripInvites: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "trip_invites";
    schema: undefined;
    columns: {
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "trip_invites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "trip_invites";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "trip_invites";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** SOC-04 event wall posts (and feed posts when `eventId` is null). */
declare const posts: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "posts";
    schema: undefined;
    columns: {
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "posts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "posts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "posts";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "posts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        authorId: drizzle_orm_pg_core.PgColumn<{
            name: "authorId";
            tableName: "posts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "posts";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        body: drizzle_orm_pg_core.PgColumn<{
            name: "body";
            tableName: "posts";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
declare const comments: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "comments";
    schema: undefined;
    columns: {
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "comments";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "comments";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "comments";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "comments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        postId: drizzle_orm_pg_core.PgColumn<{
            name: "postId";
            tableName: "comments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        authorId: drizzle_orm_pg_core.PgColumn<{
            name: "authorId";
            tableName: "comments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        parentId: drizzle_orm_pg_core.PgColumn<{
            name: "parentId";
            tableName: "comments";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        body: drizzle_orm_pg_core.PgColumn<{
            name: "body";
            tableName: "comments";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** TRS-02: what someone who was checked in says of a trip, once it is over. One per person and trip. */
declare const reviews: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "reviews";
    schema: undefined;
    columns: {
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "reviews";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "reviews";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: drizzle_orm_pg_core.PgColumn<{
            name: "updatedAt";
            tableName: "reviews";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "reviews";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "reviews";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        authorId: drizzle_orm_pg_core.PgColumn<{
            name: "authorId";
            tableName: "reviews";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        rating: drizzle_orm_pg_core.PgColumn<{
            name: "rating";
            tableName: "reviews";
            dataType: "number";
            columnType: "PgSmallInt";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        body: drizzle_orm_pg_core.PgColumn<{
            name: "body";
            tableName: "reviews";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reply: drizzle_orm_pg_core.PgColumn<{
            name: "reply";
            tableName: "reviews";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        repliedAt: drizzle_orm_pg_core.PgColumn<{
            name: "repliedAt";
            tableName: "reviews";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** SOC-05. */
declare const reactions: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "reactions";
    schema: undefined;
    columns: {
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "reactions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetType: drizzle_orm_pg_core.PgColumn<{
            name: "targetType";
            tableName: "reactions";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "post" | "comment" | "media";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["post", "comment", "media"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetId: drizzle_orm_pg_core.PgColumn<{
            name: "targetId";
            tableName: "reactions";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "reactions";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "like" | "love" | "fire" | "clap" | "haha";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["like", "love", "fire", "clap", "haha"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "reactions";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Crop rectangle in pixels of the original, applied at delivery (MED rule Q2). */
interface MediaCropData {
    x: number;
    y: number;
    w: number;
    h: number;
}
/**
 * Uploaded files (module MED, ADR 0026): the original is stored as uploaded and
 * every display URL is built from this row, never stored.
 */
declare const media: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "media";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "media";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        ownerId: drizzle_orm_pg_core.PgColumn<{
            name: "ownerId";
            tableName: "media";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "media";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "image" | "video" | "document" | "gpx";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["image", "video", "document", "gpx"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bucket: drizzle_orm_pg_core.PgColumn<{
            name: "bucket";
            tableName: "media";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "private" | "public";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["public", "private"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        provider: drizzle_orm_pg_core.PgColumn<{
            name: "provider";
            tableName: "media";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "local" | "cloudinary";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["local", "cloudinary"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        key: drizzle_orm_pg_core.PgColumn<{
            name: "key";
            tableName: "media";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        purpose: drizzle_orm_pg_core.PgColumn<{
            name: "purpose";
            tableName: "media";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "cover" | "gallery" | "avatar" | "logo" | "proof" | "place";
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["cover", "gallery", "avatar", "logo", "proof", "place"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        version: drizzle_orm_pg_core.PgColumn<{
            name: "version";
            tableName: "media";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        format: drizzle_orm_pg_core.PgColumn<{
            name: "format";
            tableName: "media";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        bytes: drizzle_orm_pg_core.PgColumn<{
            name: "bytes";
            tableName: "media";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        checksumSha256: drizzle_orm_pg_core.PgColumn<{
            name: "checksumSha256";
            tableName: "media";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        width: drizzle_orm_pg_core.PgColumn<{
            name: "width";
            tableName: "media";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        height: drizzle_orm_pg_core.PgColumn<{
            name: "height";
            tableName: "media";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        crop: drizzle_orm_pg_core.PgColumn<{
            name: "crop";
            tableName: "media";
            dataType: "json";
            columnType: "PgJsonb";
            data: MediaCropData;
            driverParam: unknown;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: MediaCropData;
        }>;
        alt: drizzle_orm_pg_core.PgColumn<{
            name: "alt";
            tableName: "media";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "media";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        postId: drizzle_orm_pg_core.PgColumn<{
            name: "postId";
            tableName: "media";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        sort: drizzle_orm_pg_core.PgColumn<{
            name: "sort";
            tableName: "media";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "media";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "media";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** TRS-03 reports, handled in the ADM-02 moderation queue. */
declare const reports: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "reports";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reporterId: drizzle_orm_pg_core.PgColumn<{
            name: "reporterId";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetType: drizzle_orm_pg_core.PgColumn<{
            name: "targetType";
            tableName: "reports";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "provider" | "message" | "organizer" | "user" | "post" | "comment" | "place" | "event" | "review";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["event", "post", "comment", "user", "organizer", "provider", "message", "place", "review"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetId: drizzle_orm_pg_core.PgColumn<{
            name: "targetId";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reason: drizzle_orm_pg_core.PgColumn<{
            name: "reason";
            tableName: "reports";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        details: drizzle_orm_pg_core.PgColumn<{
            name: "details";
            tableName: "reports";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "reports";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "open" | "reviewing" | "actioned" | "dismissed";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["open", "reviewing", "actioned", "dismissed"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        handledBy: drizzle_orm_pg_core.PgColumn<{
            name: "handledBy";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        handledAt: drizzle_orm_pg_core.PgColumn<{
            name: "handledAt";
            tableName: "reports";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "reports";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** F-10, ORG-03: problems and suggestions organizers send to the team. */
declare const feedback: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "feedback";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        authorId: drizzle_orm_pg_core.PgColumn<{
            name: "authorId";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "problem" | "suggestion";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["problem", "suggestion"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        message: drizzle_orm_pg_core.PgColumn<{
            name: "message";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        page: drizzle_orm_pg_core.PgColumn<{
            name: "page";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "open" | "done";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["open", "done"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        handledBy: drizzle_orm_pg_core.PgColumn<{
            name: "handledBy";
            tableName: "feedback";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        handledAt: drizzle_orm_pg_core.PgColumn<{
            name: "handledAt";
            tableName: "feedback";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "feedback";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** TRS-03 block users. */
declare const blocks: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "blocks";
    schema: undefined;
    columns: {
        blockerId: drizzle_orm_pg_core.PgColumn<{
            name: "blockerId";
            tableName: "blocks";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        blockedId: drizzle_orm_pg_core.PgColumn<{
            name: "blockedId";
            tableName: "blocks";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "blocks";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/**
 * Event chat (ADR 0021). `organizer`: one private thread per participant
 * (`memberId`) with the event's organizers (COM-05). `group`: one chat per
 * private event for hosts and guests (COM-06), `memberId` null.
 */
declare const conversations: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "conversations";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "conversations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        eventId: drizzle_orm_pg_core.PgColumn<{
            name: "eventId";
            tableName: "conversations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        kind: drizzle_orm_pg_core.PgColumn<{
            name: "kind";
            tableName: "conversations";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "group" | "organizer";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["organizer", "group"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        memberId: drizzle_orm_pg_core.PgColumn<{
            name: "memberId";
            tableName: "conversations";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        lastMessageAt: drizzle_orm_pg_core.PgColumn<{
            name: "lastMessageAt";
            tableName: "conversations";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "conversations";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
declare const messages: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "messages";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "messages";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        conversationId: drizzle_orm_pg_core.PgColumn<{
            name: "conversationId";
            tableName: "messages";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        senderId: drizzle_orm_pg_core.PgColumn<{
            name: "senderId";
            tableName: "messages";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        body: drizzle_orm_pg_core.PgColumn<{
            name: "body";
            tableName: "messages";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "messages";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        deletedAt: drizzle_orm_pg_core.PgColumn<{
            name: "deletedAt";
            tableName: "messages";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
/** Where each person stopped reading, for unread counts. */
declare const conversationReads: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "conversation_reads";
    schema: undefined;
    columns: {
        conversationId: drizzle_orm_pg_core.PgColumn<{
            name: "conversationId";
            tableName: "conversation_reads";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: drizzle_orm_pg_core.PgColumn<{
            name: "userId";
            tableName: "conversation_reads";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        lastReadAt: drizzle_orm_pg_core.PgColumn<{
            name: "lastReadAt";
            tableName: "conversation_reads";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;

type schema_AnnouncedEvent = AnnouncedEvent;
type schema_GeoPoint = GeoPoint;
type schema_MediaCropData = MediaCropData;
type schema_Utm = Utm;
declare const schema_accounts: typeof accounts;
declare const schema_aiCalls: typeof aiCalls;
declare const schema_attendees: typeof attendees;
declare const schema_attendeesRelations: typeof attendeesRelations;
declare const schema_authTokens: typeof authTokens;
declare const schema_blocks: typeof blocks;
declare const schema_bookingQuestions: typeof bookingQuestions;
declare const schema_bookingStatus: typeof bookingStatus;
declare const schema_bookings: typeof bookings;
declare const schema_bookingsRelations: typeof bookingsRelations;
declare const schema_broadcasts: typeof broadcasts;
declare const schema_cancellationPolicy: typeof cancellationPolicy;
declare const schema_categories: typeof categories;
declare const schema_categoriesRelations: typeof categoriesRelations;
declare const schema_checklists: typeof checklists;
declare const schema_comments: typeof comments;
declare const schema_conversationKind: typeof conversationKind;
declare const schema_conversationReads: typeof conversationReads;
declare const schema_conversations: typeof conversations;
declare const schema_createdAt: typeof createdAt;
declare const schema_deletedAt: typeof deletedAt;
declare const schema_demandAlerts: typeof demandAlerts;
declare const schema_discountKind: typeof discountKind;
declare const schema_eventModel: typeof eventModel;
declare const schema_eventStaff: typeof eventStaff;
declare const schema_eventStatus: typeof eventStatus;
declare const schema_eventVisibility: typeof eventVisibility;
declare const schema_events: typeof events;
declare const schema_eventsRelations: typeof eventsRelations;
declare const schema_favorites: typeof favorites;
declare const schema_feedback: typeof feedback;
declare const schema_feedbackKind: typeof feedbackKind;
declare const schema_feedbackStatus: typeof feedbackStatus;
declare const schema_followNotices: typeof followNotices;
declare const schema_followTarget: typeof followTarget;
declare const schema_follows: typeof follows;
declare const schema_friendshipStatus: typeof friendshipStatus;
declare const schema_friendships: typeof friendships;
declare const schema_geographyPoint: typeof geographyPoint;
declare const schema_googleCalls: typeof googleCalls;
declare const schema_id: typeof id;
declare const schema_invitationChannel: typeof invitationChannel;
declare const schema_invitations: typeof invitations;
declare const schema_invitationsRelations: typeof invitationsRelations;
declare const schema_inviteAudience: typeof inviteAudience;
declare const schema_invoices: typeof invoices;
declare const schema_itinerarySteps: typeof itinerarySteps;
declare const schema_ledgerDirection: typeof ledgerDirection;
declare const schema_ledgerEntries: typeof ledgerEntries;
declare const schema_legalStatus: typeof legalStatus;
declare const schema_locale: typeof locale;
declare const schema_media: typeof media;
declare const schema_mediaKind: typeof mediaKind;
declare const schema_mediaProvider: typeof mediaProvider;
declare const schema_mediaPurpose: typeof mediaPurpose;
declare const schema_meetingPoints: typeof meetingPoints;
declare const schema_meetingPointsRelations: typeof meetingPointsRelations;
declare const schema_messages: typeof messages;
declare const schema_notificationChannel: typeof notificationChannel;
declare const schema_notificationLog: typeof notificationLog;
declare const schema_notificationPreferences: typeof notificationPreferences;
declare const schema_occurrences: typeof occurrences;
declare const schema_orderKind: typeof orderKind;
declare const schema_orderSource: typeof orderSource;
declare const schema_orderStatus: typeof orderStatus;
declare const schema_orders: typeof orders;
declare const schema_ordersRelations: typeof ordersRelations;
declare const schema_organizerAgreements: typeof organizerAgreements;
declare const schema_organizerContacts: typeof organizerContacts;
declare const schema_organizerPhotos: typeof organizerPhotos;
declare const schema_organizerPhotosRelations: typeof organizerPhotosRelations;
declare const schema_organizerProfiles: typeof organizerProfiles;
declare const schema_organizerProfilesRelations: typeof organizerProfilesRelations;
declare const schema_osmType: typeof osmType;
declare const schema_parseEwkbPoint: typeof parseEwkbPoint;
declare const schema_paymentMethod: typeof paymentMethod;
declare const schema_paymentProofs: typeof paymentProofs;
declare const schema_paymentProvider: typeof paymentProvider;
declare const schema_paymentStatus: typeof paymentStatus;
declare const schema_payments: typeof payments;
declare const schema_paymentsRelations: typeof paymentsRelations;
declare const schema_payoutStatus: typeof payoutStatus;
declare const schema_payouts: typeof payouts;
declare const schema_placeCategory: typeof placeCategory;
declare const schema_placeDetails: typeof placeDetails;
declare const schema_placeImports: typeof placeImports;
declare const schema_placeStatus: typeof placeStatus;
declare const schema_places: typeof places;
declare const schema_plannerQuestions: typeof plannerQuestions;
declare const schema_plannerSearches: typeof plannerSearches;
declare const schema_plannerSteps: typeof plannerSteps;
declare const schema_plans: typeof plans;
declare const schema_posts: typeof posts;
declare const schema_profileSensitive: typeof profileSensitive;
declare const schema_profileVisibility: typeof profileVisibility;
declare const schema_profiles: typeof profiles;
declare const schema_profilesRelations: typeof profilesRelations;
declare const schema_promoCodes: typeof promoCodes;
declare const schema_providerProfiles: typeof providerProfiles;
declare const schema_providerType: typeof providerType;
declare const schema_questionType: typeof questionType;
declare const schema_reactionKind: typeof reactionKind;
declare const schema_reactionTarget: typeof reactionTarget;
declare const schema_reactions: typeof reactions;
declare const schema_refundStatus: typeof refundStatus;
declare const schema_refunds: typeof refunds;
declare const schema_registrationType: typeof registrationType;
declare const schema_reportStatus: typeof reportStatus;
declare const schema_reportTarget: typeof reportTarget;
declare const schema_reports: typeof reports;
declare const schema_reviewStatus: typeof reviewStatus;
declare const schema_reviews: typeof reviews;
declare const schema_rsvpStatus: typeof rsvpStatus;
declare const schema_rsvps: typeof rsvps;
declare const schema_rsvpsRelations: typeof rsvpsRelations;
declare const schema_sessions: typeof sessions;
declare const schema_storageBucket: typeof storageBucket;
declare const schema_subscriptionPlan: typeof subscriptionPlan;
declare const schema_subscriptionStatus: typeof subscriptionStatus;
declare const schema_subscriptions: typeof subscriptions;
declare const schema_templates: typeof templates;
declare const schema_templatesRelations: typeof templatesRelations;
declare const schema_ticketKind: typeof ticketKind;
declare const schema_ticketTypes: typeof ticketTypes;
declare const schema_ticketTypesRelations: typeof ticketTypesRelations;
declare const schema_timestamps: typeof timestamps;
declare const schema_tripInvites: typeof tripInvites;
declare const schema_tripadvisorCalls: typeof tripadvisorCalls;
declare const schema_updatedAt: typeof updatedAt;
declare const schema_userRole: typeof userRole;
declare const schema_userRoles: typeof userRoles;
declare const schema_userRolesRelations: typeof userRolesRelations;
declare const schema_users: typeof users;
declare const schema_usersRelations: typeof usersRelations;
declare const schema_verificationDocument: typeof verificationDocument;
declare const schema_verifications: typeof verifications;
declare const schema_whatsappInbound: typeof whatsappInbound;
declare const schema_whatsappLinks: typeof whatsappLinks;
declare const schema_whatsappMessages: typeof whatsappMessages;
declare namespace schema {
  export { schema_accounts as accounts, schema_aiCalls as aiCalls, schema_attendees as attendees, schema_attendeesRelations as attendeesRelations, schema_authTokens as authTokens, schema_blocks as blocks, schema_bookingQuestions as bookingQuestions, schema_bookingStatus as bookingStatus, schema_bookings as bookings, schema_bookingsRelations as bookingsRelations, schema_broadcasts as broadcasts, schema_cancellationPolicy as cancellationPolicy, schema_categories as categories, schema_categoriesRelations as categoriesRelations, schema_checklists as checklists, schema_comments as comments, schema_conversationKind as conversationKind, schema_conversationReads as conversationReads, schema_conversations as conversations, schema_createdAt as createdAt, schema_deletedAt as deletedAt, schema_demandAlerts as demandAlerts, schema_discountKind as discountKind, schema_eventModel as eventModel, schema_eventStaff as eventStaff, schema_eventStatus as eventStatus, schema_eventVisibility as eventVisibility, schema_events as events, schema_eventsRelations as eventsRelations, schema_favorites as favorites, schema_feedback as feedback, schema_feedbackKind as feedbackKind, schema_feedbackStatus as feedbackStatus, schema_followNotices as followNotices, schema_followTarget as followTarget, schema_follows as follows, schema_friendshipStatus as friendshipStatus, schema_friendships as friendships, schema_geographyPoint as geographyPoint, schema_googleCalls as googleCalls, schema_id as id, schema_invitationChannel as invitationChannel, schema_invitations as invitations, schema_invitationsRelations as invitationsRelations, schema_inviteAudience as inviteAudience, schema_invoices as invoices, schema_itinerarySteps as itinerarySteps, schema_ledgerDirection as ledgerDirection, schema_ledgerEntries as ledgerEntries, schema_legalStatus as legalStatus, schema_locale as locale, schema_media as media, schema_mediaKind as mediaKind, schema_mediaProvider as mediaProvider, schema_mediaPurpose as mediaPurpose, schema_meetingPoints as meetingPoints, schema_meetingPointsRelations as meetingPointsRelations, schema_messages as messages, schema_notificationChannel as notificationChannel, schema_notificationLog as notificationLog, schema_notificationPreferences as notificationPreferences, schema_occurrences as occurrences, schema_orderKind as orderKind, schema_orderSource as orderSource, schema_orderStatus as orderStatus, schema_orders as orders, schema_ordersRelations as ordersRelations, schema_organizerAgreements as organizerAgreements, schema_organizerContacts as organizerContacts, schema_organizerPhotos as organizerPhotos, schema_organizerPhotosRelations as organizerPhotosRelations, schema_organizerProfiles as organizerProfiles, schema_organizerProfilesRelations as organizerProfilesRelations, schema_osmType as osmType, schema_parseEwkbPoint as parseEwkbPoint, schema_paymentMethod as paymentMethod, schema_paymentProofs as paymentProofs, schema_paymentProvider as paymentProvider, schema_paymentStatus as paymentStatus, schema_payments as payments, schema_paymentsRelations as paymentsRelations, schema_payoutStatus as payoutStatus, schema_payouts as payouts, schema_placeCategory as placeCategory, schema_placeDetails as placeDetails, schema_placeImports as placeImports, schema_placeStatus as placeStatus, schema_places as places, schema_plannerQuestions as plannerQuestions, schema_plannerSearches as plannerSearches, schema_plannerSteps as plannerSteps, schema_plans as plans, schema_posts as posts, schema_profileSensitive as profileSensitive, schema_profileVisibility as profileVisibility, schema_profiles as profiles, schema_profilesRelations as profilesRelations, schema_promoCodes as promoCodes, schema_providerProfiles as providerProfiles, schema_providerType as providerType, schema_questionType as questionType, schema_reactionKind as reactionKind, schema_reactionTarget as reactionTarget, schema_reactions as reactions, schema_refundStatus as refundStatus, schema_refunds as refunds, schema_registrationType as registrationType, schema_reportStatus as reportStatus, schema_reportTarget as reportTarget, schema_reports as reports, schema_reviewStatus as reviewStatus, schema_reviews as reviews, schema_rsvpStatus as rsvpStatus, schema_rsvps as rsvps, schema_rsvpsRelations as rsvpsRelations, schema_sessions as sessions, schema_storageBucket as storageBucket, schema_subscriptionPlan as subscriptionPlan, schema_subscriptionStatus as subscriptionStatus, schema_subscriptions as subscriptions, schema_templates as templates, schema_templatesRelations as templatesRelations, schema_ticketKind as ticketKind, schema_ticketTypes as ticketTypes, schema_ticketTypesRelations as ticketTypesRelations, schema_timestamps as timestamps, schema_tripInvites as tripInvites, schema_tripadvisorCalls as tripadvisorCalls, schema_updatedAt as updatedAt, schema_userRole as userRole, schema_userRoles as userRoles, schema_userRolesRelations as userRolesRelations, schema_users as users, schema_usersRelations as usersRelations, schema_verificationDocument as verificationDocument, schema_verifications as verifications, schema_whatsappInbound as whatsappInbound, schema_whatsappLinks as whatsappLinks, schema_whatsappMessages as whatsappMessages };
  export type { schema_AnnouncedEvent as AnnouncedEvent, schema_GeoPoint as GeoPoint, LocalizedText$1 as LocalizedText, schema_MediaCropData as MediaCropData, schema_Utm as Utm };
}

/**
 * HTTP driver: one round trip per query, no connection to keep.
 * Use it for simple reads and single writes.
 */
declare function createHttpDb(url: string): drizzle_orm_neon_http.NeonHttpDatabase<typeof schema> & {
    $client: _neondatabase_serverless.NeonQueryFunction<false, false>;
};
/**
 * WebSocket pool: supports interactive transactions (`db.transaction`) and
 * `SELECT … FOR UPDATE`. Use it for bookings, payments and stock (DATABASE.md).
 * Create it per request in serverless functions and close it with `pool.end()`.
 */
declare function createPoolDb(url: string): {
    db: drizzle_orm_neon_serverless.NeonDatabase<typeof schema> & {
        $client: Pool;
    };
    pool: Pool;
};
type HttpDb = ReturnType<typeof createHttpDb>;
type PoolDb = ReturnType<typeof createPoolDb>['db'];
/** A transaction opened with `PoolDb.transaction` (row locks, SELECT … FOR UPDATE). */
type Tx = Parameters<Parameters<PoolDb['transaction']>[0]>[0];

interface SmsMessage {
    to: string;
    body: string;
}
interface EmailMessage {
    to: string;
    subject: string;
    text: string;
    html?: string;
    /** Pictures shown in the page as `cid:<id>` (QR codes). */
    images?: readonly {
        id: string;
        png: Buffer;
    }[];
    /** News, not an answer to something they did: mail apps show their own "unsubscribe" button. */
    unsubscribeUrl?: string;
}
/** Sends SMS (OTP and critical reminders). Real providers arrive in Phase 6. */
interface SmsSender {
    send(message: SmsMessage): Promise<void>;
}
/** Sends transactional e-mail. */
interface EmailSender {
    send(message: EmailMessage): Promise<void>;
}

interface OAuthCredentials {
    clientId: string;
    clientSecret: string;
}
interface CreateAuthOptions {
    db: HttpDb;
    secret: string;
    baseURL: string;
    sms: SmsSender;
    email: EmailSender;
    /** Each social provider is enabled only when its credentials are set. */
    social?: {
        google?: OAuthCredentials;
        facebook?: OAuthCredentials;
        apple?: OAuthCredentials;
    };
    /** Rate limits on auth endpoints; on in production, off for local runs and E2E tests. */
    rateLimit?: boolean;
    /**
     * Verified emails that become admins when they sign in (ADR 0020), so the
     * production database gets its first admin without editing it by hand.
     */
    adminEmails?: string[];
    /**
     * Origins allowed besides the site itself: the mobile app's `doulisha://`
     * scheme, and Expo development URLs outside production.
     */
    trustedOrigins?: string[];
}
/**
 * Better Auth for Doulisha (ADR 0003, ADR 0010, ADR 0016).
 * ACC-01: sign-up by phone or email code, then a password for next time;
 * sign-in by password or by code; Google, Facebook, Apple (ADR 0019); guest sessions
 * for booking and RSVP without an account.
 */
declare function createAuth({ db, secret, baseURL, sms, email, social, rateLimit, adminEmails, trustedOrigins, }: CreateAuthOptions): better_auth.Auth<{
    appName: string;
    secret: string;
    baseURL: string;
    trustedOrigins: string[];
    database: (options: better_auth.BetterAuthOptions) => better_auth.DBAdapter<better_auth.BetterAuthOptions>;
    advanced: {
        cookiePrefix: string;
        database: {
            generateId: false;
        };
    };
    emailAndPassword: {
        enabled: true;
        disableSignUp: true;
        minPasswordLength: number;
        maxPasswordLength: number;
    };
    socialProviders: {
        apple?: OAuthCredentials | undefined;
        facebook?: {
            mapProfileToUser: (profile: better_auth.FacebookProfile) => {
                email?: undefined;
            } | {
                email: string;
            };
            clientId: string;
            clientSecret: string;
        } | undefined;
        google?: OAuthCredentials | undefined;
    };
    account: {
        accountLinking: {
            enabled: true;
            disableImplicitLinking: true;
            trustedProviders: ("apple" | "facebook" | "google")[];
            allowDifferentEmails: true;
        };
    };
    session: {
        expiresIn: number;
        updateAge: number;
        cookieCache: {
            enabled: true;
            maxAge: number;
        };
    };
    rateLimit: {
        enabled: boolean;
        window: number;
        max: number;
        customRules: {
            '/phone-number/send-otp': {
                window: number;
                max: number;
            };
            '/phone-number/verify': {
                window: number;
                max: number;
            };
            '/phone-number/request-password-reset': {
                window: number;
                max: number;
            };
            '/phone-number/reset-password': {
                window: number;
                max: number;
            };
            '/email-otp/send-verification-otp': {
                window: number;
                max: number;
            };
            '/sign-in/email-otp': {
                window: number;
                max: number;
            };
            '/email-otp/reset-password': {
                window: number;
                max: number;
            };
            '/sign-in/phone-number': {
                window: number;
                max: number;
            };
            '/sign-in/email': {
                window: number;
                max: number;
            };
            '/sign-in/anonymous': {
                window: number;
                max: number;
            };
        };
    };
    databaseHooks: {
        user: {
            create: {
                after: (user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                } & Record<string, unknown>) => Promise<void>;
            };
        };
        session: {
            create: {
                after: (session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined;
                    userAgent?: string | null | undefined;
                } & Record<string, unknown>) => Promise<void>;
            };
        };
    };
    plugins: [{
        id: "phone-number";
        version: string;
        init(): {
            options: {
                databaseHooks: {
                    user: {
                        update: {
                            before(data: Partial<{
                                id: string;
                                createdAt: Date;
                                updatedAt: Date;
                                email: string;
                                emailVerified: boolean;
                                name: string;
                                image?: string | null | undefined;
                            }> & Record<string, unknown>): Promise<{
                                data: {
                                    [x: string]: unknown;
                                    id?: string | undefined;
                                    createdAt?: Date | undefined;
                                    updatedAt?: Date | undefined;
                                    email?: string | undefined;
                                    emailVerified?: boolean | undefined;
                                    name?: string | undefined;
                                    image?: string | null | undefined;
                                };
                            } | undefined>;
                        };
                    };
                };
            };
        };
        hooks: {
            before: {
                matcher: (ctx: better_auth.HookEndpointContext) => boolean;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<never>>;
            }[];
        };
        endpoints: {
            signInPhoneNumber: better_auth.StrictEndpoint<"/sign-in/phone-number", {
                method: "POST";
                body: zod.ZodObject<{
                    phoneNumber: zod.ZodString;
                    password: zod.ZodString;
                    rememberMe: zod.ZodOptional<zod.ZodBoolean>;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        summary: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                user: {
                                                    $ref: string;
                                                };
                                                session: {
                                                    $ref: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                            400: {
                                description: string;
                            };
                        };
                    };
                };
            }, {
                token: string;
                user: better_auth_plugins.UserWithPhoneNumber;
            }>;
            sendPhoneNumberOTP: better_auth.StrictEndpoint<"/phone-number/send-otp", {
                method: "POST";
                body: zod.ZodObject<{
                    phoneNumber: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        summary: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                message: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                message: string;
            }>;
            consumePhoneNumberOTP: better_auth.StrictEndpoint<string, {
                method: "POST";
                body: zod.ZodObject<{
                    phoneNumber: zod.ZodString;
                    code: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    readonly scope: "server";
                };
            }, {
                status: boolean;
            }>;
            verifyPhoneNumber: better_auth.StrictEndpoint<"/phone-number/verify", {
                method: "POST";
                body: zod.ZodIntersection<zod.ZodObject<{
                    phoneNumber: zod.ZodString;
                    code: zod.ZodString;
                    disableSession: zod.ZodOptional<zod.ZodBoolean>;
                    updatePhoneNumber: zod.ZodOptional<zod.ZodBoolean>;
                }, zod_v4_core.$strip>, zod.ZodRecord<zod.ZodString, zod.ZodAny>>;
                metadata: {
                    openapi: {
                        summary: string;
                        description: string;
                        responses: {
                            "200": {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                status: {
                                                    type: string;
                                                    description: string;
                                                    enum: boolean[];
                                                };
                                                token: {
                                                    type: string;
                                                    nullable: boolean;
                                                    description: string;
                                                };
                                                user: {
                                                    type: string;
                                                    nullable: boolean;
                                                    properties: {
                                                        id: {
                                                            type: string;
                                                            description: string;
                                                        };
                                                        email: {
                                                            type: string;
                                                            format: string;
                                                            nullable: boolean;
                                                            description: string;
                                                        };
                                                        emailVerified: {
                                                            type: string;
                                                            nullable: boolean;
                                                            description: string;
                                                        };
                                                        name: {
                                                            type: string;
                                                            nullable: boolean;
                                                            description: string;
                                                        };
                                                        image: {
                                                            type: string;
                                                            format: string;
                                                            nullable: boolean;
                                                            description: string;
                                                        };
                                                        phoneNumber: {
                                                            type: string;
                                                            description: string;
                                                        };
                                                        phoneNumberVerified: {
                                                            type: string;
                                                            description: string;
                                                        };
                                                        createdAt: {
                                                            type: string;
                                                            format: string;
                                                            description: string;
                                                        };
                                                        updatedAt: {
                                                            type: string;
                                                            format: string;
                                                            description: string;
                                                        };
                                                    };
                                                    required: string[];
                                                    description: string;
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                            400: {
                                description: string;
                            };
                        };
                    };
                };
            }, {
                status: boolean;
                token: string;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                } & better_auth_plugins.UserWithPhoneNumber;
            } | {
                status: boolean;
                token: null;
                user: better_auth_plugins.UserWithPhoneNumber;
            }>;
            requestPasswordResetPhoneNumber: better_auth.StrictEndpoint<"/phone-number/request-password-reset", {
                method: "POST";
                body: zod.ZodObject<{
                    phoneNumber: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        description: string;
                        responses: {
                            "200": {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                status: {
                                                    type: string;
                                                    description: string;
                                                    enum: boolean[];
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                status: boolean;
            }>;
            resetPasswordPhoneNumber: better_auth.StrictEndpoint<"/phone-number/reset-password", {
                method: "POST";
                body: zod.ZodObject<{
                    otp: zod.ZodString;
                    phoneNumber: zod.ZodString;
                    newPassword: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        description: string;
                        responses: {
                            "200": {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                status: {
                                                    type: string;
                                                    description: string;
                                                    enum: boolean[];
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                status: boolean;
            }>;
        };
        schema: {
            user: {
                fields: {
                    phoneNumber: {
                        type: "string";
                        required: false;
                        unique: true;
                        sortable: true;
                        returned: true;
                    };
                    phoneNumberVerified: {
                        type: "boolean";
                        required: false;
                        returned: true;
                        input: false;
                    };
                };
            };
        };
        rateLimit: {
            pathMatcher(path: string): boolean;
            window: number;
            max: number;
        }[];
        options: better_auth_plugins.PhoneNumberOptions | undefined;
        $ERROR_CODES: {
            OTP_EXPIRED: better_auth.RawError<"OTP_EXPIRED">;
            INVALID_OTP: better_auth.RawError<"INVALID_OTP">;
            TOO_MANY_ATTEMPTS: better_auth.RawError<"TOO_MANY_ATTEMPTS">;
            INVALID_PHONE_NUMBER: better_auth.RawError<"INVALID_PHONE_NUMBER">;
            PHONE_NUMBER_EXIST: better_auth.RawError<"PHONE_NUMBER_EXIST">;
            PHONE_NUMBER_NOT_EXIST: better_auth.RawError<"PHONE_NUMBER_NOT_EXIST">;
            INVALID_PHONE_NUMBER_OR_PASSWORD: better_auth.RawError<"INVALID_PHONE_NUMBER_OR_PASSWORD">;
            UNEXPECTED_ERROR: better_auth.RawError<"UNEXPECTED_ERROR">;
            OTP_NOT_FOUND: better_auth.RawError<"OTP_NOT_FOUND">;
            PHONE_NUMBER_NOT_VERIFIED: better_auth.RawError<"PHONE_NUMBER_NOT_VERIFIED">;
            PHONE_NUMBER_CANNOT_BE_UPDATED: better_auth.RawError<"PHONE_NUMBER_CANNOT_BE_UPDATED">;
            SEND_OTP_NOT_IMPLEMENTED: better_auth.RawError<"SEND_OTP_NOT_IMPLEMENTED">;
        };
    }, {
        id: "email-otp";
        version: string;
        init(ctx: better_auth.AuthContext): {
            options: {
                emailVerification: {
                    sendVerificationEmail(data: {
                        user: better_auth.User;
                        url: string;
                        token: string;
                    }, request: Request | undefined): Promise<void>;
                };
            };
        } | undefined;
        endpoints: {
            sendVerificationOTP: better_auth.StrictEndpoint<"/email-otp/send-verification-otp", {
                method: "POST";
                use: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>[];
                body: zod.ZodObject<{
                    email: zod.ZodString;
                    type: zod.ZodEnum<{
                        "sign-in": "sign-in";
                        "change-email": "change-email";
                        "email-verification": "email-verification";
                        "forget-password": "forget-password";
                    }>;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
            createVerificationOTP: better_auth.StrictEndpoint<string, {
                method: "POST";
                body: zod.ZodObject<{
                    email: zod.ZodString;
                    type: zod.ZodEnum<{
                        "sign-in": "sign-in";
                        "change-email": "change-email";
                        "email-verification": "email-verification";
                        "forget-password": "forget-password";
                    }>;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "string";
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, string>;
            getVerificationOTP: better_auth.StrictEndpoint<string, {
                method: "GET";
                query: zod.ZodObject<{
                    email: zod.ZodString;
                    type: zod.ZodEnum<{
                        "sign-in": "sign-in";
                        "change-email": "change-email";
                        "email-verification": "email-verification";
                        "forget-password": "forget-password";
                    }>;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            "200": {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                otp: {
                                                    type: string;
                                                    nullable: boolean;
                                                    description: string;
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                otp: null;
            } | {
                otp: string;
            }>;
            checkVerificationOTP: better_auth.StrictEndpoint<"/email-otp/check-verification-otp", {
                method: "POST";
                body: zod.ZodObject<{
                    email: zod.ZodString;
                    type: zod.ZodEnum<{
                        "sign-in": "sign-in";
                        "change-email": "change-email";
                        "email-verification": "email-verification";
                        "forget-password": "forget-password";
                    }>;
                    otp: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
            verifyEmailOTP: better_auth.StrictEndpoint<"/email-otp/verify-email", {
                method: "POST";
                body: zod.ZodObject<{
                    email: zod.ZodString;
                    otp: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                status: {
                                                    type: string;
                                                    description: string;
                                                    enum: boolean[];
                                                };
                                                token: {
                                                    type: string;
                                                    nullable: boolean;
                                                    description: string;
                                                };
                                                user: {
                                                    $ref: string;
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                status: boolean;
                token: string;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                } & Record<string, any>;
            } | {
                status: boolean;
                token: null;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                } & Record<string, any>;
            }>;
            signInEmailOTP: better_auth.StrictEndpoint<"/sign-in/email-otp", {
                method: "POST";
                body: zod.ZodIntersection<zod.ZodObject<{
                    email: zod.ZodString;
                    otp: zod.ZodString;
                    name: zod.ZodOptional<zod.ZodString>;
                    image: zod.ZodOptional<zod.ZodString>;
                }, zod_v4_core.$strip>, zod.ZodRecord<zod.ZodString, zod.ZodAny>>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                token: {
                                                    type: string;
                                                    description: string;
                                                };
                                                user: {
                                                    $ref: string;
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                token: string;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                };
            }>;
            requestPasswordResetEmailOTP: better_auth.StrictEndpoint<"/email-otp/request-password-reset", {
                method: "POST";
                body: zod.ZodObject<{
                    email: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                    description: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
            forgetPasswordEmailOTP: better_auth.StrictEndpoint<"/forget-password/email-otp", {
                method: "POST";
                body: zod.ZodObject<{
                    email: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                    description: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
            resetPasswordEmailOTP: better_auth.StrictEndpoint<"/email-otp/reset-password", {
                method: "POST";
                body: zod.ZodObject<{
                    email: zod.ZodString;
                    otp: zod.ZodString;
                    password: zod.ZodString;
                }, zod_v4_core.$strip>;
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
            requestEmailChangeEmailOTP: better_auth.StrictEndpoint<"/email-otp/request-email-change", {
                method: "POST";
                body: zod.ZodObject<{
                    newEmail: zod.ZodString;
                    otp: zod.ZodOptional<zod.ZodString>;
                }, zod_v4_core.$strip>;
                use: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<{
                    session: {
                        session: Record<string, any> & {
                            id: string;
                            createdAt: Date;
                            updatedAt: Date;
                            userId: string;
                            expiresAt: Date;
                            token: string;
                            ipAddress?: string | null | undefined;
                            userAgent?: string | null | undefined;
                        };
                        user: Record<string, any> & {
                            id: string;
                            createdAt: Date;
                            updatedAt: Date;
                            email: string;
                            emailVerified: boolean;
                            name: string;
                            image?: string | null | undefined;
                        };
                    };
                }>>[];
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
            changeEmailEmailOTP: better_auth.StrictEndpoint<"/email-otp/change-email", {
                method: "POST";
                body: zod.ZodObject<{
                    newEmail: zod.ZodString;
                    otp: zod.ZodString;
                }, zod_v4_core.$strip>;
                use: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<{
                    session: {
                        session: Record<string, any> & {
                            id: string;
                            createdAt: Date;
                            updatedAt: Date;
                            userId: string;
                            expiresAt: Date;
                            token: string;
                            ipAddress?: string | null | undefined;
                            userAgent?: string | null | undefined;
                        };
                        user: Record<string, any> & {
                            id: string;
                            createdAt: Date;
                            updatedAt: Date;
                            email: string;
                            emailVerified: boolean;
                            name: string;
                            image?: string | null | undefined;
                        };
                    };
                }>>[];
                metadata: {
                    openapi: {
                        operationId: string;
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
        };
        hooks: {
            after: {
                matcher(context: better_auth.HookEndpointContext): boolean;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>;
            }[];
        };
        rateLimit: ({
            pathMatcher(path: string): path is "/email-otp/send-verification-otp";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/email-otp/check-verification-otp";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/email-otp/verify-email";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/sign-in/email-otp";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/email-otp/request-password-reset";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/email-otp/reset-password";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/forget-password/email-otp";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/email-otp/request-email-change";
            window: number;
            max: number;
        } | {
            pathMatcher(path: string): path is "/email-otp/change-email";
            window: number;
            max: number;
        })[];
        options: better_auth_plugins.EmailOTPOptions;
        $ERROR_CODES: {
            OTP_EXPIRED: better_auth.RawError<"OTP_EXPIRED">;
            INVALID_OTP: better_auth.RawError<"INVALID_OTP">;
            TOO_MANY_ATTEMPTS: better_auth.RawError<"TOO_MANY_ATTEMPTS">;
        };
    }, {
        id: "anonymous";
        version: string;
        endpoints: {
            signInAnonymous: better_auth.StrictEndpoint<"/sign-in/anonymous", {
                method: "POST";
                metadata: {
                    openapi: {
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                user: {
                                                    $ref: string;
                                                };
                                                session: {
                                                    $ref: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                token: string;
                user: Record<string, any> & {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                };
            }>;
            deleteAnonymousUser: better_auth.StrictEndpoint<"/delete-anonymous-user", {
                method: "POST";
                use: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<{
                    session: {
                        session: Record<string, any> & {
                            id: string;
                            createdAt: Date;
                            updatedAt: Date;
                            userId: string;
                            expiresAt: Date;
                            token: string;
                            ipAddress?: string | null | undefined;
                            userAgent?: string | null | undefined;
                        };
                        user: Record<string, any> & {
                            id: string;
                            createdAt: Date;
                            updatedAt: Date;
                            email: string;
                            emailVerified: boolean;
                            name: string;
                            image?: string | null | undefined;
                        };
                    };
                }>>[];
                metadata: {
                    openapi: {
                        description: string;
                        responses: {
                            200: {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                success: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                            "400": {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                message: {
                                                    type: string;
                                                };
                                            };
                                        };
                                        required: string[];
                                    };
                                };
                            };
                            "500": {
                                description: string;
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object";
                                            properties: {
                                                message: {
                                                    type: string;
                                                };
                                            };
                                            required: string[];
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            }, {
                success: boolean;
            }>;
        };
        hooks: {
            before: {
                matcher(ctx: better_auth.HookEndpointContext): boolean;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>;
            }[];
            after: {
                matcher(ctx: better_auth.HookEndpointContext): boolean;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>;
            }[];
        };
        options: better_auth_plugins.AnonymousOptions | undefined;
        schema: {
            user: {
                fields: {
                    isAnonymous: {
                        type: "boolean";
                        required: false;
                        input: false;
                        defaultValue: false;
                    };
                };
            };
        };
        $ERROR_CODES: {
            FAILED_TO_CREATE_USER: better_auth.RawError<"FAILED_TO_CREATE_USER">;
            INVALID_EMAIL_FORMAT: better_auth.RawError<"INVALID_EMAIL_FORMAT">;
            COULD_NOT_CREATE_SESSION: better_auth.RawError<"COULD_NOT_CREATE_SESSION">;
            ANONYMOUS_USERS_CANNOT_SIGN_IN_AGAIN_ANONYMOUSLY: better_auth.RawError<"ANONYMOUS_USERS_CANNOT_SIGN_IN_AGAIN_ANONYMOUSLY">;
            FAILED_TO_DELETE_ANONYMOUS_USER: better_auth.RawError<"FAILED_TO_DELETE_ANONYMOUS_USER">;
            FAILED_TO_DELETE_ANONYMOUS_USER_SESSIONS: better_auth.RawError<"FAILED_TO_DELETE_ANONYMOUS_USER_SESSIONS">;
            USER_IS_NOT_ANONYMOUS: better_auth.RawError<"USER_IS_NOT_ANONYMOUS">;
            DELETE_ANONYMOUS_USER_DISABLED: better_auth.RawError<"DELETE_ANONYMOUS_USER_DISABLED">;
        };
    }, {
        id: "expo";
        version: string;
        init: (ctx: better_auth.AuthContext) => {
            options: {
                trustedOrigins: string[];
            };
        };
        onRequest(request: Request, ctx: better_auth.AuthContext): Promise<{
            request: Request;
        } | undefined>;
        hooks: {
            after: {
                matcher(context: better_auth.HookEndpointContext): boolean;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>;
            }[];
        };
        endpoints: {
            expoAuthorizationProxy: better_auth.StrictEndpoint<"/expo-authorization-proxy", {
                method: "GET";
                query: zod.ZodObject<{
                    authorizationURL: zod.ZodString;
                    oauthState: zod.ZodOptional<zod.ZodString>;
                }, zod_v4_core.$strip>;
                metadata: {
                    readonly scope: "server";
                };
            }, {
                status: ("OK" | "CREATED" | "ACCEPTED" | "NO_CONTENT" | "MULTIPLE_CHOICES" | "MOVED_PERMANENTLY" | "FOUND" | "SEE_OTHER" | "NOT_MODIFIED" | "TEMPORARY_REDIRECT" | "BAD_REQUEST" | "UNAUTHORIZED" | "PAYMENT_REQUIRED" | "FORBIDDEN" | "NOT_FOUND" | "METHOD_NOT_ALLOWED" | "NOT_ACCEPTABLE" | "PROXY_AUTHENTICATION_REQUIRED" | "REQUEST_TIMEOUT" | "CONFLICT" | "GONE" | "LENGTH_REQUIRED" | "PRECONDITION_FAILED" | "PAYLOAD_TOO_LARGE" | "URI_TOO_LONG" | "UNSUPPORTED_MEDIA_TYPE" | "RANGE_NOT_SATISFIABLE" | "EXPECTATION_FAILED" | "I'M_A_TEAPOT" | "MISDIRECTED_REQUEST" | "UNPROCESSABLE_ENTITY" | "LOCKED" | "FAILED_DEPENDENCY" | "TOO_EARLY" | "UPGRADE_REQUIRED" | "PRECONDITION_REQUIRED" | "TOO_MANY_REQUESTS" | "REQUEST_HEADER_FIELDS_TOO_LARGE" | "UNAVAILABLE_FOR_LEGAL_REASONS" | "INTERNAL_SERVER_ERROR" | "NOT_IMPLEMENTED" | "BAD_GATEWAY" | "SERVICE_UNAVAILABLE" | "GATEWAY_TIMEOUT" | "HTTP_VERSION_NOT_SUPPORTED" | "VARIANT_ALSO_NEGOTIATES" | "INSUFFICIENT_STORAGE" | "LOOP_DETECTED" | "NOT_EXTENDED" | "NETWORK_AUTHENTICATION_REQUIRED") | better_auth.Status;
                body: ({
                    message?: string;
                    code?: string;
                    cause?: unknown;
                } & Record<string, any>) | undefined;
                headers: HeadersInit;
                statusCode: number;
                name: string;
                message: string;
                stack?: string;
                cause?: unknown;
            }>;
        };
        options: _better_auth_expo.ExpoOptions | undefined;
    }, {
        id: "next-cookies";
        version: string;
        hooks: {
            before: {
                matcher(ctx: better_auth.HookEndpointContext): boolean;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>;
            }[];
            after: {
                matcher(ctx: better_auth.HookEndpointContext): true;
                handler: better_auth.Middleware<better_auth.MiddlewareOptions, (inputContext: better_auth.MiddlewareInputContext<better_auth.MiddlewareOptions>) => Promise<void>>;
            }[];
        };
    }];
}>;
type Auth = ReturnType<typeof createAuth>;
type AuthSession = Auth['$Infer']['Session'];

type UserRole = (typeof userRole.enumValues)[number];

/** One question to a model. The answer must follow `schema`. */
interface AiRequest {
    system: string;
    input: string;
    /** JSON Schema: every field required, no other field, no length or range (providers refuse them). */
    schema: Record<string, unknown>;
    /** Upper limit of the answer, the model's own reasoning included. */
    maxTokens: number;
    signal: AbortSignal;
}
interface AiReply {
    /** The answer as written; null when the model declined or was cut short. */
    text: string | null;
    inputTokens: number;
    outputTokens: number;
}
/** A provider's model. Throws `AiError` when the provider refuses the request. */
interface AiModel {
    /** Name given by AI_MODEL, for the log and the price. */
    name: string;
    ask(request: AiRequest): Promise<AiReply>;
}

interface AiOptions {
    model: AiModel;
    /** Limit per task and per day. */
    dailyBudgetUsd: number;
}

/** Providers from BUILD_PROMPT section 3. Konnect and Flouci arrive in Phase 6. */
type PaymentProviderId = 'mock' | 'manual' | 'konnect' | 'flouci';
/** PAY-02 methods. Online: card, e-Dinar. Offline: D17, cash, bank transfer (with proof). */
type PaymentMethod = 'card' | 'e_dinar' | 'd17' | 'cash' | 'bank_transfer';
interface CreatePaymentInput {
    /** Our payment row id; the provider echoes it back in webhooks. */
    paymentId: string;
    orderReference: string;
    amountMillimes: number;
    method: PaymentMethod;
    /** Where the buyer returns after paying online. */
    returnUrl: string;
    locale: 'ar' | 'fr' | 'en';
}
type CreatePaymentResult = 
/** Online: send the buyer to the gateway. */
{
    kind: 'redirect';
    url: string;
    providerRef: string;
}
/** Offline: the organizer confirms later (cash, transfer, D17 with proof). */
 | {
    kind: 'pending_manual';
};
/** A verified event from a provider webhook. */
interface PaymentEvent {
    paymentId: string;
    providerRef: string;
    status: 'succeeded' | 'failed';
    amountMillimes: number;
    /** Unique per event, so a replayed webhook is processed once. */
    eventId: string;
}
interface RefundInput {
    paymentId: string;
    providerRef: string | null;
    amountMillimes: number;
}
interface PaymentProvider {
    readonly id: PaymentProviderId;
    /** Methods this provider handles. */
    readonly methods: readonly PaymentMethod[];
    createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
    /**
     * Verifies a webhook's signature and parses it. Throws on an invalid
     * signature; never trust a webhook body before this returns.
     */
    parseWebhook(body: string, headers: Headers): Promise<PaymentEvent>;
    /** Sends money back. Manual refunds are done by the organizer outside Doulisha. */
    refund(input: RefundInput): Promise<{
        providerRef: string | null;
    }>;
}

/**
 * Delivery URLs for stored images (module MED, spec 2.4 and 2.5, ADR 0026).
 * The database keeps the public id and metadata, never a URL: every URL is
 * built here, at render time, for the slot the image is shown in.
 *
 * Browser-safe (no Node APIs): server and client components both use it.
 */
/** Crop rectangle in pixels of the original (spec 2.3, rule Q2). */
interface MediaCrop {
    x: number;
    y: number;
    w: number;
    h: number;
}
/** What the database knows about a stored image. */
interface MediaRef {
    provider: 'cloudinary' | 'local';
    /** Cloudinary public id, or the local file's key; no extension. */
    key: string;
    version: number | null;
    /** Format of the original, e.g. "jpg", "heic". */
    format: string;
    width: number;
    height: number;
    crop: MediaCrop | null;
}

interface UploadTicket {
    method: 'PUT';
    /** Where the browser sends the file. */
    url: string;
    headers: Record<string, string>;
    key: string;
}
interface StorageProvider {
    readonly id: 'local' | 'r2';
    createUpload(input: {
        key: string;
        bucket: 'public' | 'private';
        contentType: string;
        maxBytes: number;
    }): Promise<UploadTicket>;
    /** URL of a public object. Private objects are only served through permission checks. */
    publicUrl(key: string): string;
}

/**
 * Where module MED stores originals (ADR 0026): Cloudinary, or local disk for
 * runs without Cloudinary keys. Both answer an upload the same way, so the
 * services and the upload form do not care which one is in use.
 */
/** What the upload endpoint answers: Cloudinary's fields, mimicked by the local route. */
interface MediaUploadAnswer {
    public_id: string;
    version: number;
    width?: number | undefined;
    height?: number | undefined;
    format: string;
    bytes: number;
    signature: string;
}
/** How the browser sends the original file. */
interface MediaUploadForm {
    provider: 'cloudinary' | 'local';
    /** Cloudinary: multipart POST of `fields` and `file`. Local: PUT of the raw file. */
    method: 'POST' | 'PUT';
    url: string;
    fields: Record<string, string>;
    publicId: string;
}
interface MediaStorage {
    readonly provider: 'cloudinary' | 'local';
    /** Folder of this environment; every public id starts with it. */
    readonly folder: string;
    signUpload(input: {
        publicId: string;
        private: boolean;
        allowedFormats: readonly string[];
        contentType: string;
        maxBytes: number;
        now?: Date;
    }): MediaUploadForm;
    /** True when the answer was signed by the provider for this public id and version. */
    verifyAnswer(answer: MediaUploadAnswer): boolean;
    /**
     * A short-lived signed link to the original (private proofs, test T2).
     * Null for local files, which the app reads from disk.
     */
    originalUrl(input: {
        publicId: string;
        format: string;
        private: boolean;
        now?: Date;
    }): string | null;
}

/**
 * The Google Maps web services, called from our server with its own key:
 * Places API (New) and Geocoding API. Their terms, which every use follows:
 * only place ids are stored; names, photos, ratings and reviews are read again
 * each time; what comes from here is never drawn on another map.
 */
interface GoogleMaps {
    search: (input: GoogleSearch) => Promise<GooglePlace[]>;
    /** Null when Google no longer knows it. */
    details: (id: string, locale: Locale) => Promise<GooglePlace | null>;
    reviews: (id: string, locale: Locale) => Promise<GoogleReviews | null>;
    suggest: (text: string, locale: Locale) => Promise<GoogleSuggestion[]>;
    /** The postal address of one of its places. */
    addressOf: (id: string, locale: Locale) => Promise<GoogleAddress | null>;
    /** The town at a position. */
    townAt: (point: Point$1, locale: Locale) => Promise<string | null>;
    /** A short-lived address of the picture itself, without our key. */
    photo: (name: string, width: number) => Promise<string | null>;
    /** Where our pages load a photo from: an address of ours. */
    photoUrl: (name: string) => string;
    /** Dollars a day before our own catalog takes over. */
    dailyBudgetUsd: number;
}
interface Point$1 {
    lat: number;
    lng: number;
}
interface GoogleSearch {
    /** Categories of Table A; empty to search by text only. */
    types: readonly string[];
    query: string;
    /** Null for the whole country. */
    center: Point$1 | null;
    radiusKm: number;
    locale: Locale;
    limit: number;
}
interface GooglePhoto {
    name: string;
    authors: {
        name: string;
        url: string | null;
    }[];
}
interface GooglePlace {
    id: string;
    name: string;
    /** "Tunisian restaurant", in the reader's language. */
    kind: string | null;
    types: string[];
    address: string | null;
    point: Point$1;
    rating: number | null;
    ratings: number;
    phone: string | null;
    website: string | null;
    mapsUrl: string | null;
    photo: GooglePhoto | null;
}
interface GoogleReviews {
    mapsUrl: string | null;
    reviews: {
        author: string;
        authorUrl: string | null;
        authorPhoto: string | null;
        rating: number;
        text: string;
        when: string;
    }[];
}
interface GoogleSuggestion {
    id: string;
    name: string;
    detail: string;
}
interface GoogleAddress {
    address: string;
    city: string | null;
    point: Point$1;
}

/** WAP-03: what an organizer can ask. All of them only read. */
declare const QUESTION_TOOLS: readonly ["summary", "unpaid", "pickup"];
type QuestionTool = (typeof QUESTION_TOOLS)[number];
/** WAP-06: the questions with a written answer and a page to open. */
declare const HELP_TOPICS: readonly ["create", "payments", "checkin", "share", "change", "cancel", "message", "export", "waitlist"];
type HelpTopic = (typeof HELP_TOPICS)[number];

interface Actor {
    userId: string;
    roles: readonly UserRole[];
    isAnonymous: boolean;
}

interface WhatsAppEvent {
    id: string;
    title: string;
    startsAt: Date;
}
/** What to say, without the words: the web app writes it in the reader's language. */
type WhatsAppAnswer = 
/** W1: this number is not linked to an account. */
{
    kind: 'unknown_number';
} | {
    kind: 'menu';
}
/** W6: not about their Doulisha trips. */
 | {
    kind: 'other';
} | {
    kind: 'too_many';
} | {
    kind: 'no_trip';
} | {
    kind: 'help';
    topic: HelpTopic | null;
}
/** `missed`: nothing on the day that was asked. `more`: trips that did not fit. */
 | {
    kind: 'choose';
    tool: QuestionTool;
    events: WhatsAppEvent[];
    missed: boolean;
    more: number;
} | {
    kind: 'summary';
    event: WhatsAppEvent;
    capacity: number | null;
    placesTaken: number;
    confirmed: number;
    /** Reservations that still wait for their payment. */
    held: number;
    waitlisted: number;
    dueMillimes: number;
} | {
    kind: 'unpaid';
    event: WhatsAppEvent;
    orders: {
        name: string;
        people: number;
        dueMillimes: number;
        receipt: boolean;
    }[];
    dueMillimes: number;
} | {
    kind: 'pickup';
    event: WhatsAppEvent;
    points: {
        name: string | null;
        people: string[];
    }[];
};

interface Point {
    lat: number;
    lng: number;
}
/** A line of facts under a card; the site translates it. */
type Reason = {
    code: 'distance';
    km: number;
} | {
    code: 'free';
} | {
    code: 'withinBudget';
} | {
    code: 'level';
    level: Level;
} | {
    code: 'placesLeft';
    count: number;
} | {
    code: 'verified';
} | {
    code: 'rated';
    average: number;
    count: number;
} | {
    code: 'famous';
} | {
    code: 'family';
} | {
    code: 'indoor';
} | {
    code: 'scenic';
};
/** What had to be relaxed to find something, said on the page. */
type Widened = 'distance' | 'dates' | 'activity';

/**
 * Travel Advisor (RapidAPI): data of Tripadvisor sold by a third party, called
 * from our server with its own key (ADR 0034). Every request counts against a
 * small monthly quota. Only place ids are stored; reviews are never read,
 * because they hold travellers' names; nothing from here is drawn on Google's
 * map.
 */
interface TravelAdvisor {
    /** One request, up to 30 places. Their positions are not in it. */
    list: (list: TripadvisorList, area: TripadvisorArea) => Promise<TripadvisorPlace[]>;
    /** One request: the places closest to one of theirs, itself included, with their positions. */
    nearby: (id: string, locale: Locale) => Promise<TripadvisorPlace[]>;
    /** One request: address, contacts and exact link; a position for restaurants only. */
    details: (id: string, locale: Locale) => Promise<TripadvisorPlace | null>;
    /** What its last answer said of the quota. */
    quota: () => {
        remaining: number;
        resetsAt: Date;
    } | null;
    /** Requests a month before our own catalog takes over. */
    monthlyLimit: number;
}
interface TripadvisorArea {
    center: Point;
    /** Half the side of a square: the service takes no circle. */
    radiusKm: number;
    locale: Locale;
}
interface TripadvisorPlace {
    /** `restaurant-123`: its number and what it takes to read it again. */
    id: string;
    name: string;
    /** "Musées d'art", in the reader's language. */
    kind: string | null;
    /** Null when they do not know it: never guessed. */
    point: Point | null;
    address: string | null;
    rating: number | null;
    ratings: number;
    phone: string | null;
    website: string | null;
    photo: string | null;
    /** Its page on Tripadvisor. */
    url: string;
}

/**
 * Infrastructure the services need, injected by the app so the API package
 * never reads environment variables (and tests can pass fakes).
 */
interface ServiceDeps {
    /** Runs `fn` in a database transaction (WebSocket Pool). */
    transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
    payments: Partial<Record<PaymentProviderId, PaymentProvider>>;
    /** Event wall photos (local keys, before MED). */
    storage: StorageProvider;
    /** Module MED: Cloudinary, or local disk without keys (ADR 0026). */
    media: MediaStorage;
    /** Absolute base URL of the web app, e.g. https://doulisha.tn. */
    appUrl: string;
    /**
     * Sends a message to a buyer (SMS, or email when there is no phone). The app
     * renders the text in the buyer's language. Optional: tests and scripts skip it.
     */
    notify?: (notice: BuyerNotice) => Promise<void>;
    /** SOC-01: e-mails a member the new trips of those they follow. Absent while e-mail is not set up. */
    sendNews?: (news: FollowNews) => Promise<void>;
    /** PRT-06: invites a past participant by e-mail. Absent while e-mail is not set up. */
    sendInvite?: (invite: TripInvite) => Promise<void>;
    /** WAP-02: WhatsApp messages to organizers. Absent while WHATSAPP_ENABLED is off. */
    whatsapp?: {
        sendCode: (message: {
            to: string;
            locale: Locale;
            code: string;
        }) => Promise<void>;
        /** WAP-01: answers someone who just wrote. */
        sendAnswer: (message: {
            to: string;
            locale: Locale;
            answer: WhatsAppAnswer;
        }) => Promise<void>;
        sendAlert: (alert: OrganizerAlert & {
            to: string;
            locale: Locale;
            eventId: string;
            eventTitle: string;
        }) => Promise<void>;
    } | undefined;
    /** AI-01: absent without a key; every feature then does without it (D3). */
    ai?: AiOptions | undefined;
    /** Places, addresses and towns from Google Maps. Absent without a key: our catalog answers. */
    google?: GoogleMaps | undefined;
    /** Places of Tripadvisor, when Google does not answer (ADR 0034). Absent while it is off. */
    tripadvisor?: TravelAdvisor | undefined;
    /** Channels that really reach people. Absent: both. */
    channels?: {
        sms: boolean;
        email: boolean;
    };
    /** Runs long work (telling every participant) after the answer. Absent: it runs at once. */
    background?: ((work: () => Promise<void>) => void) | undefined;
    /** Records a funnel step (F-04). Returns at once; absent when statistics are off. */
    track?: ((event: TrackedEvent) => void) | undefined;
}
interface FollowNews {
    /** For the link that stops these e-mails. */
    userId: string;
    to: string;
    locale: Locale;
    trips: {
        slug: string;
        title: string;
        startsAt: Date;
        city: string | null;
        organizer: string;
    }[];
    /** New trips that did not fit. */
    more: number;
}
interface TripInvite {
    /** With the organizer, for the link that stops these e-mails. */
    userId: string;
    organizer: {
        id: string;
        name: string;
    };
    to: string;
    locale: Locale;
    trip: {
        slug: string;
        title: string;
        startsAt: Date;
        city: string | null;
    };
    note: string | null;
}
/** What just happened to an event, for the people who run it (WAP-02). */
type OrganizerAlert = {
    kind: 'new_booking';
    buyer: string;
    places: number;
    status: 'confirmed' | 'awaiting_payment' | 'waitlisted';
    /** "18/25", or "18" without a limit. */
    fill: string;
} | {
    kind: 'receipt';
    buyer: string;
    amountMillimes: number;
} | {
    kind: 'event_full';
    places: number;
} | {
    kind: 'cancellation';
    buyer: string;
    places: number;
    fill: string;
} | {
    kind: 'evening';
    startsAt: Date;
    confirmed: number;
    waiting: number;
};
/** A funnel step. Never a name, phone, e-mail, address or free text. */
interface TrackedEvent {
    name: 'event_created' | 'event_published' | 'link_opened' | 'booking_started' | 'booking_confirmed' | 'proof_validated' | 'ticket_scanned'
    /** REC-07 */
     | `planner_${PlannerStepName}`
    /** Only joins `visit` with the account. */
     | null;
    /** The account, or the random id of a browser tab for visitors. */
    by: {
        userId: string;
    } | {
        visit: string;
    };
    /** Absent for the Planner's steps. */
    eventId?: string;
    /** An intent, a question or a refinement of the Planner. */
    detail?: string;
    /** `utm_source` of the shared link. */
    source?: string;
    /** The tab in which this account just booked. */
    visit?: string;
}
/** What happened to a booking, for the message sent to its buyer (ADR 0018). */
interface BuyerNotice {
    kind: 'booking_confirmed' | 'booking_reserved' | 'booking_waitlisted' | 'waitlist_offer' | 'payment_confirmed' | 'receipt_rejected' | 'reservation_cancelled' | 'reminder' | 'event_changed' | 'event_cancelled' | 'broadcast';
    locale: Locale;
    reference: string;
    /** The buyer, or the person the organizer added. */
    name: string;
    /** False for people the organizer added: the ticket page would not open for them. */
    hasPage: boolean;
    eventTitle: string;
    startsAt: Date;
    /** Venue, address and city; only the city while the address is hidden from this buyer. */
    place: string;
    /** Confirmed places, for the QR codes in the e-mail. */
    tickets: {
        fullName: string;
        ticketCode: string;
    }[];
    /** When an unpaid reservation, or an offered place, lapses. */
    deadline?: Date | null;
    to: {
        phone: string | null;
        email: string | null;
    };
    amountMillimes?: number;
    /** For rejected receipts: wrong_amount, unreadable, not_received or other. */
    reason?: string | null;
    note?: string | null;
}

/**
 * Named explicitly so the router declarations refer to it instead of
 * repeating the whole Better Auth and Drizzle types (ADR 0024).
 */
interface Context {
    db: HttpDb;
    auth: Auth;
    session: AuthSession | null;
    actor: Actor | null;
    locale: Locale;
    deps: ServiceDeps;
    headers: Headers;
}

/** What an event needs before it can be published; each key maps to a message. */
type PublishProblem = 'title' | 'startsAt' | 'endsAt' | 'city' | 'tickets' | 'paidTickets' | 'organizer' | 'capacity' | 'activity' | `details.${string}`;

/** Social providers a member can connect to their account (ACC-01, ADR 0019). */
declare const SOCIAL_PROVIDERS: readonly ["google", "facebook", "apple"];
type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];
/** Every way a member can get into their account. */
interface SignInMethods {
    /** Verified phone number: sign-in by SMS code. */
    phone: string | null;
    /** Real email address (not a placeholder): sign-in by email code. */
    email: string | null;
    hasPassword: boolean;
    providers: {
        providerId: SocialProvider;
        linkedAt: Date;
    }[];
}

/** Someone we could not write to: the organizer calls them, or writes on WhatsApp. */
interface Unreached {
    name: string;
    phone: string | null;
}

interface PastPerson {
    id: string;
    name: string;
    trips: number;
    /** Trips they had a place on and did not come to. */
    missed: number;
    last: {
        id: string;
        title: string;
        startsAt: Date;
    };
    /** They agreed to hear about the next trips. */
    agreed: boolean;
}

type PaymentChoice = 'online' | 'd17' | 'bank_transfer' | 'cash';
interface BookingResult {
    reference: string;
    status: 'confirmed' | 'awaiting_payment' | 'waitlisted';
    /** Online payment: where to send the buyer. */
    redirectUrl?: string;
}

/** PRT-01 payment status of a person, from their order. */
type AttendeePayment = 'paid' | 'deposit' | 'pending' | 'refunded' | 'cancelled' | 'waitlisted';
type CheckInResult = {
    status: 'checked_in';
    fullName: string;
    ticketName: string | null;
    payment: AttendeePayment;
} | {
    status: 'payment_due';
    fullName: string;
    ticketName: string | null;
    dueMillimes: number;
} | {
    status: 'already';
    fullName: string;
    checkedInAt: Date;
} | {
    status: 'invalid';
};

declare const r: drizzle_orm_pg_core.PgTableWithColumns<{
    name: "reports";
    schema: undefined;
    columns: {
        id: drizzle_orm_pg_core.PgColumn<{
            name: "id";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reporterId: drizzle_orm_pg_core.PgColumn<{
            name: "reporterId";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetType: drizzle_orm_pg_core.PgColumn<{
            name: "targetType";
            tableName: "reports";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "provider" | "message" | "organizer" | "user" | "post" | "comment" | "place" | "event" | "review";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["event", "post", "comment", "user", "organizer", "provider", "message", "place", "review"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        targetId: drizzle_orm_pg_core.PgColumn<{
            name: "targetId";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        reason: drizzle_orm_pg_core.PgColumn<{
            name: "reason";
            tableName: "reports";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        details: drizzle_orm_pg_core.PgColumn<{
            name: "details";
            tableName: "reports";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        status: drizzle_orm_pg_core.PgColumn<{
            name: "status";
            tableName: "reports";
            dataType: "string";
            columnType: "PgEnumColumn";
            data: "open" | "reviewing" | "actioned" | "dismissed";
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["open", "reviewing", "actioned", "dismissed"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        handledBy: drizzle_orm_pg_core.PgColumn<{
            name: "handledBy";
            tableName: "reports";
            dataType: "string";
            columnType: "PgUUID";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        handledAt: drizzle_orm_pg_core.PgColumn<{
            name: "handledAt";
            tableName: "reports";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: drizzle_orm_pg_core.PgColumn<{
            name: "createdAt";
            tableName: "reports";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
interface ReportedItem {
    targetType: (typeof r.$inferSelect)['targetType'];
    targetId: string;
    reports: {
        reason: string;
        details: string | null;
        reporter: string;
        createdAt: Date;
    }[];
    /** What was reported; null when it no longer exists. */
    target: {
        text: string;
        author: string | null;
        /** Path on the site, without the language. */
        href: string | null;
        removed: boolean;
    } | null;
    removable: boolean;
}

/** A place to look at before choosing, from Google Maps, Tripadvisor or our own catalog. */
interface DiscoveredPlace {
    /** What the answers keep: `google:…`, `tripadvisor:…` or `place:…`. */
    ref: string;
    /** Null when OpenStreetMap has no name: show its kind. */
    name: string | null;
    /** A kind of our catalog, translated by the site; null for the others. */
    kind: string | null;
    /** What Google or Tripadvisor calls it, already in the reader's language. */
    kindText: string | null;
    address: string | null;
    /** Null when Tripadvisor does not know it: said on screen, never guessed. */
    point: Point | null;
    km: number | null;
    /** Reviews of Google Maps or Tripadvisor; null when unknown. */
    rating: number | null;
    ratings: number;
    phone: string | null;
    website: string | null;
    mapsUrl: string | null;
    /** Its page on Tripadvisor, due wherever it shows. */
    tripadvisorUrl: string | null;
    photo: {
        from: 'google';
        url: string;
        authors: {
            name: string;
            url: string | null;
        }[];
    } | {
        from: 'tripadvisor';
        url: string;
    } | {
        from: 'team';
        media: MediaRef;
        credit: string | null;
    } | null;
    /** There are things to see around it: we can propose a plan that starts there. */
    readyPlan: boolean;
}
interface Discovery {
    /** Decides the map and the credits: Google's places may only be drawn on theirs. */
    source: 'google' | 'tripadvisor' | 'catalog';
    center: Point | null;
    places: DiscoveredPlace[];
    /** Nothing of this kind close by: these are the closest. */
    widened: boolean;
}
interface PlaceSuggestion {
    /** One of the two is set. */
    id: string | null;
    googleId: string | null;
    name: string;
    kind: string | null;
    detail: string;
}

/** Data an event card needs (DSC-03 cards, template "Trending events"). */
interface EventCardDto {
    id: string;
    slug: string;
    title: string;
    /** Covers uploaded before MED and demo covers in public/images. */
    coverUrl: string | null;
    /** The MED cover (ADR 0026); shown instead of `coverUrl` when set. */
    coverMedia: MediaRef | null;
    startsAt: Date;
    city: string | null;
    venueName: string | null;
    category: {
        slug: string;
        name: string;
        icon: string;
        accent: string;
    };
    templateName: string;
    registrationType: (typeof registrationType.enumValues)[number];
    priceFromMillimes: number | null;
    capacity: number | null;
    placesTaken: number;
    placesLeft: number | null;
    organizer: {
        name: string;
        slug: string;
        verified: boolean;
    } | null;
    featured: boolean;
}

interface PlannerPlace {
    id: string;
    /** Null when OpenStreetMap has no name: show its kind. */
    name: string | null;
    kind: string;
    governorate: string;
    point: {
        lat: number;
        lng: number;
    };
}

/** `km` is the distance from the previous stop. */
type PlanStop = PlannerPlace & {
    km: number | null;
};
interface PlannerResults {
    /** The town or position distances are measured from. */
    center: Point | null;
    trips: {
        event: EventCardDto;
        /** The town alone when the organizer hides the address. */
        point: Point | null;
        reasons: Reason[];
    }[];
    tripsWidened: Widened | null;
    places: (PlannerPlace & {
        reasons: Reason[];
    })[];
    placesWidened: Widened | null;
    /** The place chosen on the map, when Google Maps or Tripadvisor knows it and not our catalog. */
    chosen: Omit<DiscoveredPlace, 'readyPlan'> | null;
    /** One combination to start from: the first choice, then things close to it. */
    plan: {
        trip: {
            id: string;
            title: string;
            slug: string;
        } | null;
        stops: PlanStop[];
    } | null;
}
interface Anchor {
    kind: AnchorKind;
    id: string;
    /** Null for a place without a name: show its kind. */
    name: string | null;
    placeKind: string | null;
    /** Null for some places of Tripadvisor. */
    point: Point | null;
    /** For a place of Google Maps or Tripadvisor, all that its card shows. */
    place?: Omit<DiscoveredPlace, 'readyPlan'>;
}

interface NoSupply {
    intent: PlannerIntent;
    activity: string | null;
    /** A town, `here`, or null for anywhere. */
    area: string | null;
    /** Searches that found no trip. */
    searches: number;
    /** Members who said they would like one. */
    wishes: number;
}

interface MonthKpis {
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

/**
 * Tables the admin data explorer may show. Secrets (sessions, accounts,
 * auth tokens) and sensitive data (emergency and medical info) are never listed.
 */
declare const explorableTables: {
    users: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "users";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "users";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "users";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "users";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "users";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            email: drizzle_orm_pg_core.PgColumn<{
                name: "email";
                tableName: "users";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            emailVerified: drizzle_orm_pg_core.PgColumn<{
                name: "emailVerified";
                tableName: "users";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            image: drizzle_orm_pg_core.PgColumn<{
                name: "image";
                tableName: "users";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            phoneNumber: drizzle_orm_pg_core.PgColumn<{
                name: "phoneNumber";
                tableName: "users";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            phoneNumberVerified: drizzle_orm_pg_core.PgColumn<{
                name: "phoneNumberVerified";
                tableName: "users";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            isAnonymous: drizzle_orm_pg_core.PgColumn<{
                name: "isAnonymous";
                tableName: "users";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    user_roles: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "user_roles";
        schema: undefined;
        columns: {
            userId: drizzle_orm_pg_core.PgColumn<{
                name: "userId";
                tableName: "user_roles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            role: drizzle_orm_pg_core.PgColumn<{
                name: "role";
                tableName: "user_roles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "brand" | "provider" | "participant" | "organizer" | "admin";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["participant", "organizer", "provider", "brand", "admin"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            grantedAt: drizzle_orm_pg_core.PgColumn<{
                name: "grantedAt";
                tableName: "user_roles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    profiles: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "profiles";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            userId: drizzle_orm_pg_core.PgColumn<{
                name: "userId";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            username: drizzle_orm_pg_core.PgColumn<{
                name: "username";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            bio: drizzle_orm_pg_core.PgColumn<{
                name: "bio";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            city: drizzle_orm_pg_core.PgColumn<{
                name: "city";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            locale: drizzle_orm_pg_core.PgColumn<{
                name: "locale";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "ar" | "fr" | "en";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["ar", "fr", "en"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            interests: drizzle_orm_pg_core.PgColumn<{
                name: "interests";
                tableName: "profiles";
                dataType: "array";
                columnType: "PgArray";
                data: string[];
                driverParam: string | string[];
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: drizzle_orm.Column<{
                    name: "";
                    tableName: "profiles";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    driverParam: string;
                    notNull: false;
                    hasDefault: false;
                    isPrimaryKey: false;
                    isAutoincrement: false;
                    hasRuntimeDefault: false;
                    enumValues: [string, ...string[]];
                    baseColumn: never;
                    identity: undefined;
                    generated: undefined;
                }, {}, {}>;
                identity: undefined;
                generated: undefined;
            }, {}, {
                baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                    name: "";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    enumValues: [string, ...string[]];
                    driverParam: string;
                }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
                size: undefined;
            }>;
            birthday: drizzle_orm_pg_core.PgColumn<{
                name: "birthday";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgDateString";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            sportLevels: drizzle_orm_pg_core.PgColumn<{
                name: "sportLevels";
                tableName: "profiles";
                dataType: "json";
                columnType: "PgJsonb";
                data: Record<string, number>;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: Record<string, number>;
            }>;
            coverUrl: drizzle_orm_pg_core.PgColumn<{
                name: "coverUrl";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            visibility: drizzle_orm_pg_core.PgColumn<{
                name: "visibility";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "private" | "public" | "friends";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["public", "friends", "private"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            whoCanInvite: drizzle_orm_pg_core.PgColumn<{
                name: "whoCanInvite";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "friends" | "everyone" | "nobody";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["everyone", "friends", "nobody"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            attendanceVisibility: drizzle_orm_pg_core.PgColumn<{
                name: "attendanceVisibility";
                tableName: "profiles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "private" | "public" | "friends";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["public", "friends", "private"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    organizer_profiles: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "organizer_profiles";
        schema: undefined;
        columns: {
            deletedAt: drizzle_orm_pg_core.PgColumn<{
                name: "deletedAt";
                tableName: "organizer_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "organizer_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "organizer_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            ownerUserId: drizzle_orm_pg_core.PgColumn<{
                name: "ownerUserId";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            slug: drizzle_orm_pg_core.PgColumn<{
                name: "slug";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            logoUrl: drizzle_orm_pg_core.PgColumn<{
                name: "logoUrl";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            coverUrl: drizzle_orm_pg_core.PgColumn<{
                name: "coverUrl";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            logoMediaId: drizzle_orm_pg_core.PgColumn<{
                name: "logoMediaId";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            coverMediaId: drizzle_orm_pg_core.PgColumn<{
                name: "coverMediaId";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            bio: drizzle_orm_pg_core.PgColumn<{
                name: "bio";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            categories: drizzle_orm_pg_core.PgColumn<{
                name: "categories";
                tableName: "organizer_profiles";
                dataType: "array";
                columnType: "PgArray";
                data: string[];
                driverParam: string | string[];
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: drizzle_orm.Column<{
                    name: "";
                    tableName: "organizer_profiles";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    driverParam: string;
                    notNull: false;
                    hasDefault: false;
                    isPrimaryKey: false;
                    isAutoincrement: false;
                    hasRuntimeDefault: false;
                    enumValues: [string, ...string[]];
                    baseColumn: never;
                    identity: undefined;
                    generated: undefined;
                }, {}, {}>;
                identity: undefined;
                generated: undefined;
            }, {}, {
                baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                    name: "";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    enumValues: [string, ...string[]];
                    driverParam: string;
                }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
                size: undefined;
            }>;
            regions: drizzle_orm_pg_core.PgColumn<{
                name: "regions";
                tableName: "organizer_profiles";
                dataType: "array";
                columnType: "PgArray";
                data: string[];
                driverParam: string | string[];
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: drizzle_orm.Column<{
                    name: "";
                    tableName: "organizer_profiles";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    driverParam: string;
                    notNull: false;
                    hasDefault: false;
                    isPrimaryKey: false;
                    isAutoincrement: false;
                    hasRuntimeDefault: false;
                    enumValues: [string, ...string[]];
                    baseColumn: never;
                    identity: undefined;
                    generated: undefined;
                }, {}, {}>;
                identity: undefined;
                generated: undefined;
            }, {}, {
                baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                    name: "";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    enumValues: [string, ...string[]];
                    driverParam: string;
                }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
                size: undefined;
            }>;
            socialLinks: drizzle_orm_pg_core.PgColumn<{
                name: "socialLinks";
                tableName: "organizer_profiles";
                dataType: "json";
                columnType: "PgJsonb";
                data: Record<string, string>;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: Record<string, string>;
            }>;
            legalStatus: drizzle_orm_pg_core.PgColumn<{
                name: "legalStatus";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "association" | "company" | "independent";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["association", "company", "independent"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            contactPhone: drizzle_orm_pg_core.PgColumn<{
                name: "contactPhone";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            contactEmail: drizzle_orm_pg_core.PgColumn<{
                name: "contactEmail";
                tableName: "organizer_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            paymentInstructions: drizzle_orm_pg_core.PgColumn<{
                name: "paymentInstructions";
                tableName: "organizer_profiles";
                dataType: "json";
                columnType: "PgJsonb";
                data: {
                    d17Number?: string;
                    bankName?: string;
                    rib?: string;
                    accountHolder?: string;
                };
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: {
                    d17Number?: string;
                    bankName?: string;
                    rib?: string;
                    accountHolder?: string;
                };
            }>;
            verifiedAt: drizzle_orm_pg_core.PgColumn<{
                name: "verifiedAt";
                tableName: "organizer_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    provider_profiles: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "provider_profiles";
        schema: undefined;
        columns: {
            deletedAt: drizzle_orm_pg_core.PgColumn<{
                name: "deletedAt";
                tableName: "provider_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "provider_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "provider_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            ownerUserId: drizzle_orm_pg_core.PgColumn<{
                name: "ownerUserId";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            slug: drizzle_orm_pg_core.PgColumn<{
                name: "slug";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            type: drizzle_orm_pg_core.PgColumn<{
                name: "type";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "venue" | "catering" | "decoration" | "dj_sound" | "photo_video" | "animator" | "transport" | "guide_coach" | "gear_rental" | "lodging" | "insurance";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["venue", "catering", "decoration", "dj_sound", "photo_video", "animator", "transport", "guide_coach", "gear_rental", "lodging", "insurance"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            city: drizzle_orm_pg_core.PgColumn<{
                name: "city";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            bio: drizzle_orm_pg_core.PgColumn<{
                name: "bio";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            logoUrl: drizzle_orm_pg_core.PgColumn<{
                name: "logoUrl";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            priceMinMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "priceMinMillimes";
                tableName: "provider_profiles";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            priceMaxMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "priceMaxMillimes";
                tableName: "provider_profiles";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            phone: drizzle_orm_pg_core.PgColumn<{
                name: "phone";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            whatsapp: drizzle_orm_pg_core.PgColumn<{
                name: "whatsapp";
                tableName: "provider_profiles";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            verifiedAt: drizzle_orm_pg_core.PgColumn<{
                name: "verifiedAt";
                tableName: "provider_profiles";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    categories: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "categories";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "categories";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "categories";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "categories";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            slug: drizzle_orm_pg_core.PgColumn<{
                name: "slug";
                tableName: "categories";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "categories";
                dataType: "json";
                columnType: "PgJsonb";
                data: LocalizedText$1;
                driverParam: unknown;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: LocalizedText$1;
            }>;
            icon: drizzle_orm_pg_core.PgColumn<{
                name: "icon";
                tableName: "categories";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            accent: drizzle_orm_pg_core.PgColumn<{
                name: "accent";
                tableName: "categories";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            sort: drizzle_orm_pg_core.PgColumn<{
                name: "sort";
                tableName: "categories";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            isActive: drizzle_orm_pg_core.PgColumn<{
                name: "isActive";
                tableName: "categories";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    templates: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "templates";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "templates";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "templates";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "templates";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            key: drizzle_orm_pg_core.PgColumn<{
                name: "key";
                tableName: "templates";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            categoryId: drizzle_orm_pg_core.PgColumn<{
                name: "categoryId";
                tableName: "templates";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            model: drizzle_orm_pg_core.PgColumn<{
                name: "model";
                tableName: "templates";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "ticketed" | "group_trip" | "private" | "slot_booking";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["ticketed", "group_trip", "private", "slot_booking"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "templates";
                dataType: "json";
                columnType: "PgJsonb";
                data: LocalizedText$1;
                driverParam: unknown;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: LocalizedText$1;
            }>;
            definition: drizzle_orm_pg_core.PgColumn<{
                name: "definition";
                tableName: "templates";
                dataType: "json";
                columnType: "PgJsonb";
                data: TemplateDefinitionData;
                driverParam: unknown;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: TemplateDefinitionData;
            }>;
            version: drizzle_orm_pg_core.PgColumn<{
                name: "version";
                tableName: "templates";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            isActive: drizzle_orm_pg_core.PgColumn<{
                name: "isActive";
                tableName: "templates";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    events: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "events";
        schema: undefined;
        columns: {
            deletedAt: drizzle_orm_pg_core.PgColumn<{
                name: "deletedAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            slug: drizzle_orm_pg_core.PgColumn<{
                name: "slug";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            organizerProfileId: drizzle_orm_pg_core.PgColumn<{
                name: "organizerProfileId";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            creatorId: drizzle_orm_pg_core.PgColumn<{
                name: "creatorId";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            templateId: drizzle_orm_pg_core.PgColumn<{
                name: "templateId";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            categoryId: drizzle_orm_pg_core.PgColumn<{
                name: "categoryId";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            model: drizzle_orm_pg_core.PgColumn<{
                name: "model";
                tableName: "events";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "ticketed" | "group_trip" | "private" | "slot_booking";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["ticketed", "group_trip", "private", "slot_booking"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            status: drizzle_orm_pg_core.PgColumn<{
                name: "status";
                tableName: "events";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["draft", "published", "full", "closed", "ongoing", "completed", "cancelled"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            visibility: drizzle_orm_pg_core.PgColumn<{
                name: "visibility";
                tableName: "events";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "private" | "public" | "unlisted";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["public", "unlisted", "private"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            title: drizzle_orm_pg_core.PgColumn<{
                name: "title";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            description: drizzle_orm_pg_core.PgColumn<{
                name: "description";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            language: drizzle_orm_pg_core.PgColumn<{
                name: "language";
                tableName: "events";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "ar" | "fr" | "en";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["ar", "fr", "en"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            coverUrl: drizzle_orm_pg_core.PgColumn<{
                name: "coverUrl";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            coverMediaId: drizzle_orm_pg_core.PgColumn<{
                name: "coverMediaId";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            startsAt: drizzle_orm_pg_core.PgColumn<{
                name: "startsAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            endsAt: drizzle_orm_pg_core.PgColumn<{
                name: "endsAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            timezone: drizzle_orm_pg_core.PgColumn<{
                name: "timezone";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            venueName: drizzle_orm_pg_core.PgColumn<{
                name: "venueName";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            address: drizzle_orm_pg_core.PgColumn<{
                name: "address";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            city: drizzle_orm_pg_core.PgColumn<{
                name: "city";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            location: drizzle_orm_pg_core.PgColumn<{
                name: "location";
                tableName: "events";
                dataType: "custom";
                columnType: "PgCustomColumn";
                data: GeoPoint;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                pgColumnBuilderBrand: "PgCustomColumnBuilderBrand";
            }>;
            placeId: drizzle_orm_pg_core.PgColumn<{
                name: "placeId";
                tableName: "events";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            googlePlaceId: drizzle_orm_pg_core.PgColumn<{
                name: "googlePlaceId";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            locationHiddenUntilBooking: drizzle_orm_pg_core.PgColumn<{
                name: "locationHiddenUntilBooking";
                tableName: "events";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            minAge: drizzle_orm_pg_core.PgColumn<{
                name: "minAge";
                tableName: "events";
                dataType: "number";
                columnType: "PgSmallInt";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            audience: drizzle_orm_pg_core.PgColumn<{
                name: "audience";
                tableName: "events";
                dataType: "array";
                columnType: "PgArray";
                data: string[];
                driverParam: string | string[];
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: drizzle_orm.Column<{
                    name: "";
                    tableName: "events";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    driverParam: string;
                    notNull: false;
                    hasDefault: false;
                    isPrimaryKey: false;
                    isAutoincrement: false;
                    hasRuntimeDefault: false;
                    enumValues: [string, ...string[]];
                    baseColumn: never;
                    identity: undefined;
                    generated: undefined;
                }, {}, {}>;
                identity: undefined;
                generated: undefined;
            }, {}, {
                baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                    name: "";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    enumValues: [string, ...string[]];
                    driverParam: string;
                }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
                size: undefined;
            }>;
            activity: drizzle_orm_pg_core.PgColumn<{
                name: "activity";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity";
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity";
            }>;
            level: drizzle_orm_pg_core.PgColumn<{
                name: "level";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: "easy" | "moderate" | "challenging";
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: "easy" | "moderate" | "challenging";
            }>;
            moods: drizzle_orm_pg_core.PgColumn<{
                name: "moods";
                tableName: "events";
                dataType: "array";
                columnType: "PgArray";
                data: ("calm" | "adventure" | "festive" | "social" | "romantic" | "discovery")[];
                driverParam: string | string[];
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: drizzle_orm.Column<{
                    name: "";
                    tableName: "events";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    driverParam: string;
                    notNull: false;
                    hasDefault: false;
                    isPrimaryKey: false;
                    isAutoincrement: false;
                    hasRuntimeDefault: false;
                    enumValues: [string, ...string[]];
                    baseColumn: never;
                    identity: undefined;
                    generated: undefined;
                }, {}, {}>;
                identity: undefined;
                generated: undefined;
            }, {}, {
                baseBuilder: drizzle_orm_pg_core.PgColumnBuilder<{
                    name: "";
                    dataType: "string";
                    columnType: "PgText";
                    data: string;
                    enumValues: [string, ...string[]];
                    driverParam: string;
                }, {}, {}, drizzle_orm.ColumnBuilderExtraConfig>;
                size: undefined;
                $type: ("calm" | "adventure" | "festive" | "social" | "romantic" | "discovery")[];
            }>;
            capacity: drizzle_orm_pg_core.PgColumn<{
                name: "capacity";
                tableName: "events";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            minToConfirm: drizzle_orm_pg_core.PgColumn<{
                name: "minToConfirm";
                tableName: "events";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            waitlistEnabled: drizzle_orm_pg_core.PgColumn<{
                name: "waitlistEnabled";
                tableName: "events";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            placesTaken: drizzle_orm_pg_core.PgColumn<{
                name: "placesTaken";
                tableName: "events";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            registrationType: drizzle_orm_pg_core.PgColumn<{
                name: "registrationType";
                tableName: "events";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "free_rsvp" | "paid" | "deposit" | "pay_at_door";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["free_rsvp", "paid", "deposit", "pay_at_door"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            priceFromMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "priceFromMillimes";
                tableName: "events";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            bookingOpensAt: drizzle_orm_pg_core.PgColumn<{
                name: "bookingOpensAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            bookingClosesAt: drizzle_orm_pg_core.PgColumn<{
                name: "bookingClosesAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            brief: drizzle_orm_pg_core.PgColumn<{
                name: "brief";
                tableName: "events";
                dataType: "json";
                columnType: "PgJsonb";
                data: EventBrief;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: EventBrief;
            }>;
            cancellationPolicy: drizzle_orm_pg_core.PgColumn<{
                name: "cancellationPolicy";
                tableName: "events";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "moderate" | "flexible" | "strict";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["flexible", "moderate", "strict"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            details: drizzle_orm_pg_core.PgColumn<{
                name: "details";
                tableName: "events";
                dataType: "json";
                columnType: "PgJsonb";
                data: Record<string, unknown>;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: Record<string, unknown>;
            }>;
            whatsappGroupUrl: drizzle_orm_pg_core.PgColumn<{
                name: "whatsappGroupUrl";
                tableName: "events";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            announced: drizzle_orm_pg_core.PgColumn<{
                name: "announced";
                tableName: "events";
                dataType: "json";
                columnType: "PgJsonb";
                data: AnnouncedEvent;
                driverParam: unknown;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: AnnouncedEvent;
            }>;
            publishedAt: drizzle_orm_pg_core.PgColumn<{
                name: "publishedAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            featuredAt: drizzle_orm_pg_core.PgColumn<{
                name: "featuredAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            hiddenAt: drizzle_orm_pg_core.PgColumn<{
                name: "hiddenAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            cancelledAt: drizzle_orm_pg_core.PgColumn<{
                name: "cancelledAt";
                tableName: "events";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    ticket_types: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "ticket_types";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "ticket_types";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "ticket_types";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "ticket_types";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "ticket_types";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            kind: drizzle_orm_pg_core.PgColumn<{
                name: "kind";
                tableName: "ticket_types";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "standard" | "early_bird" | "vip" | "student" | "couple" | "group";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["standard", "early_bird", "vip", "student", "couple", "group"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "ticket_types";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            description: drizzle_orm_pg_core.PgColumn<{
                name: "description";
                tableName: "ticket_types";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            priceMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "priceMillimes";
                tableName: "ticket_types";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            depositMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "depositMillimes";
                tableName: "ticket_types";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            quantity: drizzle_orm_pg_core.PgColumn<{
                name: "quantity";
                tableName: "ticket_types";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            sold: drizzle_orm_pg_core.PgColumn<{
                name: "sold";
                tableName: "ticket_types";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            seatsPerTicket: drizzle_orm_pg_core.PgColumn<{
                name: "seatsPerTicket";
                tableName: "ticket_types";
                dataType: "number";
                columnType: "PgSmallInt";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            salesStartAt: drizzle_orm_pg_core.PgColumn<{
                name: "salesStartAt";
                tableName: "ticket_types";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            salesEndAt: drizzle_orm_pg_core.PgColumn<{
                name: "salesEndAt";
                tableName: "ticket_types";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            sort: drizzle_orm_pg_core.PgColumn<{
                name: "sort";
                tableName: "ticket_types";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            isActive: drizzle_orm_pg_core.PgColumn<{
                name: "isActive";
                tableName: "ticket_types";
                dataType: "boolean";
                columnType: "PgBoolean";
                data: boolean;
                driverParam: boolean;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    meeting_points: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "meeting_points";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "meeting_points";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "meeting_points";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "meeting_points";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "meeting_points";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            name: drizzle_orm_pg_core.PgColumn<{
                name: "name";
                tableName: "meeting_points";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            address: drizzle_orm_pg_core.PgColumn<{
                name: "address";
                tableName: "meeting_points";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            location: drizzle_orm_pg_core.PgColumn<{
                name: "location";
                tableName: "meeting_points";
                dataType: "custom";
                columnType: "PgCustomColumn";
                data: GeoPoint;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                pgColumnBuilderBrand: "PgCustomColumnBuilderBrand";
            }>;
            meetAt: drizzle_orm_pg_core.PgColumn<{
                name: "meetAt";
                tableName: "meeting_points";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            sort: drizzle_orm_pg_core.PgColumn<{
                name: "sort";
                tableName: "meeting_points";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    invitations: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "invitations";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "invitations";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "invitations";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            invitedById: drizzle_orm_pg_core.PgColumn<{
                name: "invitedById";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            inviteeUserId: drizzle_orm_pg_core.PgColumn<{
                name: "inviteeUserId";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            contactHash: drizzle_orm_pg_core.PgColumn<{
                name: "contactHash";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            channel: drizzle_orm_pg_core.PgColumn<{
                name: "channel";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "link" | "friend" | "contact";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["link", "friend", "contact"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            token: drizzle_orm_pg_core.PgColumn<{
                name: "token";
                tableName: "invitations";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            seenAt: drizzle_orm_pg_core.PgColumn<{
                name: "seenAt";
                tableName: "invitations";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    rsvps: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "rsvps";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "rsvps";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "rsvps";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            userId: drizzle_orm_pg_core.PgColumn<{
                name: "userId";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            invitationId: drizzle_orm_pg_core.PgColumn<{
                name: "invitationId";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            guestName: drizzle_orm_pg_core.PgColumn<{
                name: "guestName";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            status: drizzle_orm_pg_core.PgColumn<{
                name: "status";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "invited" | "seen" | "going" | "maybe" | "not_going";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["invited", "seen", "going", "maybe", "not_going"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            plusOnes: drizzle_orm_pg_core.PgColumn<{
                name: "plusOnes";
                tableName: "rsvps";
                dataType: "number";
                columnType: "PgSmallInt";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            dietaryNotes: drizzle_orm_pg_core.PgColumn<{
                name: "dietaryNotes";
                tableName: "rsvps";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            respondedAt: drizzle_orm_pg_core.PgColumn<{
                name: "respondedAt";
                tableName: "rsvps";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    orders: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "orders";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "orders";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "orders";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "orders";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            reference: drizzle_orm_pg_core.PgColumn<{
                name: "reference";
                tableName: "orders";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            buyerId: drizzle_orm_pg_core.PgColumn<{
                name: "buyerId";
                tableName: "orders";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "orders";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            kind: drizzle_orm_pg_core.PgColumn<{
                name: "kind";
                tableName: "orders";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "ticket" | "slot" | "provider_deposit" | "contribution";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["ticket", "slot", "provider_deposit", "contribution"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            source: drizzle_orm_pg_core.PgColumn<{
                name: "source";
                tableName: "orders";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "online" | "manual";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["online", "manual"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            status: drizzle_orm_pg_core.PgColumn<{
                name: "status";
                tableName: "orders";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "cancelled" | "paid" | "pending" | "awaiting_payment" | "partially_paid" | "refunded" | "expired";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["pending", "awaiting_payment", "partially_paid", "paid", "cancelled", "refunded", "expired"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            totalMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "totalMillimes";
                tableName: "orders";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            paidMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "paidMillimes";
                tableName: "orders";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            balanceDueAt: drizzle_orm_pg_core.PgColumn<{
                name: "balanceDueAt";
                tableName: "orders";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            currency: drizzle_orm_pg_core.PgColumn<{
                name: "currency";
                tableName: "orders";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            idempotencyKey: drizzle_orm_pg_core.PgColumn<{
                name: "idempotencyKey";
                tableName: "orders";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            utm: drizzle_orm_pg_core.PgColumn<{
                name: "utm";
                tableName: "orders";
                dataType: "json";
                columnType: "PgJsonb";
                data: Utm;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: Utm;
            }>;
            locale: drizzle_orm_pg_core.PgColumn<{
                name: "locale";
                tableName: "orders";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "ar" | "fr" | "en";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["ar", "fr", "en"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    bookings: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "bookings";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "bookings";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "bookings";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            orderId: drizzle_orm_pg_core.PgColumn<{
                name: "orderId";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            occurrenceId: drizzle_orm_pg_core.PgColumn<{
                name: "occurrenceId";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            ticketTypeId: drizzle_orm_pg_core.PgColumn<{
                name: "ticketTypeId";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            meetingPointId: drizzle_orm_pg_core.PgColumn<{
                name: "meetingPointId";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            quantity: drizzle_orm_pg_core.PgColumn<{
                name: "quantity";
                tableName: "bookings";
                dataType: "number";
                columnType: "PgSmallInt";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            places: drizzle_orm_pg_core.PgColumn<{
                name: "places";
                tableName: "bookings";
                dataType: "number";
                columnType: "PgSmallInt";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            status: drizzle_orm_pg_core.PgColumn<{
                name: "status";
                tableName: "bookings";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "cancelled" | "expired" | "held" | "confirmed" | "waitlisted" | "offered";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["held", "confirmed", "waitlisted", "offered", "cancelled", "expired"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            holdExpiresAt: drizzle_orm_pg_core.PgColumn<{
                name: "holdExpiresAt";
                tableName: "bookings";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            waitlistPosition: drizzle_orm_pg_core.PgColumn<{
                name: "waitlistPosition";
                tableName: "bookings";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            offerExpiresAt: drizzle_orm_pg_core.PgColumn<{
                name: "offerExpiresAt";
                tableName: "bookings";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    attendees: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "attendees";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "attendees";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "attendees";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            bookingId: drizzle_orm_pg_core.PgColumn<{
                name: "bookingId";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            eventId: drizzle_orm_pg_core.PgColumn<{
                name: "eventId";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            userId: drizzle_orm_pg_core.PgColumn<{
                name: "userId";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            fullName: drizzle_orm_pg_core.PgColumn<{
                name: "fullName";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            phone: drizzle_orm_pg_core.PgColumn<{
                name: "phone";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            email: drizzle_orm_pg_core.PgColumn<{
                name: "email";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            answers: drizzle_orm_pg_core.PgColumn<{
                name: "answers";
                tableName: "attendees";
                dataType: "json";
                columnType: "PgJsonb";
                data: Record<string, string>;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: Record<string, string>;
            }>;
            ticketCode: drizzle_orm_pg_core.PgColumn<{
                name: "ticketCode";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            notes: drizzle_orm_pg_core.PgColumn<{
                name: "notes";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            checkedInAt: drizzle_orm_pg_core.PgColumn<{
                name: "checkedInAt";
                tableName: "attendees";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            checkedInById: drizzle_orm_pg_core.PgColumn<{
                name: "checkedInById";
                tableName: "attendees";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
    payments: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "payments";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "payments";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "payments";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "payments";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            orderId: drizzle_orm_pg_core.PgColumn<{
                name: "orderId";
                tableName: "payments";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            provider: drizzle_orm_pg_core.PgColumn<{
                name: "provider";
                tableName: "payments";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "manual" | "mock" | "konnect" | "flouci";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["mock", "manual", "konnect", "flouci"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            method: drizzle_orm_pg_core.PgColumn<{
                name: "method";
                tableName: "payments";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "card" | "e_dinar" | "d17" | "cash" | "bank_transfer";
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["card", "e_dinar", "d17", "cash", "bank_transfer"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            status: drizzle_orm_pg_core.PgColumn<{
                name: "status";
                tableName: "payments";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "cancelled" | "pending" | "refunded" | "succeeded" | "failed";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["pending", "succeeded", "failed", "cancelled", "refunded"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            amountMillimes: drizzle_orm_pg_core.PgColumn<{
                name: "amountMillimes";
                tableName: "payments";
                dataType: "number";
                columnType: "PgInteger";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            providerRef: drizzle_orm_pg_core.PgColumn<{
                name: "providerRef";
                tableName: "payments";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            idempotencyKey: drizzle_orm_pg_core.PgColumn<{
                name: "idempotencyKey";
                tableName: "payments";
                dataType: "string";
                columnType: "PgText";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: [string, ...string[]];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            confirmedById: drizzle_orm_pg_core.PgColumn<{
                name: "confirmedById";
                tableName: "payments";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            paidAt: drizzle_orm_pg_core.PgColumn<{
                name: "paidAt";
                tableName: "payments";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            raw: drizzle_orm_pg_core.PgColumn<{
                name: "raw";
                tableName: "payments";
                dataType: "json";
                columnType: "PgJsonb";
                data: Record<string, unknown>;
                driverParam: unknown;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {
                $type: Record<string, unknown>;
            }>;
        };
        dialect: "pg";
    }>;
    subscriptions: drizzle_orm_pg_core.PgTableWithColumns<{
        name: "subscriptions";
        schema: undefined;
        columns: {
            createdAt: drizzle_orm_pg_core.PgColumn<{
                name: "createdAt";
                tableName: "subscriptions";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            updatedAt: drizzle_orm_pg_core.PgColumn<{
                name: "updatedAt";
                tableName: "subscriptions";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            id: drizzle_orm_pg_core.PgColumn<{
                name: "id";
                tableName: "subscriptions";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: true;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            userId: drizzle_orm_pg_core.PgColumn<{
                name: "userId";
                tableName: "subscriptions";
                dataType: "string";
                columnType: "PgUUID";
                data: string;
                driverParam: string;
                notNull: true;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            plan: drizzle_orm_pg_core.PgColumn<{
                name: "plan";
                tableName: "subscriptions";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "free" | "starter" | "per_event" | "pro" | "provider_pro" | "club";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["free", "starter", "per_event", "pro", "provider_pro", "club"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            status: drizzle_orm_pg_core.PgColumn<{
                name: "status";
                tableName: "subscriptions";
                dataType: "string";
                columnType: "PgEnumColumn";
                data: "cancelled" | "expired" | "trialing" | "active" | "past_due";
                driverParam: string;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: ["trialing", "active", "past_due", "cancelled", "expired"];
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            trialEndsAt: drizzle_orm_pg_core.PgColumn<{
                name: "trialEndsAt";
                tableName: "subscriptions";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            trialPaidEventsUsed: drizzle_orm_pg_core.PgColumn<{
                name: "trialPaidEventsUsed";
                tableName: "subscriptions";
                dataType: "number";
                columnType: "PgSmallInt";
                data: number;
                driverParam: string | number;
                notNull: true;
                hasDefault: true;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
            currentPeriodEnd: drizzle_orm_pg_core.PgColumn<{
                name: "currentPeriodEnd";
                tableName: "subscriptions";
                dataType: "date";
                columnType: "PgTimestamp";
                data: Date;
                driverParam: string;
                notNull: false;
                hasDefault: false;
                isPrimaryKey: false;
                isAutoincrement: false;
                hasRuntimeDefault: false;
                enumValues: undefined;
                baseColumn: never;
                identity: undefined;
                generated: undefined;
            }, {}, {}>;
        };
        dialect: "pg";
    }>;
};
type ExplorableTable = keyof typeof explorableTables;

type ChatRole = 'organizer' | 'member';

/** ACC-06 choices shown today: friends-only options wait for friendships (Q27). */
type Visibility = 'public' | 'private';

/** Every router of the Doulisha API (listed in docs/API.md). */
declare const appRouter: _trpc_server.TRPCBuiltRouter<{
    ctx: Context;
    meta: object;
    errorShape: {
        message: string;
        data: {
            stack: undefined;
            fieldErrors: {} | undefined;
            details: Record<string, unknown> | undefined;
            code: _trpc_server.TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
        };
        code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
    };
    transformer: true;
}, _trpc_server.TRPCDecorateCreateRouterOptions<{
    health: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        ping: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                ok: true;
                time: Date;
            };
            meta: object;
        }>;
    }>>;
    me: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        get: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                name: string;
                image: string | null;
                phoneNumber: string | null;
                isAnonymous: boolean;
                roles: readonly ("brand" | "provider" | "participant" | "organizer" | "admin")[];
            } | null;
            meta: object;
        }>;
    }>>;
    account: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        status: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                name: string;
                city: string | null;
                hasPassword: boolean;
                hasSocial: boolean;
                isOrganizer: boolean;
                needsSetup: boolean;
            };
            meta: object;
        }>;
        completeSignUp: _trpc_server.TRPCMutationProcedure<{
            input: {
                name: string;
                accountType: "participant" | "organizer";
                password?: string | undefined;
                city?: string | null | undefined;
            };
            output: {
                organizerProfileId: string;
            } | {
                organizerProfileId: null;
            };
            meta: object;
        }>;
        setPassword: _trpc_server.TRPCMutationProcedure<{
            input: {
                password: string;
            };
            output: void;
            meta: object;
        }>;
        signInMethods: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: SignInMethods;
            meta: object;
        }>;
        unlinkProvider: _trpc_server.TRPCMutationProcedure<{
            input: {
                providerId: "google" | "facebook" | "apple";
            };
            output: void;
            meta: object;
        }>;
        privacy: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                visibility: Visibility;
                attendanceVisibility: Visibility;
            };
            meta: object;
        }>;
        setPrivacy: _trpc_server.TRPCMutationProcedure<{
            input: {
                visibility: "private" | "public";
                attendanceVisibility: "private" | "public";
            };
            output: void;
            meta: object;
        }>;
        newsEmails: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: boolean;
            meta: object;
        }>;
        setNewsEmails: _trpc_server.TRPCMutationProcedure<{
            input: {
                enabled: boolean;
            };
            output: void;
            meta: object;
        }>;
        contactingOrganizers: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                name: string;
            }[];
            meta: object;
        }>;
        stopContact: _trpc_server.TRPCMutationProcedure<{
            input: {
                organizerProfileId: string;
            };
            output: void;
            meta: object;
        }>;
        becomeOrganizer: _trpc_server.TRPCMutationProcedure<{
            input: void;
            output: {
                organizerProfileId: string;
            };
            meta: object;
        }>;
    }>>;
    catalog: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        categories: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: CategoryDto[];
            meta: object;
        }>;
        cities: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: string[];
            meta: object;
        }>;
    }>>;
    events: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        upcoming: _trpc_server.TRPCQueryProcedure<{
            input: {
                limit?: number | undefined;
                categorySlug?: string | undefined;
                query?: string | undefined;
                city?: string | undefined;
                when?: "today" | "weekend" | "month" | "tonight" | "week" | undefined;
                price?: "paid" | "free" | undefined;
                maxPriceMillimes?: number | undefined;
                audience?: ("kids" | "couple" | "friends" | "solo" | "family")[] | undefined;
                available?: boolean | undefined;
                featured?: boolean | undefined;
                near?: {
                    lat: number;
                    lng: number;
                    radiusKm?: number | undefined;
                } | undefined;
            };
            output: EventCardDto[];
            meta: object;
        }>;
        bySlug: _trpc_server.TRPCQueryProcedure<{
            input: {
                slug: string;
            };
            output: EventDetailDto;
            meta: object;
        }>;
        sitemap: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                slug: string;
                updatedAt: Date;
            }[];
            meta: object;
        }>;
    }>>;
    editor: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        templates: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                key: string;
                name: string;
                names: LocalizedText$1;
                model: "ticketed" | "group_trip" | "private" | "slot_booking";
                isActive: boolean;
                version: number;
                definition: TemplateDefinitionData;
                category: {
                    slug: string;
                    name: string;
                    icon: string;
                    accent: string;
                };
            }[];
            meta: object;
        }>;
        myEvents: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                coverMedia: MediaRef | null;
                id: string;
                slug: string;
                title: string;
                status: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                visibility: "private" | "public" | "unlisted";
                model: "ticketed" | "group_trip" | "private" | "slot_booking";
                startsAt: Date;
                city: string | null;
                capacity: number | null;
                placesTaken: number;
                coverUrl: string | null;
                priceFromMillimes: number | null;
            }[];
            meta: object;
        }>;
        create: _trpc_server.TRPCMutationProcedure<{
            input: {
                templateKey: string;
                organizerProfileId?: string | null | undefined;
                language?: "ar" | "fr" | "en" | undefined;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
        get: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                event: {
                    deletedAt: Date | null;
                    createdAt: Date;
                    updatedAt: Date;
                    id: string;
                    slug: string;
                    organizerProfileId: string | null;
                    creatorId: string;
                    templateId: string;
                    categoryId: string;
                    model: "ticketed" | "group_trip" | "private" | "slot_booking";
                    status: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                    visibility: "private" | "public" | "unlisted";
                    title: string;
                    description: string | null;
                    language: "ar" | "fr" | "en";
                    coverUrl: string | null;
                    coverMediaId: string | null;
                    startsAt: Date;
                    endsAt: Date | null;
                    timezone: string;
                    venueName: string | null;
                    address: string | null;
                    city: string | null;
                    location: GeoPoint | null;
                    placeId: string | null;
                    googlePlaceId: string | null;
                    locationHiddenUntilBooking: boolean;
                    minAge: number | null;
                    audience: string[];
                    activity: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | null;
                    level: "easy" | "moderate" | "challenging" | null;
                    moods: ("calm" | "adventure" | "festive" | "social" | "romantic" | "discovery")[];
                    capacity: number | null;
                    minToConfirm: number | null;
                    waitlistEnabled: boolean;
                    placesTaken: number;
                    registrationType: "free_rsvp" | "paid" | "deposit" | "pay_at_door";
                    priceFromMillimes: number | null;
                    bookingOpensAt: Date | null;
                    bookingClosesAt: Date | null;
                    brief: EventBrief;
                    cancellationPolicy: "moderate" | "flexible" | "strict";
                    details: Record<string, unknown>;
                    whatsappGroupUrl: string | null;
                    announced: AnnouncedEvent | null;
                    publishedAt: Date | null;
                    featuredAt: Date | null;
                    hiddenAt: Date | null;
                    cancelledAt: Date | null;
                };
                template: {
                    key: string;
                    name: LocalizedText$1;
                    model: "ticketed" | "group_trip" | "private" | "slot_booking";
                    definition: TemplateDefinitionData;
                };
                category: {
                    name: LocalizedText$1;
                    accent: string;
                    slug: string;
                };
                tickets: {
                    createdAt: Date;
                    updatedAt: Date;
                    id: string;
                    eventId: string;
                    kind: "standard" | "early_bird" | "vip" | "student" | "couple" | "group";
                    name: string;
                    description: string | null;
                    priceMillimes: number;
                    depositMillimes: number | null;
                    quantity: number | null;
                    sold: number;
                    seatsPerTicket: number;
                    salesStartAt: Date | null;
                    salesEndAt: Date | null;
                    sort: number;
                    isActive: boolean;
                }[];
                meetingPoints: {
                    createdAt: Date;
                    updatedAt: Date;
                    id: string;
                    eventId: string;
                    name: string;
                    address: string | null;
                    location: GeoPoint | null;
                    meetAt: Date;
                    sort: number;
                }[];
                programme: {
                    createdAt: Date;
                    updatedAt: Date;
                    id: string;
                    eventId: string;
                    day: number;
                    startsAt: Date | null;
                    title: string;
                    description: string | null;
                    location: GeoPoint | null;
                    placeId: string | null;
                    sort: number;
                }[];
                questions: {
                    createdAt: Date;
                    updatedAt: Date;
                    id: string;
                    eventId: string;
                    label: string;
                    type: "number" | "text" | "select";
                    options: string[];
                    required: boolean;
                    sort: number;
                }[];
                coverMedia: MediaRef | null;
                problems: PublishProblem[];
                needsAgreement: boolean;
            };
            meta: object;
        }>;
        captionHook: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                locale: "ar" | "fr" | "en";
            };
            output: string | null;
            meta: object;
        }>;
        update: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                patch: {
                    title?: string | undefined;
                    description?: string | null | undefined;
                    language?: "ar" | "fr" | "en" | undefined;
                    coverMediaId?: string | null | undefined;
                    startsAt?: unknown;
                    endsAt?: unknown;
                    venueName?: string | null | undefined;
                    address?: string | null | undefined;
                    city?: string | null | undefined;
                    location?: {
                        lat: number;
                        lng: number;
                    } | null | undefined;
                    placeId?: string | null | undefined;
                    googlePlaceId?: string | null | undefined;
                    locationHiddenUntilBooking?: boolean | undefined;
                    whatsappGroupUrl?: string | null | undefined;
                    minAge?: number | null | undefined;
                    audience?: ("kids" | "couple" | "friends" | "solo" | "family")[] | undefined;
                    activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | null | undefined;
                    level?: "easy" | "moderate" | "challenging" | null | undefined;
                    moods?: ("calm" | "adventure" | "festive" | "social" | "romantic" | "discovery")[] | undefined;
                    capacity?: number | null | undefined;
                    minToConfirm?: number | null | undefined;
                    waitlistEnabled?: boolean | undefined;
                    registrationType?: "free_rsvp" | "paid" | "deposit" | "pay_at_door" | undefined;
                    bookingOpensAt?: unknown;
                    bookingClosesAt?: unknown;
                    brief?: {
                        whatToBring?: string[] | undefined;
                        dressCode?: string | undefined;
                        rules?: string | undefined;
                        safety?: string | undefined;
                    } | undefined;
                    cancellationPolicy?: "moderate" | "flexible" | "strict" | undefined;
                    visibility?: "private" | "public" | "unlisted" | undefined;
                    details?: Record<string, unknown> | undefined;
                    organizerProfileId?: string | null | undefined;
                };
            };
            output: void;
            meta: object;
        }>;
        setTickets: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                tickets: {
                    name: string;
                    priceMillimes: number;
                    id?: string | undefined;
                    kind?: "standard" | "early_bird" | "vip" | "student" | "couple" | "group" | undefined;
                    description?: string | null | undefined;
                    depositMillimes?: number | null | undefined;
                    quantity?: number | null | undefined;
                    seatsPerTicket?: number | undefined;
                }[];
            };
            output: void;
            meta: object;
        }>;
        setMeetingPoints: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                points: {
                    name: string;
                    meetAt: unknown;
                    address?: string | null | undefined;
                    location?: {
                        lat: number;
                        lng: number;
                    } | null | undefined;
                }[];
            };
            output: void;
            meta: object;
        }>;
        setProgramme: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                steps: {
                    title: string;
                    day?: number | undefined;
                    startsAt?: unknown;
                }[];
            };
            output: void;
            meta: object;
        }>;
        setQuestions: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                questions: {
                    label: string;
                    type?: "number" | "text" | "select" | undefined;
                    options?: string[] | undefined;
                    required?: boolean | undefined;
                }[];
            };
            output: void;
            meta: object;
        }>;
        publish: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                agreement?: boolean | undefined;
            };
            output: {
                slug: string;
                problems: PublishProblem[];
            };
            meta: object;
        }>;
        duplicate: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
    }>>;
    booking: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        options: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                eventId: string;
                registrationType: "free_rsvp" | "paid" | "deposit" | "pay_at_door";
                waitlistEnabled: boolean;
                placesLeft: number | null;
                organizerName: string | null;
                payments: PaymentChoice[];
                tickets: {
                    id: string;
                    kind: "standard" | "early_bird" | "vip" | "student" | "couple" | "group";
                    name: string;
                    description: string | null;
                    priceMillimes: number;
                    depositMillimes: number | null;
                    seatsPerTicket: number;
                    left: number | null;
                }[];
                questions: {
                    id: string;
                    label: string;
                    type: "number" | "text" | "select";
                    options: string[];
                    required: boolean;
                }[];
                meetingPoints: {
                    id: string;
                    name: string;
                    meetAt: Date;
                }[];
            };
            meta: object;
        }>;
        create: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                lines: {
                    ticketTypeId: string;
                    quantity: number;
                }[];
                attendees: {
                    fullName: string;
                    phone?: string | null | undefined;
                    email?: string | null | undefined;
                }[];
                idempotencyKey: string;
                answers?: Record<string, string> | undefined;
                meetingPointId?: string | null | undefined;
                payment?: "online" | "d17" | "cash" | "bank_transfer" | null | undefined;
                payDeposit?: boolean | undefined;
                contactOk?: boolean | undefined;
                utm?: {
                    source?: string | undefined;
                    medium?: string | undefined;
                    campaign?: string | undefined;
                    content?: string | undefined;
                } | undefined;
            };
            output: BookingResult;
            meta: object;
        }>;
        mine: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                event: {
                    coverMedia: MediaRef | null;
                    slug: string;
                    title: string;
                    startsAt: Date;
                    city: string | null;
                    coverUrl: string | null;
                };
                reference: string;
                status: "cancelled" | "paid" | "pending" | "awaiting_payment" | "partially_paid" | "refunded" | "expired";
                totalMillimes: number;
                paidMillimes: number;
                createdAt: Date;
            }[];
            meta: object;
        }>;
        byReference: _trpc_server.TRPCQueryProcedure<{
            input: {
                reference: string;
            };
            output: {
                reference: string;
                bookingStatus: "cancelled" | "expired" | "held" | "confirmed" | "waitlisted" | "offered";
                payment: AttendeePayment;
                totalMillimes: number;
                paidMillimes: number;
                dueMillimes: number;
                payNowMillimes: number;
                balanceDueAt: Date | null;
                holdExpiresAt: Date | null;
                offerExpiresAt: Date | null;
                waitlistPosition: number | null;
                manualMethod: "card" | "e_dinar" | "d17" | "cash" | "bank_transfer" | null;
                payTo: {
                    method: "d17";
                    d17Number: string;
                    rib?: undefined;
                    bankName?: undefined;
                    accountHolder?: undefined;
                } | {
                    method: "bank_transfer";
                    rib: string;
                    bankName: string | null;
                    accountHolder: string | null;
                    d17Number?: undefined;
                } | null;
                paymentMethods: PaymentChoice[];
                organizer: {
                    name: string;
                    slug: string;
                } | null;
                proofStatus: "pending" | "approved" | "rejected" | null;
                proofRejection: {
                    reason: string | null;
                    note: string | null;
                } | null;
                paymentDeadline: Date | null;
                orderStatus: "cancelled" | "paid" | "pending" | "awaiting_payment" | "partially_paid" | "refunded" | "expired";
                refund: {
                    status: "approved" | "rejected" | "requested" | "processed";
                    amountMillimes: number;
                } | null;
                canCancel: boolean;
                refundIfCancelled: number;
                whatsappGroupUrl: string | null;
                event: {
                    id: string;
                    slug: string;
                    title: string;
                    startsAt: Date;
                    endsAt: Date | null;
                    venueName: string | null;
                    address: string | null;
                    city: string | null;
                    point: {
                        fromCatalog: boolean;
                        lng: number;
                        lat: number;
                    } | null;
                    coverUrl: string | null;
                    coverMedia: MediaRef | null;
                    cancellationPolicy: "moderate" | "flexible" | "strict";
                    status: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                };
                tickets: {
                    id: string;
                    fullName: string;
                    ticketName: string | null;
                    meetingPoint: string | null;
                    meetAt: Date | null;
                    ticketCode: string | null;
                    checkedInAt: Date | null;
                }[];
            };
            meta: object;
        }>;
        payOnline: _trpc_server.TRPCMutationProcedure<{
            input: {
                reference: string;
            };
            output: {
                redirectUrl: string;
            };
            meta: object;
        }>;
        attachProof: _trpc_server.TRPCMutationProcedure<{
            input: {
                reference: string;
                mediaId: string;
            };
            output: void;
            meta: object;
        }>;
        cancel: _trpc_server.TRPCMutationProcedure<{
            input: {
                reference: string;
            };
            output: {
                offered: number;
                refundMillimes: number;
                refundId: string | null;
            };
            meta: object;
        }>;
        acceptOffer: _trpc_server.TRPCMutationProcedure<{
            input: {
                reference: string;
                method: "d17" | "cash" | "bank_transfer" | null;
            };
            output: void;
            meta: object;
        }>;
        changeMethod: _trpc_server.TRPCMutationProcedure<{
            input: {
                reference: string;
                method: "d17" | "cash" | "bank_transfer";
            };
            output: void;
            meta: object;
        }>;
    }>>;
    organizer: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        profiles: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
                id: string;
                ownerUserId: string;
                slug: string;
                name: string;
                logoUrl: string | null;
                coverUrl: string | null;
                logoMediaId: string | null;
                coverMediaId: string | null;
                bio: string | null;
                categories: string[];
                regions: string[];
                socialLinks: Record<string, string>;
                legalStatus: "association" | "company" | "independent";
                contactPhone: string | null;
                contactEmail: string | null;
                paymentInstructions: {
                    d17Number?: string;
                    bankName?: string;
                    rib?: string;
                    accountHolder?: string;
                };
                verifiedAt: Date | null;
            }[];
            meta: object;
        }>;
        createProfile: _trpc_server.TRPCMutationProcedure<{
            input: {
                name: string;
                legalStatus: "association" | "company" | "independent";
                bio?: string | null | undefined;
                categories?: string[] | undefined;
                regions?: string[] | undefined;
                socialLinks?: {
                    facebook?: string | undefined;
                    instagram?: string | undefined;
                    tiktok?: string | undefined;
                    website?: string | undefined;
                } | undefined;
                contactPhone?: string | null | undefined;
                contactEmail?: string | null | undefined;
                paymentInstructions?: {
                    d17Number?: string | undefined;
                    bankName?: string | undefined;
                    rib?: string | undefined;
                    accountHolder?: string | undefined;
                } | undefined;
                logoMediaId?: string | null | undefined;
                coverMediaId?: string | null | undefined;
            };
            output: {
                name: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                slug: string;
                ownerUserId: string;
                logoUrl: string | null;
                coverUrl: string | null;
                logoMediaId: string | null;
                coverMediaId: string | null;
                bio: string | null;
                categories: string[];
                regions: string[];
                socialLinks: Record<string, string>;
                legalStatus: "association" | "company" | "independent";
                contactPhone: string | null;
                contactEmail: string | null;
                paymentInstructions: {
                    d17Number?: string;
                    bankName?: string;
                    rib?: string;
                    accountHolder?: string;
                };
                verifiedAt: Date | null;
            };
            meta: object;
        }>;
        updateProfile: _trpc_server.TRPCMutationProcedure<{
            input: {
                name: string;
                legalStatus: "association" | "company" | "independent";
                id: string;
                bio?: string | null | undefined;
                categories?: string[] | undefined;
                regions?: string[] | undefined;
                socialLinks?: {
                    facebook?: string | undefined;
                    instagram?: string | undefined;
                    tiktok?: string | undefined;
                    website?: string | undefined;
                } | undefined;
                contactPhone?: string | null | undefined;
                contactEmail?: string | null | undefined;
                paymentInstructions?: {
                    d17Number?: string | undefined;
                    bankName?: string | undefined;
                    rib?: string | undefined;
                    accountHolder?: string | undefined;
                } | undefined;
                logoMediaId?: string | null | undefined;
                coverMediaId?: string | null | undefined;
            };
            output: {
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
                id: string;
                ownerUserId: string;
                slug: string;
                name: string;
                logoUrl: string | null;
                coverUrl: string | null;
                logoMediaId: string | null;
                coverMediaId: string | null;
                bio: string | null;
                categories: string[];
                regions: string[];
                socialLinks: Record<string, string>;
                legalStatus: "association" | "company" | "independent";
                contactPhone: string | null;
                contactEmail: string | null;
                paymentInstructions: {
                    d17Number?: string;
                    bankName?: string;
                    rib?: string;
                    accountHolder?: string;
                };
                verifiedAt: Date | null;
            };
            meta: object;
        }>;
        myProfile: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                logoMedia: MediaRef | null;
                coverMedia: MediaRef | null;
                photos: {
                    media: MediaRef | null;
                    id: string;
                    url: string | null;
                    caption: string | null;
                }[];
                verification: {
                    status: "pending" | "approved" | "rejected";
                    notes: string | null;
                } | null;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
                id: string;
                ownerUserId: string;
                slug: string;
                name: string;
                logoUrl: string | null;
                coverUrl: string | null;
                logoMediaId: string | null;
                coverMediaId: string | null;
                bio: string | null;
                categories: string[];
                regions: string[];
                socialLinks: Record<string, string>;
                legalStatus: "association" | "company" | "independent";
                contactPhone: string | null;
                contactEmail: string | null;
                paymentInstructions: {
                    d17Number?: string;
                    bankName?: string;
                    rib?: string;
                    accountHolder?: string;
                };
                verifiedAt: Date | null;
            } | null;
            meta: object;
        }>;
        requestVerification: _trpc_server.TRPCMutationProcedure<{
            input: {
                profileId: string;
            };
            output: void;
            meta: object;
        }>;
        addPhoto: _trpc_server.TRPCMutationProcedure<{
            input: {
                profileId: string;
                mediaId: string;
                caption?: string | null | undefined;
            };
            output: {
                id: string;
                url: null;
                media: MediaRef;
            };
            meta: object;
        }>;
        removePhoto: _trpc_server.TRPCMutationProcedure<{
            input: {
                photoId: string;
            };
            output: void;
            meta: object;
        }>;
        dashboard: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                events: {
                    revenueMillimes: number;
                    pendingMillimes: number;
                    pendingOrders: number;
                    coverMedia: MediaRef | null;
                    id: string;
                    slug: string;
                    title: string;
                    status: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                    visibility: "private" | "public" | "unlisted";
                    startsAt: Date;
                    capacity: number | null;
                    placesTaken: number;
                    coverUrl: string | null;
                }[];
                sources: {
                    source: string;
                    orders: number;
                    revenueMillimes: number;
                }[];
                totals: {
                    upcomingEvents: number;
                    revenueMillimes: number;
                    pendingMillimes: number;
                    pendingOrders: number;
                    fillRate: number | null;
                };
            };
            meta: object;
        }>;
        attendees: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                id: string;
                fullName: string;
                phone: string | null;
                email: string | null;
                answers: Record<string, string>;
                notes: string | null;
                ticketCode: string;
                checkedInAt: Date | null;
                ticketName: string | null;
                meetingPoint: string | null;
                orderId: string;
                reference: string;
                source: "online" | "manual";
                utmSource: string | null;
                totalMillimes: number;
                paidMillimes: number;
                waitlistPosition: number | null;
                bookingStatus: "cancelled" | "expired" | "held" | "confirmed" | "waitlisted" | "offered";
                paymentDeadline: Date | null;
                offerExpiresAt: Date | null;
                payment: AttendeePayment;
                proofs: {
                    id: string;
                    status: "pending" | "approved" | "rejected";
                    fileKey: string;
                    orderId: string;
                    method: "card" | "e_dinar" | "d17" | "cash" | "bank_transfer";
                    amountMillimes: number;
                }[];
                refundRequests: {
                    id: string;
                    amountMillimes: number;
                }[];
            }[];
            meta: object;
        }>;
        sources: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                source: string;
                orders: number;
            }[];
            meta: object;
        }>;
        addAttendee: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                ticketTypeId: string;
                fullName: string;
                quantity?: number | undefined;
                phone?: string | null | undefined;
                email?: string | null | undefined;
                paid?: boolean | undefined;
                method?: "d17" | "cash" | "bank_transfer" | undefined;
                notes?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
        setNote: _trpc_server.TRPCMutationProcedure<{
            input: {
                attendeeId: string;
                notes: string | null;
            };
            output: void;
            meta: object;
        }>;
        payments: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId?: string | undefined;
            };
            output: {
                toVerify: {
                    orderId: string;
                    reference: string;
                    event: {
                        id: string;
                        title: string;
                        startsAt: Date;
                    };
                    buyer: {
                        name: string;
                        phone: string | null;
                        email: string | null;
                    };
                    places: number;
                    method: "d17" | "cash" | "bank_transfer";
                    expectedMillimes: number;
                    bookedAt: Date;
                    deadline: Date | null;
                    proof: {
                        id: string;
                        status: "pending" | "approved" | "rejected";
                        isPdf: boolean;
                        sentAt: Date;
                    } | null;
                }[];
                awaiting: {
                    orderId: string;
                    reference: string;
                    event: {
                        id: string;
                        title: string;
                        startsAt: Date;
                    };
                    buyer: {
                        name: string;
                        phone: string | null;
                        email: string | null;
                    };
                    places: number;
                    method: "d17" | "cash" | "bank_transfer";
                    expectedMillimes: number;
                    bookedAt: Date;
                    deadline: Date | null;
                    proof: {
                        id: string;
                        status: "pending" | "approved" | "rejected";
                        isPdf: boolean;
                        sentAt: Date;
                    } | null;
                }[];
                confirmed: {
                    orderId: string;
                    reference: string;
                    eventTitle: string;
                    method: "card" | "e_dinar" | "d17" | "cash" | "bank_transfer";
                    amountMillimes: number;
                    paidAt: Date | null;
                    transactionRef: string | null;
                }[];
            };
            meta: object;
        }>;
        receiptsToVerify: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: number;
            meta: object;
        }>;
        markPaid: _trpc_server.TRPCMutationProcedure<{
            input: {
                orderId: string;
                method: "d17" | "cash" | "bank_transfer";
                transactionRef?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
        reviewProof: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                proofId: string;
                approve: true;
                transactionRef?: string | null | undefined;
            } | {
                eventId: string;
                proofId: string;
                approve: false;
                reason: "wrong_amount" | "unreadable" | "not_received" | "other";
                note?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
        extendReservation: _trpc_server.TRPCMutationProcedure<{
            input: {
                orderId: string;
            };
            output: {
                deadline: Date;
            };
            meta: object;
        }>;
        cancelReservation: _trpc_server.TRPCMutationProcedure<{
            input: {
                orderId: string;
            };
            output: void;
            meta: object;
        }>;
        decideRefund: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                refundId: string;
                approve: boolean;
            };
            output: void;
            meta: object;
        }>;
        checkIn: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                code: string;
                collect?: boolean | undefined;
            };
            output: CheckInResult;
            meta: object;
        }>;
        cancelEvent: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
            };
            output: {
                refunds: number;
                unreached: Unreached[];
            };
            meta: object;
        }>;
        broadcast: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                message: string;
            };
            output: {
                told: number;
                unreached: Unreached[];
            };
            meta: object;
        }>;
        broadcasts: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                id: string;
                message: string;
                told: number;
                unreached: number;
                createdAt: Date;
            }[];
            meta: object;
        }>;
        pastPeople: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                people: PastPerson[];
                withoutContact: number;
            };
            meta: object;
        }>;
        invitableTrips: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                title: string;
                startsAt: Date;
            }[];
            meta: object;
        }>;
        inviteAudience: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                slug: string;
                byEmail: number;
                yourself: {
                    name: string;
                    phone: string;
                }[];
                already: number;
            };
            meta: object;
        }>;
        inviteToTrip: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                note?: string | null | undefined;
            };
            output: {
                told: number;
            };
            meta: object;
        }>;
        announceChange: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
            };
            output: {
                told: number;
                unreached: Unreached[];
            };
            meta: object;
        }>;
    }>>;
    organizers: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        bySlug: _trpc_server.TRPCQueryProcedure<{
            input: {
                slug: string;
            };
            output: {
                id: string;
                slug: string;
                name: string;
                bio: string | null;
                logoUrl: string | null;
                logoMedia: MediaRef | null;
                coverUrl: string | null;
                coverMedia: MediaRef | null;
                categories: string[];
                regions: string[];
                socialLinks: Record<string, string>;
                contactPhone: string | null;
                contactEmail: string | null;
                legalStatus: "association" | "company" | "independent";
                verified: boolean;
                memberSince: Date;
                photos: {
                    media: MediaRef | null;
                    id: string;
                    url: string | null;
                    caption: string | null;
                }[];
                events: EventCardDto[];
                pastEvents: EventCardDto[];
                followers: number;
                viewerFollows: boolean;
                viewerIsOwner: boolean;
            };
            meta: object;
        }>;
        follow: _trpc_server.TRPCMutationProcedure<{
            input: {
                organizerProfileId: string;
            };
            output: void;
            meta: object;
        }>;
        unfollow: _trpc_server.TRPCMutationProcedure<{
            input: {
                organizerProfileId: string;
            };
            output: void;
            meta: object;
        }>;
        feed: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                following: {
                    id: string;
                    slug: string;
                    name: string;
                    logoUrl: string | null;
                }[];
                events: EventCardDto[];
                suggestions: {
                    id: string;
                    slug: string;
                    name: string;
                    logoUrl: string | null;
                    upcoming: number;
                }[];
            };
            meta: object;
        }>;
    }>>;
    invitations: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        quickCreate: _trpc_server.TRPCMutationProcedure<{
            input: {
                templateKey: "birthday" | "private_gathering";
                title: string;
                startsAt: unknown;
                venueName?: string | null | undefined;
                city?: string | null | undefined;
                description?: string | null | undefined;
                coverMediaId?: string | null | undefined;
                locationHiddenUntilBooking?: boolean | undefined;
                placeId?: string | null | undefined;
                googlePlaceId?: string | null | undefined;
                stops?: {
                    title: string;
                    placeId?: string | null | undefined;
                    startsAt?: unknown;
                }[] | undefined;
            };
            output: {
                eventId: string;
                token: string;
            };
            meta: object;
        }>;
        setPlan: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                stops: {
                    title: string;
                    placeId?: string | null | undefined;
                    startsAt?: unknown;
                }[];
            };
            output: void;
            meta: object;
        }>;
        link: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                token: string;
            };
            meta: object;
        }>;
        hosted: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                coverMedia: MediaRef | null;
                id: string;
                title: string;
                startsAt: Date;
                status: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                coverUrl: string | null;
                token: string | null;
            }[];
            meta: object;
        }>;
        byToken: _trpc_server.TRPCQueryProcedure<{
            input: {
                token: string;
            };
            output: {
                eventId: string;
                title: string;
                description: string | null;
                coverUrl: string | null;
                coverMedia: MediaRef | null;
                startsAt: Date;
                venueName: string | null;
                address: string | null;
                addressHidden: boolean;
                city: string | null;
                point: {
                    fromCatalog: boolean;
                    lng: number;
                    lat: number;
                } | null;
                plan: {
                    id: string;
                    title: string;
                    startsAt: Date | null;
                    placeId: string | null;
                    point: GeoPoint | null;
                }[];
                status: "draft" | "published" | "full" | "closed" | "ongoing" | "completed" | "cancelled";
                hostName: string;
                isHost: boolean;
                myRsvp: {
                    status: "invited" | "seen" | "going" | "maybe" | "not_going";
                    plusOnes: number;
                    dietaryNotes: string | null;
                    guestName: string | null;
                } | null;
                counts: {
                    going: number;
                    maybe: number;
                    notGoing: number;
                };
                guests: {
                    name: string;
                    image: string | null;
                    status: "invited" | "seen" | "going" | "maybe" | "not_going";
                    plusOnes: number;
                    dietaryNotes: string | null;
                }[];
            };
            meta: object;
        }>;
        respond: _trpc_server.TRPCMutationProcedure<{
            input: {
                token: string;
                status: "going" | "maybe" | "not_going";
                plusOnes?: number | undefined;
                dietaryNotes?: string | null | undefined;
                guestName?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
    }>>;
    chat: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        openWithOrganizer: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
            };
            output: {
                conversationId: string;
            };
            meta: object;
        }>;
        openGroup: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
            };
            output: {
                conversationId: string;
            };
            meta: object;
        }>;
        thread: _trpc_server.TRPCQueryProcedure<{
            input: {
                conversationId: string;
            };
            output: {
                id: string;
                kind: "group" | "organizer";
                role: ChatRole;
                title: string;
                event: {
                    id: string;
                    title: string;
                    slug: string;
                    startsAt: Date;
                };
                messages: {
                    id: string;
                    body: string;
                    createdAt: Date;
                    mine: boolean;
                    senderId: string;
                    senderIsGuest: boolean;
                    fromOrganizer: boolean;
                    senderName: string;
                }[];
            };
            meta: object;
        }>;
        send: _trpc_server.TRPCMutationProcedure<{
            input: {
                conversationId: string;
                body: string;
            };
            output: {
                id: string;
                createdAt: Date;
            };
            meta: object;
        }>;
        inbox: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                kind: "group" | "organizer";
                role: ChatRole;
                title: string;
                eventTitle: string;
                eventSlug: string;
                lastMessage: string | null;
                lastMessageAt: Date | null;
                unread: number;
            }[];
            meta: object;
        }>;
        unread: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: number;
            meta: object;
        }>;
    }>>;
    wall: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        list: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
                cursor?: unknown;
            };
            output: {
                canPost: boolean;
                posts: {
                    id: string;
                    body: string;
                    createdAt: Date;
                    author: {
                        id: string;
                        name: string;
                        image: string | null;
                        isOrganizer: boolean;
                    };
                    photos: {
                        id: string;
                        url: string;
                    }[];
                    reactions: {
                        counts: Partial<Record<"like" | "love" | "fire" | "clap" | "haha", number>>;
                        mine: "like" | "love" | "fire" | "clap" | "haha" | null;
                        total: number;
                    };
                    canRemove: boolean;
                    comments: {
                        id: string;
                        body: string;
                        createdAt: Date;
                        author: {
                            id: string;
                            name: string;
                            image: string | null;
                            isOrganizer: boolean;
                        };
                        reactions: {
                            counts: Partial<Record<"like" | "love" | "fire" | "clap" | "haha", number>>;
                            mine: "like" | "love" | "fire" | "clap" | "haha" | null;
                            total: number;
                        };
                        canRemove: boolean;
                    }[];
                }[];
                nextCursor: Date | null;
            };
            meta: object;
        }>;
        post: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                body: string;
                photoKeys?: string[] | undefined;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
        removePost: _trpc_server.TRPCMutationProcedure<{
            input: {
                postId: string;
            };
            output: void;
            meta: object;
        }>;
        comment: _trpc_server.TRPCMutationProcedure<{
            input: {
                postId: string;
                body: string;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
        removeComment: _trpc_server.TRPCMutationProcedure<{
            input: {
                commentId: string;
            };
            output: void;
            meta: object;
        }>;
        react: _trpc_server.TRPCMutationProcedure<{
            input: {
                targetType: "post" | "comment";
                targetId: string;
                kind: "like" | "love" | "fire" | "clap" | "haha" | null;
            };
            output: void;
            meta: object;
        }>;
    }>>;
    safety: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        report: _trpc_server.TRPCMutationProcedure<{
            input: {
                targetType: "message" | "organizer" | "user" | "post" | "comment" | "place" | "event" | "review";
                targetId: string;
                reason: "closed" | "other" | "unsafe" | "spam" | "harassment" | "inappropriate" | "scam" | "wrong";
                details?: string | null | undefined;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
        feedback: _trpc_server.TRPCMutationProcedure<{
            input: {
                kind: "problem" | "suggestion";
                message: string;
                page?: string | null | undefined;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
        block: _trpc_server.TRPCMutationProcedure<{
            input: {
                userId: string;
            };
            output: void;
            meta: object;
        }>;
        unblock: _trpc_server.TRPCMutationProcedure<{
            input: {
                userId: string;
            };
            output: void;
            meta: object;
        }>;
        blocked: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                name: string;
                image: string | null;
                since: Date;
            }[];
            meta: object;
        }>;
    }>>;
    whatsapp: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        status: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                phone: string | null;
                pendingPhone: string | null;
                alerts: ("new_booking" | "receipt" | "event_full" | "cancellation" | "evening")[];
            } | null;
            meta: object;
        }>;
        requestCode: _trpc_server.TRPCMutationProcedure<{
            input: {
                phone: string;
            };
            output: void;
            meta: object;
        }>;
        confirm: _trpc_server.TRPCMutationProcedure<{
            input: {
                code: string;
            };
            output: void;
            meta: object;
        }>;
        setAlerts: _trpc_server.TRPCMutationProcedure<{
            input: {
                alerts: ("new_booking" | "receipt" | "event_full" | "cancellation" | "evening")[];
            };
            output: void;
            meta: object;
        }>;
        unlink: _trpc_server.TRPCMutationProcedure<{
            input: void;
            output: void;
            meta: object;
        }>;
    }>>;
    planner: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        questions: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: PlannerQuestion[];
            meta: object;
        }>;
        results: _trpc_server.TRPCMutationProcedure<{
            input: {
                answers: Record<string, unknown>;
                position?: {
                    lat: number;
                    lng: number;
                } | undefined;
            };
            output: PlannerResults;
            meta: object;
        }>;
        discover: _trpc_server.TRPCMutationProcedure<{
            input: {
                answers: Record<string, unknown>;
                position?: {
                    lat: number;
                    lng: number;
                } | undefined;
            };
            output: Discovery;
            meta: object;
        }>;
        outlook: _trpc_server.TRPCQueryProcedure<{
            input: {
                answers: Record<string, unknown>;
            };
            output: {
                today: number;
                tomorrow: number;
                weekend: number;
                trips: number;
                next: {
                    id: string;
                    title: string;
                    startsAt: Date;
                    city: string | null;
                }[];
            };
            meta: object;
        }>;
        count: _trpc_server.TRPCMutationProcedure<{
            input: {
                moves: {
                    step: "intent" | "skipped" | "share" | "results" | "opened" | "trip" | "make_trip" | "save" | "want" | "asked" | "answered" | "refined";
                    detail: string;
                }[];
            };
            output: void;
            meta: object;
        }>;
        anchor: _trpc_server.TRPCQueryProcedure<{
            input: {
                area: string;
            };
            output: Anchor | null;
            meta: object;
        }>;
        readSentence: _trpc_server.TRPCMutationProcedure<{
            input: {
                sentence: string;
            };
            output: {
                refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                when?: string | undefined;
                who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                level?: "easy" | "moderate" | "challenging" | undefined;
                budget?: "free" | "under30" | "under100" | undefined;
                area?: string | undefined;
                near?: string | undefined;
                radiusKm?: number | undefined;
            } | null;
            meta: object;
        }>;
        savePlan: _trpc_server.TRPCMutationProcedure<{
            input: {
                answers: Record<string, unknown>;
                placeIds: string[];
                googlePlaceId?: string | null | undefined;
                tripadvisorPlaceId?: string | null | undefined;
                eventId?: string | null | undefined;
                share?: boolean | undefined;
            };
            output: {
                id: string;
            };
            meta: object;
        }>;
        plan: _trpc_server.TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                isOwner: boolean;
                shared: boolean;
                answers: {
                    refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                    skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                    intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                    activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                    when?: string | undefined;
                    who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                    level?: "easy" | "moderate" | "challenging" | undefined;
                    budget?: "free" | "under30" | "under100" | undefined;
                    area?: string | undefined;
                    near?: string | undefined;
                    radiusKm?: number | undefined;
                };
                trip: {
                    event: EventCardDto;
                    state: "cancelled" | "open" | "past";
                    point: GeoPoint | null;
                } | null;
                start: Omit<DiscoveredPlace, "readyPlan"> | null;
                googlePlaceId: string | null;
                stops: PlanStop[];
            };
            meta: object;
        }>;
        plans: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                answers: {
                    refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                    skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                    intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                    activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                    when?: string | undefined;
                    who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                    level?: "easy" | "moderate" | "challenging" | undefined;
                    budget?: "free" | "under30" | "under100" | undefined;
                    area?: string | undefined;
                    near?: string | undefined;
                    radiusKm?: number | undefined;
                };
                shared: boolean;
                createdAt: Date;
            }[];
            meta: object;
        }>;
        sharePlan: _trpc_server.TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: void;
            meta: object;
        }>;
        deletePlan: _trpc_server.TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: void;
            meta: object;
        }>;
        wantTrip: _trpc_server.TRPCMutationProcedure<{
            input: {
                answers: Record<string, unknown>;
            };
            output: void;
            meta: object;
        }>;
    }>>;
    members: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        byId: _trpc_server.TRPCQueryProcedure<{
            input: {
                userId: string;
            };
            output: {
                isPrivate: true;
                id: string;
                name: string;
                image: string | null;
                isSelf: boolean;
                viewerBlocked: boolean;
            } | {
                isPrivate: false;
                city: string | null;
                bio: string | null;
                memberSince: Date;
                organizer: {
                    slug: string;
                    name: string;
                } | null;
                showAttending: boolean;
                attendancePublic: boolean;
                attending: EventCardDto[];
                id: string;
                name: string;
                image: string | null;
                isSelf: boolean;
                viewerBlocked: boolean;
            };
            meta: object;
        }>;
    }>>;
    places: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        search: _trpc_server.TRPCQueryProcedure<{
            input: {
                query: string;
            };
            output: {
                id: string;
                name: string;
                category: "nature" | "camping" | "parks" | "sport" | "stays" | "culture" | "wellness" | "food" | "entertainment";
                kind: string;
                governorate: string;
            }[];
            meta: object;
        }>;
        suggest: _trpc_server.TRPCQueryProcedure<{
            input: {
                query: string;
            };
            output: {
                source: "google" | "catalog";
                places: PlaceSuggestion[];
            };
            meta: object;
        }>;
        address: _trpc_server.TRPCQueryProcedure<{
            input: {
                id: string;
            } | {
                googleId: string;
            };
            output: {
                address: string;
                city: string;
                point: Point;
            };
            meta: object;
        }>;
        town: _trpc_server.TRPCMutationProcedure<{
            input: {
                position: {
                    lat: number;
                    lng: number;
                };
            };
            output: {
                city: string;
                name: string;
            } | null;
            meta: object;
        }>;
        reviews: _trpc_server.TRPCQueryProcedure<{
            input: {
                googleId: string;
            };
            output: GoogleReviews | null;
            meta: object;
        }>;
        page: _trpc_server.TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                verified: boolean;
                description: {
                    text: string;
                    language: "ar" | "fr" | "en";
                } | null;
                details: {
                    access: string[];
                    parking: string | null;
                    seasons: string[];
                    difficulty: string | null;
                    shade: string | null;
                    familyFriendly: boolean | null;
                    feeMillimes: number | null;
                    photoCredit: string | null;
                    verifiedAt: Date | null;
                } | null;
                facts: {
                    openingHours: string | null;
                    website: string | null;
                    phone: string | null;
                    wheelchair: boolean;
                    fee: boolean | null;
                };
                photos: MediaRef[];
                trips: EventCardDto[];
                nearby: PlannerPlace[];
                id: string;
                name: string | null;
                kind: string;
                governorate: string;
                point: {
                    lat: number;
                    lng: number;
                };
            };
            meta: object;
        }>;
        sitemap: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                name: string | null;
                updatedAt: Date;
            }[];
            meta: object;
        }>;
        byIds: _trpc_server.TRPCQueryProcedure<{
            input: {
                ids: string[];
            };
            output: PlannerPlace[];
            meta: object;
        }>;
    }>>;
    favorites: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        list: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                trips: {
                    event: EventCardDto;
                    state: "cancelled" | "open" | "past";
                }[];
                places: PlannerPlace[];
                plans: {
                    id: string;
                    answers: {
                        refine: ("family" | "closer" | "easier" | "cheaper" | "scenic" | "indoor")[];
                        skipped: ("activity" | "level" | "when" | "who" | "budget" | "area")[];
                        intent?: "nature" | "sport" | "culture" | "food" | "relax" | "night" | "kids" | "surprise" | undefined;
                        activity?: "camping" | "wellness" | "running" | "workout" | "cycling" | "ball_sports" | "swimming" | "climbing" | "water_sports" | "bowling" | "hiking" | "beach" | "forest_walk" | "waterfall" | "viewpoint" | "restaurant" | "cooking_class" | "food_tour" | "brunch" | "picnic" | "museum" | "medina_walk" | "heritage_site" | "workshop" | "quiet_beach" | "guest_house" | "concert" | "party" | "show" | "cinema" | "park" | "animals" | "kids_activity" | undefined;
                        when?: string | undefined;
                        who?: "kids" | "couple" | "friends" | "solo" | "family" | undefined;
                        level?: "easy" | "moderate" | "challenging" | undefined;
                        budget?: "free" | "under30" | "under100" | undefined;
                        area?: string | undefined;
                        near?: string | undefined;
                        radiusKm?: number | undefined;
                    };
                }[];
            };
            meta: object;
        }>;
        has: _trpc_server.TRPCQueryProcedure<{
            input: {
                kind: "plan" | "place" | "trip";
                id: string;
            };
            output: boolean;
            meta: object;
        }>;
        set: _trpc_server.TRPCMutationProcedure<{
            input: {
                target: {
                    kind: "plan" | "place" | "trip";
                    id: string;
                };
                saved: boolean;
            };
            output: void;
            meta: object;
        }>;
    }>>;
    reviews: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        forEvent: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                own: {
                    canReview: boolean;
                    review: {
                        rating: number;
                        body: string | null;
                    } | null;
                };
                rating: {
                    average: number;
                    count: number;
                } | null;
                items: {
                    event: {
                        slug: string;
                        title: string;
                    } | null;
                    isMine: boolean;
                    canReply: boolean;
                    id: string;
                    rating: number;
                    body: string | null;
                    reply: string | null;
                    createdAt: Date;
                    author: {
                        id: string;
                        name: string;
                        image: string | null;
                    };
                }[];
            };
            meta: object;
        }>;
        forOrganizer: _trpc_server.TRPCQueryProcedure<{
            input: {
                organizerProfileId: string;
            };
            output: {
                rating: {
                    average: number;
                    count: number;
                } | null;
                items: {
                    event: {
                        slug: string;
                        title: string;
                    } | null;
                    isMine: boolean;
                    canReply: boolean;
                    id: string;
                    rating: number;
                    body: string | null;
                    reply: string | null;
                    createdAt: Date;
                    author: {
                        id: string;
                        name: string;
                        image: string | null;
                    };
                }[];
            };
            meta: object;
        }>;
        own: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                canReview: boolean;
                review: {
                    rating: number;
                    body: string | null;
                } | null;
            };
            meta: object;
        }>;
        save: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                rating: number;
                body?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
        remove: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
            };
            output: void;
            meta: object;
        }>;
        reply: _trpc_server.TRPCMutationProcedure<{
            input: {
                reviewId: string;
                reply?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
    }>>;
    staff: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        door: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                event: {
                    id: string;
                    title: string;
                    startsAt: Date;
                };
                manages: boolean;
                people: {
                    id: string;
                    fullName: string;
                    phone: string | null;
                    ticketCode: string;
                    checkedInAt: Date | null;
                    ticketName: string | null;
                    meetingPoint: string | null;
                }[];
            };
            meta: object;
        }>;
        mine: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                title: string;
                startsAt: Date;
                city: string | null;
            }[];
            meta: object;
        }>;
        list: _trpc_server.TRPCQueryProcedure<{
            input: {
                eventId: string;
            };
            output: {
                id: string;
                label: string;
                token: string | null;
                member: string | null;
            }[];
            meta: object;
        }>;
        invite: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                label: string;
            };
            output: void;
            meta: object;
        }>;
        remove: _trpc_server.TRPCMutationProcedure<{
            input: {
                staffId: string;
            };
            output: void;
            meta: object;
        }>;
        byToken: _trpc_server.TRPCQueryProcedure<{
            input: {
                token: string;
            };
            output: {
                accepted: boolean;
                manages: boolean;
                eventId: string;
                title: string;
                startsAt: Date;
                city: string | null;
                organizer: string;
            };
            meta: object;
        }>;
        accept: _trpc_server.TRPCMutationProcedure<{
            input: {
                token: string;
            };
            output: {
                eventId: string;
            };
            meta: object;
        }>;
    }>>;
    uploads: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        create: _trpc_server.TRPCMutationProcedure<{
            input: {
                purpose: "post-photo" | "payment-proof";
                contentType: string;
                size: number;
            };
            output: {
                publicUrl: string | null;
                method: "PUT";
                url: string;
                headers: Record<string, string>;
                key: string;
            };
            meta: object;
        }>;
    }>>;
    media: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        sign: _trpc_server.TRPCMutationProcedure<{
            input: {
                kind: "payment-proof" | "event-cover" | "organizer-logo" | "organizer-cover" | "organizer-photo" | "place-photo";
                contentType: string;
                size: number;
                eventId?: string | undefined;
                organizerProfileId?: string | undefined;
                reference?: string | undefined;
            };
            output: MediaUploadForm;
            meta: object;
        }>;
        confirm: _trpc_server.TRPCMutationProcedure<{
            input: {
                kind: "payment-proof" | "event-cover" | "organizer-logo" | "organizer-cover" | "organizer-photo" | "place-photo";
                answer: {
                    public_id: string;
                    version: number;
                    format: string;
                    bytes: number;
                    signature: string;
                    width?: number | undefined;
                    height?: number | undefined;
                };
                size: number;
                checksumSha256: string;
                eventId?: string | undefined;
            };
            output: {
                id: string;
                media: MediaRef;
            };
            meta: object;
        }>;
        setCrop: _trpc_server.TRPCMutationProcedure<{
            input: {
                key: string;
                crop: {
                    x: number;
                    y: number;
                    w: number;
                    h: number;
                } | null;
            };
            output: MediaRef;
            meta: object;
        }>;
    }>>;
    admin: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        tables: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                table: ExplorableTable;
                rows: number;
            }[];
            meta: object;
        }>;
        rows: _trpc_server.TRPCQueryProcedure<{
            input: {
                table: string;
                limit?: number | undefined;
            };
            output: {
                columns: string[];
                rows: Record<string, unknown>[];
            };
            meta: object;
        }>;
        feedback: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                kind: "problem" | "suggestion";
                message: string;
                page: string | null;
                status: "open" | "done";
                createdAt: Date;
                author: {
                    name: string;
                    email: string;
                    phone: string | null;
                };
            }[];
            meta: object;
        }>;
        setFeedbackDone: _trpc_server.TRPCMutationProcedure<{
            input: {
                id: string;
                done: boolean;
            };
            output: {
                id: string;
                status: "open" | "done";
            };
            meta: object;
        }>;
        kpis: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                goals: {
                    readonly activeOrganizers: 10;
                    readonly tripsPublished: 15;
                    readonly onlineShare: 0.5;
                    readonly bookings: 150;
                };
                totalBookings: number;
                catalogPlaces: number;
                months: MonthKpis[];
            };
            meta: object;
        }>;
        planner: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                days: number;
                funnel: ({
                    step: "intent" | "share" | "results" | "opened" | "trip" | "make_trip" | "save" | "want";
                    count: number;
                } | {
                    step: "booked";
                    count: number;
                })[];
                refined: number;
                questions: {
                    field: "activity" | "level" | "when" | "who" | "budget" | "area";
                    asked: number;
                    answered: number;
                    skipped: number;
                    left: number;
                }[];
                noSupply: NoSupply[];
            };
            meta: object;
        }>;
        plannerQuestions: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: PlannerQuestion[];
            meta: object;
        }>;
        updatePlannerQuestion: _trpc_server.TRPCMutationProcedure<{
            input: {
                key: string;
                sort: unknown;
                intents: unknown;
                text: unknown;
                choices: unknown;
                isActive: boolean;
            };
            output: void;
            meta: object;
        }>;
        places: _trpc_server.TRPCQueryProcedure<{
            input: {
                query?: string | undefined;
            };
            output: {
                status: "imported" | "verified" | "claimed" | "hidden";
                missing: boolean;
                photos: number;
                described: boolean;
                id: string;
                name: string | null;
                kind: string;
                governorate: string;
                point: {
                    lat: number;
                    lng: number;
                };
            }[];
            meta: object;
        }>;
        place: _trpc_server.TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                status: "imported" | "verified" | "claimed" | "hidden";
                osm: string;
                details: {
                    createdAt: Date;
                    updatedAt: Date;
                    placeId: string;
                    description: Record<"ar" | "fr" | "en", string | null>;
                    access: string[];
                    parking: string | null;
                    seasons: string[];
                    difficulty: string | null;
                    shade: string | null;
                    familyFriendly: boolean | null;
                    feeMillimes: number | null;
                    photoIds: string[];
                    photoCredit: string | null;
                    verifiedAt: Date | null;
                    updatedBy: string | null;
                } | null;
                photos: {
                    id: string;
                    media: MediaRef;
                }[];
                id: string;
                name: string | null;
                kind: string;
                governorate: string;
                point: {
                    lat: number;
                    lng: number;
                };
            };
            meta: object;
        }>;
        updatePlace: _trpc_server.TRPCMutationProcedure<{
            input: {
                id: string;
                details: {
                    description: {
                        ar: string | null;
                        fr: string | null;
                        en: string | null;
                    };
                    access: ("car" | "offroad" | "foot" | "public_transport")[];
                    parking: "yes" | "no" | "nearby" | null;
                    seasons: ("spring" | "summer" | "autumn" | "winter")[];
                    difficulty: "easy" | "moderate" | "challenging" | null;
                    shade: "some" | "yes" | "no" | null;
                    familyFriendly: boolean | null;
                    feeMillimes: number | null;
                    photoIds: string[];
                    photoCredit: string | null;
                    status: "imported" | "verified" | "hidden";
                };
            };
            output: void;
            meta: object;
        }>;
        queues: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                reports: number;
                verifications: number;
                feedback: number;
            };
            meta: object;
        }>;
        verifications: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                requests: {
                    profileId: string;
                    name: string;
                    slug: string;
                    legalStatus: "association" | "company" | "independent";
                    contactPhone: string | null;
                    contactEmail: string | null;
                    socialLinks: Record<string, string>;
                    verifiedAt: Date | null;
                    requestedAt: Date | null;
                    owner: {
                        name: string;
                        phone: string | null;
                    };
                    events: number;
                }[];
                verified: {
                    profileId: string;
                    name: string;
                    slug: string;
                    legalStatus: "association" | "company" | "independent";
                    contactPhone: string | null;
                    contactEmail: string | null;
                    socialLinks: Record<string, string>;
                    verifiedAt: Date | null;
                    requestedAt: Date | null;
                    owner: {
                        name: string;
                        phone: string | null;
                    };
                    events: number;
                }[];
            };
            meta: object;
        }>;
        setVerified: _trpc_server.TRPCMutationProcedure<{
            input: {
                profileId: string;
                verified: boolean;
                reason?: string | null | undefined;
            };
            output: void;
            meta: object;
        }>;
        reports: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                open: ReportedItem[];
                handled: ReportedItem[];
            };
            meta: object;
        }>;
        answerReports: _trpc_server.TRPCMutationProcedure<{
            input: {
                targetType: "message" | "organizer" | "user" | "post" | "comment" | "place" | "event" | "review";
                targetId: string;
                remove: boolean;
            };
            output: void;
            meta: object;
        }>;
        restoreReported: _trpc_server.TRPCMutationProcedure<{
            input: {
                targetType: "message" | "organizer" | "user" | "post" | "comment" | "place" | "event" | "review";
                targetId: string;
            };
            output: void;
            meta: object;
        }>;
        events: _trpc_server.TRPCQueryProcedure<{
            input: {
                query?: string | undefined;
            };
            output: {
                id: string;
                slug: string;
                title: string;
                startsAt: Date;
                city: string | null;
                featuredAt: Date | null;
                hiddenAt: Date | null;
                organizer: string;
            }[];
            meta: object;
        }>;
        setEventFeatured: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                featured: boolean;
            };
            output: void;
            meta: object;
        }>;
        setEventHidden: _trpc_server.TRPCMutationProcedure<{
            input: {
                eventId: string;
                hidden: boolean;
            };
            output: void;
            meta: object;
        }>;
        templates: _trpc_server.TRPCQueryProcedure<{
            input: void;
            output: {
                key: string;
                name: string;
                names: LocalizedText$1;
                model: "ticketed" | "group_trip" | "private" | "slot_booking";
                isActive: boolean;
                version: number;
                definition: TemplateDefinitionData;
                category: {
                    slug: string;
                    name: string;
                    icon: string;
                    accent: string;
                };
            }[];
            meta: object;
        }>;
        updateTemplate: _trpc_server.TRPCMutationProcedure<{
            input: {
                key: string;
                definition: unknown;
                isActive: boolean;
            };
            output: {
                key: string;
                version: number;
            };
            meta: object;
        }>;
    }>>;
    analytics: _trpc_server.TRPCBuiltRouter<{
        ctx: Context;
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: undefined;
                fieldErrors: {} | undefined;
                details: Record<string, unknown> | undefined;
                code: _trpc_server.TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: _trpc_server.TRPC_ERROR_CODE_NUMBER;
        };
        transformer: true;
    }, _trpc_server.TRPCDecorateCreateRouterOptions<{
        visit: _trpc_server.TRPCMutationProcedure<{
            input: {
                name: "link_opened" | "booking_started";
                eventId: string;
                source?: string | undefined;
            };
            output: void;
            meta: object;
        }>;
    }>>;
}>>;
type AppRouter = typeof appRouter;

interface CategoryDto {
    slug: string;
    name: string;
    icon: string;
    accent: string;
}

interface EventDetailDto {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    language: Locale;
    coverUrl: string | null;
    /** The MED cover (ADR 0026); shown instead of `coverUrl` when set. */
    coverMedia: MediaRef | null;
    status: (typeof eventStatus.enumValues)[number];
    visibility: (typeof eventVisibility.enumValues)[number];
    audience: string[];
    model: (typeof eventModel.enumValues)[number];
    startsAt: Date;
    endsAt: Date | null;
    venueName: string | null;
    /** Null when the organizer reveals the address after booking (EVT-02). */
    address: string | null;
    city: string | null;
    locationHidden: boolean;
    /** Exact position, when known and not kept for participants. */
    point: {
        lat: number;
        lng: number;
        fromCatalog: boolean;
    } | null;
    minAge: number | null;
    capacity: number | null;
    placesTaken: number;
    placesLeft: number | null;
    registrationType: (typeof registrationType.enumValues)[number];
    priceFromMillimes: number | null;
    cancellationPolicy: (typeof cancellationPolicy.enumValues)[number];
    brief: EventBrief;
    category: {
        slug: string;
        name: string;
        icon: string;
        accent: string;
    };
    templateName: string;
    organizer: {
        name: string;
        slug: string;
        logoUrl: string | null;
        logoMedia: MediaRef | null;
        bio: string | null;
        verified: boolean;
    } | null;
    ticketTypes: {
        id: string;
        name: string;
        kind: string;
        priceMillimes: number;
        soldOut: boolean;
    }[];
    meetingPoints: {
        id: string;
        name: string;
        meetAt: Date;
    }[];
    programme: {
        id: string;
        title: string;
        startsAt: Date | null;
        day: number;
    }[];
    /** Attendees who chose to show their attendance publicly (ACC-06). */
    publicAttendees: {
        name: string;
        image: string | null;
    }[];
    /** Bookings are open now (dates, status); a full event may still take a waitlist. */
    bookingOpen: boolean;
    waitlistEnabled: boolean;
    /** The viewer is the creator, the organizer's owner or an admin. */
    canManage: boolean;
    /**
     * The template's own fields the organizer filled in (line-up, genre,
     * difficulty, distance…), labelled in the reader's language. A null value
     * is a yes/no field that is "yes".
     */
    facts: {
        key: string;
        label: string;
        value: string | null;
    }[];
}

/**
 * @doulisha/api-types: the API contract for clients outside this repository
 * (the mobile app, ADR 0006 and ADR 0024). `pnpm build` bundles these types
 * into `dist/index.d.ts`, with every internal type inlined.
 */

/** Input of every procedure, e.g. `RouterInputs['events']['upcoming']`. */
type RouterInputs = inferRouterInputs<AppRouter>;
/** Output of every procedure, e.g. `RouterOutputs['booking']['byReference']`. */
type RouterOutputs = inferRouterOutputs<AppRouter>;

export type { AppRouter, RouterInputs, RouterOutputs };
