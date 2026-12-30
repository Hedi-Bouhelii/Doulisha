CREATE TYPE "public"."osm_type" AS ENUM('node', 'way', 'relation');--> statement-breakpoint
CREATE TYPE "public"."place_category" AS ENUM('nature', 'camping', 'parks', 'sport', 'stays', 'culture', 'wellness');--> statement-breakpoint
CREATE TYPE "public"."place_status" AS ENUM('imported', 'verified', 'claimed', 'hidden');--> statement-breakpoint
CREATE TABLE "place_imports" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone DEFAULT now() NOT NULL,
	"found" integer NOT NULL,
	"added" integer NOT NULL,
	"updated" integer NOT NULL,
	"missing" integer NOT NULL,
	"complete" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "places" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"osm_type" "osm_type" NOT NULL,
	"osm_id" bigint NOT NULL,
	"category" "place_category" NOT NULL,
	"kind" text NOT NULL,
	"name" text,
	"name_ar" text,
	"name_fr" text,
	"name_en" text,
	"location" geography(Point, 4326) NOT NULL,
	"governorate" text NOT NULL,
	"tags" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "place_status" DEFAULT 'imported' NOT NULL,
	"last_seen_at" timestamp with time zone NOT NULL,
	"missing_since" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "places_osm_type_osm_id_index" ON "places" USING btree ("osm_type","osm_id");--> statement-breakpoint
CREATE INDEX "places_location_gist" ON "places" USING gist ("location");--> statement-breakpoint
CREATE INDEX "places_category_kind_index" ON "places" USING btree ("category","kind");--> statement-breakpoint
CREATE INDEX "places_governorate_index" ON "places" USING btree ("governorate");