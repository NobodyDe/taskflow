CREATE TYPE "public"."task_status" AS ENUM('todo', 'in_progress', 'review', 'done');--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"parent_task_id" uuid,
	"title" varchar(80) NOT NULL,
	"description" text,
	"status" "task_status" DEFAULT 'todo' NOT NULL,
	"priority" "priority",
	"created_by" uuid NOT NULL,
	"assigned_to" uuid,
	"due_date" date,
	"completed_at" timestamp with time zone,
	"position" integer DEFAULT 0 NOT NULL,
	"comments" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tasks_project_id_uq" UNIQUE("project_id","id"),
	CONSTRAINT "tasks_parent_check" CHECK ("tasks"."parent_task_id" <> "tasks"."id"),
	CONSTRAINT "tasks_title_check" CHECK (btrim("tasks"."title") <> ''),
	CONSTRAINT "tasks_position_check" CHECK ("tasks"."position" >= 0),
	CONSTRAINT "tasks_comments_check" CHECK ("tasks"."comments" >= 0),
	CONSTRAINT "tasks_completion_check" CHECK (("tasks"."status" = 'done') = ("tasks"."completed_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color_hex" char(7) NOT NULL,
	CONSTRAINT "tags_project_id_uq" UNIQUE("project_id","id"),
	CONSTRAINT "tags_name_check" CHECK (btrim("tags"."name") <> ''),
	CONSTRAINT "tags_color_hex_check" CHECK ("tags"."color_hex" ~ '^#[0-9A-Fa-f]{6}$')
);
--> statement-breakpoint
CREATE TABLE "task_tags" (
	"project_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "task_tags_task_id_tag_id_pk" PRIMARY KEY("task_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "task_dependencies" (
	"project_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"blocked_by_task_id" uuid NOT NULL,
	CONSTRAINT "task_dependencies_task_id_blocked_by_task_id_pk" PRIMARY KEY("task_id","blocked_by_task_id"),
	CONSTRAINT "task_dependencies_self_check" CHECK ("task_dependencies"."task_id" <> "task_dependencies"."blocked_by_task_id")
);
--> statement-breakpoint
CREATE TABLE "task_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"storage_key" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size" bigint NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "task_attachments_storage_key_unique" UNIQUE("storage_key"),
	CONSTRAINT "task_attachments_size_check" CHECK ("task_attachments"."size" >= 0)
);
--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_parent_fk" FOREIGN KEY ("project_id","parent_task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tags" ADD CONSTRAINT "tags_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_tags" ADD CONSTRAINT "task_tags_task_fk" FOREIGN KEY ("project_id","task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_tags" ADD CONSTRAINT "task_tags_tag_fk" FOREIGN KEY ("project_id","tag_id") REFERENCES "public"."tags"("project_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_dependencies_task_fk" FOREIGN KEY ("project_id","task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_dependencies_blocker_fk" FOREIGN KEY ("project_id","blocked_by_task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_attachments" ADD CONSTRAINT "task_attachments_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_attachments" ADD CONSTRAINT "task_attachments_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tasks_project_status_position_idx" ON "tasks" USING btree ("project_id","status","position");--> statement-breakpoint
CREATE INDEX "tasks_parent_idx" ON "tasks" USING btree ("parent_task_id");--> statement-breakpoint
CREATE INDEX "tasks_assigned_to_idx" ON "tasks" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "tasks_created_by_idx" ON "tasks" USING btree ("created_by");--> statement-breakpoint
CREATE UNIQUE INDEX "tags_project_name_uq" ON "tags" USING btree ("project_id",lower(btrim("name")));--> statement-breakpoint
CREATE INDEX "task_tags_tag_idx" ON "task_tags" USING btree ("tag_id");--> statement-breakpoint
CREATE INDEX "task_dependencies_blocker_idx" ON "task_dependencies" USING btree ("blocked_by_task_id");--> statement-breakpoint
CREATE INDEX "task_attachments_task_idx" ON "task_attachments" USING btree ("task_id");--> statement-breakpoint

-- Os prazos do seed antigo eram gravados à meia-noite UTC. A última alteração
-- é a única aproximação disponível para a conclusão dos cards legados.
WITH legacy AS (
  SELECT c.*, col.projects_id,
    CASE
      WHEN col.is_done OR lower(trim(col.name)) = 'done' THEN 'done'
      WHEN lower(trim(col.name)) IN ('review', 'in review') THEN 'review'
      WHEN lower(trim(col.name)) = 'in progress' THEN 'in_progress'
      ELSE 'todo'
    END::task_status AS status
  FROM cards c JOIN columns col ON col.id = c.column_id
)
INSERT INTO tasks (id, project_id, title, description, status, priority, created_by,
                   assigned_to, due_date, completed_at, position, comments, created_at, updated_at)
SELECT id, projects_id, title, description, status, priority, created_by,
       assigned_to, (due_date AT TIME ZONE 'UTC')::date,
       CASE WHEN status = 'done' THEN updated_at END,
       position, comments, created_at, updated_at
FROM legacy;
--> statement-breakpoint
-- Um nome legado pode aparecer em vários cards ou com capitalização diferente.
INSERT INTO tags (project_id, name, color_hex)
SELECT t.project_id, min(trim(label)), '#808080'
FROM cards c JOIN tasks t ON t.id = c.id
CROSS JOIN LATERAL unnest(c.tags) AS label
WHERE trim(label) <> ''
GROUP BY t.project_id, lower(trim(label));
--> statement-breakpoint
INSERT INTO task_tags (project_id, task_id, tag_id)
SELECT DISTINCT t.project_id, t.id, tag.id
FROM cards c JOIN tasks t ON t.id = c.id
CROSS JOIN LATERAL unnest(c.tags) AS label
JOIN tags tag ON tag.project_id = t.project_id AND lower(tag.name) = lower(trim(label));
--> statement-breakpoint
DROP TABLE "cards";--> statement-breakpoint
DROP TABLE "columns";--> statement-breakpoint

-- A data corresponde à última entrada em Done. Editar o título não deve alterá-la.
CREATE FUNCTION set_task_completed_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status <> 'done' THEN
    NEW.completed_at := NULL;
  ELSIF TG_OP = 'INSERT' OR OLD.status <> 'done' THEN
    NEW.completed_at := now();
  ELSE
    NEW.completed_at := OLD.completed_at;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER tasks_completion
BEFORE INSERT OR UPDATE OF status, completed_at ON tasks
FOR EACH ROW EXECUTE FUNCTION set_task_completed_at();
