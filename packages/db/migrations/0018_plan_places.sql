ALTER TABLE "itinerary_steps" ADD COLUMN "place_id" uuid;--> statement-breakpoint
ALTER TABLE "itinerary_steps" ADD CONSTRAINT "itinerary_steps_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "itinerary_steps_place_id_index" ON "itinerary_steps" USING btree ("place_id");