CREATE TABLE "demand_alerts" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"user_id" uuid NOT NULL,
	"answers" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"public_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"answers" jsonb NOT NULL,
	"place_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"event_id" uuid,
	"shared_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plans_publicId_unique" UNIQUE("public_id")
);
--> statement-breakpoint
ALTER TABLE "demand_alerts" ADD CONSTRAINT "demand_alerts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plans" ADD CONSTRAINT "plans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plans" ADD CONSTRAINT "plans_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "demand_alerts_user_id_answers_index" ON "demand_alerts" USING btree ("user_id","answers");--> statement-breakpoint
CREATE INDEX "demand_alerts_created_at_index" ON "demand_alerts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "plans_user_id_created_at_index" ON "plans" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "plans_event_id_index" ON "plans" USING btree ("event_id");