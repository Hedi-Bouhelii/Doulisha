CREATE TABLE "favorites" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"user_id" uuid NOT NULL,
	"event_id" uuid,
	"place_id" uuid,
	"plan_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "favorites_userId_eventId_unique" UNIQUE("user_id","event_id"),
	CONSTRAINT "favorites_userId_placeId_unique" UNIQUE("user_id","place_id"),
	CONSTRAINT "favorites_userId_planId_unique" UNIQUE("user_id","plan_id"),
	CONSTRAINT "favorites_one_target" CHECK (num_nonnulls("favorites"."event_id", "favorites"."place_id", "favorites"."plan_id") = 1)
);
--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "favorites_event_id_index" ON "favorites" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "favorites_place_id_index" ON "favorites" USING btree ("place_id");--> statement-breakpoint
CREATE INDEX "favorites_plan_id_index" ON "favorites" USING btree ("plan_id");