ALTER TYPE "public"."media_purpose" ADD VALUE 'place';--> statement-breakpoint
ALTER TYPE "public"."report_target" ADD VALUE 'place';--> statement-breakpoint
CREATE TABLE "place_details" (
	"place_id" uuid PRIMARY KEY NOT NULL,
	"description" jsonb NOT NULL,
	"access" text[] DEFAULT '{}'::text[] NOT NULL,
	"parking" text,
	"seasons" text[] DEFAULT '{}'::text[] NOT NULL,
	"difficulty" text,
	"shade" text,
	"family_friendly" boolean,
	"fee_millimes" integer,
	"photo_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"photo_credit" text,
	"verified_at" timestamp with time zone,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "place_details" ADD CONSTRAINT "place_details_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "place_details" ADD CONSTRAINT "place_details_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;