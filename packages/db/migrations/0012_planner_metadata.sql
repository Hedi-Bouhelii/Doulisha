ALTER TABLE "events" ADD COLUMN "activity" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "level" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "moods" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
CREATE INDEX "events_activity_index" ON "events" USING btree ("activity");--> statement-breakpoint
-- Existing events get what their template and difficulty already say; nothing else changes.
UPDATE "events" e SET
  "activity" = CASE t."key"
    WHEN 'hiking_trip' THEN 'hiking'
    WHEN 'concert_party' THEN 'concert'
    WHEN 'workshop_class' THEN 'workshop'
    WHEN 'padel_match' THEN 'ball_sports'
  END,
  "level" = CASE
    WHEN e."details"->>'level' IN ('all', 'beginner') THEN 'easy'
    WHEN e."details"->>'level' = 'intermediate' THEN 'moderate'
    WHEN e."details"->>'level' = 'advanced' THEN 'challenging'
    WHEN jsonb_typeof(e."details"->'difficulty') IS DISTINCT FROM 'number' THEN NULL
    WHEN (e."details"->>'difficulty')::numeric <= 2 THEN 'easy'
    WHEN (e."details"->>'difficulty')::numeric <= 3 THEN 'moderate'
    ELSE 'challenging'
  END
FROM "templates" t
WHERE t."id" = e."template_id" AND (e."details" ?| ARRAY['difficulty', 'level'] OR t."key" IN ('hiking_trip', 'concert_party', 'workshop_class', 'padel_match'));
