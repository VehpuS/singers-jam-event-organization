CREATE TABLE "attendees" (
	"event_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"rsvp" text,
	"arrive_at" text,
	"leave_at" text,
	"notify_opt_ins" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"joined_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "attendees_event_id_user_id_pk" PRIMARY KEY("event_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"admin_id" text NOT NULL,
	"title" text NOT NULL,
	"date" text NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"time_zone" text NOT NULL,
	"venue" text DEFAULT '' NOT NULL,
	"theme_title" text DEFAULT '' NOT NULL,
	"theme_description" text DEFAULT '' NOT NULL,
	"setup_minutes" integer DEFAULT 15 NOT NULL,
	"warmup_minutes" integer DEFAULT 45 NOT NULL,
	"performance_minutes" integer DEFAULT 30 NOT NULL,
	"break_minutes" integer DEFAULT 15 NOT NULL,
	"jam_minutes" integer DEFAULT 90 NOT NULL,
	"lock_days_before" integer DEFAULT 7 NOT NULL,
	"applications_days_before" integer DEFAULT 7 NOT NULL,
	"waive_days_before" integer DEFAULT 2 NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"invite_token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "events_invite_token_unique" UNIQUE("invite_token")
);
--> statement-breakpoint
ALTER TABLE "attendees" ADD CONSTRAINT "attendees_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendees" ADD CONSTRAINT "attendees_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attendees_user_idx" ON "attendees" USING btree ("user_id");