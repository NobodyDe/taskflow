CREATE TYPE "public"."project_status" AS ENUM('planning', 'in_progress', 'at_risk', 'on_hold', 'completed');--> statement-breakpoint
ALTER TABLE "columns" ADD COLUMN "is_done" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "status" "project_status" DEFAULT 'planning' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "due_at" timestamp with time zone DEFAULT now() + interval '30 days' NOT NULL;--> statement-breakpoint
UPDATE "projects" SET "due_at" = "created_at" + interval '30 days';
