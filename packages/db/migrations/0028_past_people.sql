CREATE TABLE "organizer_contacts" (
	"organizer_profile_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organizer_contacts_organizer_profile_id_user_id_pk" PRIMARY KEY("organizer_profile_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "trip_invites" (
	"event_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trip_invites_event_id_user_id_pk" PRIMARY KEY("event_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "organizer_contacts" ADD CONSTRAINT "organizer_contacts_organizer_profile_id_organizer_profiles_id_fk" FOREIGN KEY ("organizer_profile_id") REFERENCES "public"."organizer_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_contacts" ADD CONSTRAINT "organizer_contacts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_invites" ADD CONSTRAINT "trip_invites_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_invites" ADD CONSTRAINT "trip_invites_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organizer_contacts_user_id_index" ON "organizer_contacts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "trip_invites_user_id_index" ON "trip_invites" USING btree ("user_id");