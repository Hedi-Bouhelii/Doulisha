CREATE TABLE "planner_searches" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"intent" text NOT NULL,
	"activity" text,
	"area" text,
	"trips" integer NOT NULL,
	"places" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "planner_steps" (
	"day" date NOT NULL,
	"step" text NOT NULL,
	"detail" text DEFAULT '' NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "planner_steps_day_step_detail_pk" PRIMARY KEY("day","step","detail")
);
--> statement-breakpoint
CREATE INDEX "planner_searches_created_at_index" ON "planner_searches" USING btree ("created_at");