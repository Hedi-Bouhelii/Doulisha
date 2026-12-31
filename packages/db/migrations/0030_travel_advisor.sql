CREATE TABLE "tripadvisor_calls" (
	"month" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"remaining" integer,
	"resets_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "tripadvisor_place_id" text;