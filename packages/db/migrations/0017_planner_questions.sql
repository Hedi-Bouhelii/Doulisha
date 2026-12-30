CREATE TABLE "planner_questions" (
	"key" text PRIMARY KEY NOT NULL,
	"sort" integer NOT NULL,
	"field" text NOT NULL,
	"intents" text[] NOT NULL,
	"text" jsonb NOT NULL,
	"choices" text[] NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
