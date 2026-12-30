ALTER TABLE "events" ADD COLUMN "place_id" uuid;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "events_place_id_index" ON "events" USING btree ("place_id");