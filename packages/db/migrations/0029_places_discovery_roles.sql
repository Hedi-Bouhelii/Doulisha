ALTER TYPE "public"."place_category" ADD VALUE 'food';--> statement-breakpoint
ALTER TYPE "public"."place_category" ADD VALUE 'entertainment';--> statement-breakpoint
CREATE TABLE "google_calls" (
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "google_calls_day_kind_pk" PRIMARY KEY("day","kind")
);
--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "google_place_id" text;--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "google_place_id" text;--> statement-breakpoint
-- The organizer space now needs the organizer role. People who already organize keep their access:
-- owners of an organizer profile, and those who created an event that is not a private one.
INSERT INTO "user_roles" ("user_id", "role")
SELECT "owner_user_id", 'organizer'::user_role FROM "organizer_profiles"
UNION
SELECT "creator_id", 'organizer'::user_role FROM "events" WHERE "model" <> 'private'
ON CONFLICT DO NOTHING;--> statement-breakpoint
-- New activities of the Planner, added to what admins may have edited.
UPDATE "planner_questions" SET "choices" = array_prepend('restaurant', "choices") WHERE "key" = 'activity_food' AND NOT ('restaurant' = ANY("choices")) AND cardinality("choices") < 12;--> statement-breakpoint
UPDATE "planner_questions" SET "choices" = array_append("choices", 'cinema') WHERE "key" = 'activity_night' AND NOT ('cinema' = ANY("choices")) AND cardinality("choices") < 12;--> statement-breakpoint
UPDATE "planner_questions" SET "choices" = array_append("choices", 'bowling') WHERE "key" = 'activity_sport' AND NOT ('bowling' = ANY("choices")) AND cardinality("choices") < 12;
