CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"accountId" text NOT NULL,
	"providerId" text NOT NULL,
	"userId" text NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"idToken" text,
	"accessTokenExpiresAt" timestamp with time zone,
	"refreshTokenExpiresAt" timestamp with time zone,
	"scope" text,
	"password" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "account_policy_consents" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"policy_key" text NOT NULL,
	"policy_version" text NOT NULL,
	"policy_path" text NOT NULL,
	"source" text DEFAULT 'signup' NOT NULL,
	"accepted_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_bootstrap_state" (
	"id" integer PRIMARY KEY NOT NULL,
	"claimed_at" timestamp with time zone,
	"claimed_by" text
);
--> statement-breakpoint
CREATE TABLE "billing_webhook_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"event_type" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaboration_contributions" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"proposer_id" text NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"requested_path" text NOT NULL,
	"contribution_type" text NOT NULL,
	"requires_database_migration" boolean DEFAULT false NOT NULL,
	"state" text DEFAULT 'submitted' NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"external_code" boolean DEFAULT true NOT NULL,
	"security_review_required" boolean DEFAULT true NOT NULL,
	"source_url" text,
	"connector_manifest" jsonb,
	"scan_status" text DEFAULT 'pending' NOT NULL,
	"scan_evidence_sha256" text,
	"scan_result" jsonb,
	"staging_pr_number" integer,
	"staging_pr_url" text,
	"base_sha" text,
	"head_sha" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "collaboration_events" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text,
	"stream_key" text NOT NULL,
	"contribution_id" text,
	"sequence" integer NOT NULL,
	"event_id" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"actor_user_id" text,
	"actor_ref" text NOT NULL,
	"action" text NOT NULL,
	"subject_ref" text NOT NULL,
	"outcome" text NOT NULL,
	"policy_version" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"previous_hash" text NOT NULL,
	"event_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaboration_grants" (
	"id" text PRIMARY KEY NOT NULL,
	"collaborator_id" text NOT NULL,
	"project_id" text NOT NULL,
	"role" text NOT NULL,
	"allowed_paths" text[] NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"granted_by" text NOT NULL,
	"revoked_by" text,
	"revocation_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "collaboration_interests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"topic_id" text,
	"interest_type" text NOT NULL,
	"message" text NOT NULL,
	"consent_to_share" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'received' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaboration_migrations" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"contribution_id" text,
	"contribution_revision" integer,
	"scan_evidence_sha256" text,
	"head_sha" text,
	"base_sha" text,
	"environment" text NOT NULL,
	"status" text DEFAULT 'planned' NOT NULL,
	"migration_name" text NOT NULL,
	"sha256" text NOT NULL,
	"plan_digest" text,
	"rollback_plan" text NOT NULL,
	"requested_by" text NOT NULL,
	"authorized_by" text,
	"applied_by" text,
	"staging_merge_sha" text,
	"production_promotion_sha" text,
	"applied_at" timestamp with time zone,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaboration_oauth_states" (
	"state_hash" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaboration_projects" (
	"id" text PRIMARY KEY NOT NULL,
	"name_es" text NOT NULL,
	"staging_repo" text NOT NULL,
	"production_repo" text,
	"reachability_es" text NOT NULL,
	"default_branch" text DEFAULT 'main' NOT NULL,
	"external_contribution_paths" text[] NOT NULL,
	"security_review_required" boolean DEFAULT true NOT NULL,
	"tjg_scan_required" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'pilot' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaboration_promotions" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"contribution_id" text NOT NULL,
	"contribution_revision" integer NOT NULL,
	"scan_evidence_sha256" text NOT NULL,
	"head_sha" text NOT NULL,
	"base_sha" text NOT NULL,
	"status" text DEFAULT 'planned' NOT NULL,
	"source_sha256" text NOT NULL,
	"staging_merge_sha" text NOT NULL,
	"production_sha" text,
	"rollback_plan" text NOT NULL,
	"requested_by" text NOT NULL,
	"authorized_by" text,
	"promoted_by" text,
	"verified_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"promoted_at" timestamp with time zone,
	"verified_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "collaboration_reviews" (
	"id" text PRIMARY KEY NOT NULL,
	"contribution_id" text NOT NULL,
	"reviewer_id" text NOT NULL,
	"kind" text NOT NULL,
	"outcome" text NOT NULL,
	"feedback" text NOT NULL,
	"evidence_url" text,
	"evidence_sha256" text,
	"conflict_of_interest" boolean DEFAULT false NOT NULL,
	"revision" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaborator_cla_acceptances" (
	"id" text PRIMARY KEY NOT NULL,
	"collaborator_id" text NOT NULL,
	"version" text NOT NULL,
	"sha512" text NOT NULL,
	"accepted_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collaborators" (
	"id" text PRIMARY KEY NOT NULL,
	"did" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"github_handle" text,
	"github_user_id" text,
	"github_verification_status" text DEFAULT 'unlinked' NOT NULL,
	"cla_version" text,
	"cla_sha512" text,
	"cla_signed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"track" text NOT NULL,
	"display_name" text NOT NULL,
	"statement" text NOT NULL,
	"contribution" text NOT NULL,
	"links" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"public_display" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'submitted' NOT NULL,
	"decision_note" text,
	"decided_by" text,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_membership_events" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"membership_id" text,
	"actor_user_id" text,
	"action" text NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_memberships" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"application_id" text NOT NULL,
	"track" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"accepted_by" text,
	"revocation_reason" text,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "encyclopedia_private_content" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"content_markdown" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"access_tier" text DEFAULT 'individual' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"source_url" text,
	"license" text DEFAULT 'TAMV-PRIVATE-CONTENT-DRAFT' NOT NULL,
	"rights_confirmed" boolean DEFAULT false NOT NULL,
	"rights_confirmed_by" text,
	"rights_confirmed_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "github_webhook_events" (
	"delivery_id" text PRIMARY KEY NOT NULL,
	"event_name" text NOT NULL,
	"repository_full_name" text NOT NULL,
	"action" text NOT NULL,
	"payload_sha256" text NOT NULL,
	"status" text DEFAULT 'received' NOT NULL,
	"error_code" text,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "hcu_atoms" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text DEFAULT 'system' NOT NULL,
	"domain_id" text NOT NULL,
	"name_es" text NOT NULL,
	"name_en" text NOT NULL,
	"description_es" text NOT NULL,
	"description_en" text NOT NULL,
	"influence_x" real NOT NULL,
	"risk_y" real NOT NULL,
	"evidence_z" real NOT NULL,
	"tri" text,
	"role_code" text,
	"is_provisional" boolean DEFAULT true NOT NULL,
	"is_quarantined" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'private' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hcu_domains" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text DEFAULT 'system' NOT NULL,
	"name_es" text NOT NULL,
	"name_en" text NOT NULL,
	"description_es" text NOT NULL,
	"description_en" text NOT NULL,
	"sort_order" integer NOT NULL,
	"visibility" text DEFAULT 'public' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hcu_hyperedges" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"source_atom_ids" text[] NOT NULL,
	"target_atom_ids" text[] NOT NULL,
	"weight" real NOT NULL,
	"sign" smallint DEFAULT 1 NOT NULL,
	"delay_years" smallint DEFAULT 0 NOT NULL,
	"tqaf_level" text,
	"evidence_status" text DEFAULT 'hypothesis' NOT NULL,
	"source_title" text,
	"source_url" text,
	"visibility" text DEFAULT 'private' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hcu_run_reservations" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hcu_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"scenario" text NOT NULL,
	"seed" integer NOT NULL,
	"start_year" integer NOT NULL,
	"end_year" integer NOT NULL,
	"input_hash" text NOT NULL,
	"output_hash" text NOT NULL,
	"model_version" text NOT NULL,
	"output" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hcu_shocks" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"atom_id" text NOT NULL,
	"year" integer NOT NULL,
	"intensity" real NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lgs_audit_events" (
	"sequence" integer PRIMARY KEY NOT NULL,
	"event_id" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"actor_user_id" text NOT NULL,
	"actor_ref" text NOT NULL,
	"action" text NOT NULL,
	"subject_ref" text NOT NULL,
	"outcome" text NOT NULL,
	"policy_version" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"previous_hash" text NOT NULL,
	"event_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "member_course_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"course_slug" text NOT NULL,
	"module_id" text NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membership_subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"plan_id" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"amount_mxn" integer NOT NULL,
	"currency" text DEFAULT 'mxn' NOT NULL,
	"business_name" text,
	"business_website" text,
	"terms_version" text NOT NULL,
	"terms_accepted_at" timestamp with time zone NOT NULL,
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	"stripe_checkout_session_id" text,
	"stripe_checkout_url" text,
	"current_period_start" timestamp with time zone,
	"current_period_end" timestamp with time zone,
	"cancel_at_period_end" boolean DEFAULT false NOT NULL,
	"stripe_event_created" integer DEFAULT 0 NOT NULL,
	"stripe_checkout_event_created" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orcid_api_events" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"orcid" text,
	"operation" text NOT NULL,
	"status" text NOT NULL,
	"http_status" integer,
	"put_code" text,
	"proposal_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orcid_coauthor_invitations" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"owner_user_id" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"token_hash" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"orcid" text,
	"expires_at" timestamp with time zone NOT NULL,
	"authenticated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orcid_connections" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"orcid" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"token_type" text DEFAULT 'bearer' NOT NULL,
	"scope" text NOT NULL,
	"access_token_ciphertext" text,
	"refresh_token_ciphertext" text,
	"access_token_expires_at" timestamp with time zone,
	"encryption_key_version" integer DEFAULT 1 NOT NULL,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_verified_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"revocation_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orcid_oauth_states" (
	"state_hash" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orcid_work_syncs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"connection_id" text NOT NULL,
	"proposal_id" text NOT NULL,
	"orcid" text NOT NULL,
	"put_code" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"visibility" text,
	"last_http_status" integer,
	"last_error" text,
	"last_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_appeals" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"proposal_id" text NOT NULL,
	"reason" text NOT NULL,
	"status" text DEFAULT 'received' NOT NULL,
	"resolution_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "proposal_events" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"proposal_id" text NOT NULL,
	"action" text NOT NULL,
	"from_status" text,
	"to_status" text,
	"detail" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"previous_hash" text,
	"event_hash" text,
	"canonical_payload" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_evidence" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"proposal_id" text NOT NULL,
	"label" text NOT NULL,
	"kind" text NOT NULL,
	"url" text NOT NULL,
	"description" text,
	"sha256" text,
	"version" integer DEFAULT 1 NOT NULL,
	"license" text,
	"visibility" text DEFAULT 'private' NOT NULL,
	"verification_status" text DEFAULT 'unverified' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_reviews" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"proposal_id" text NOT NULL,
	"outcome" text NOT NULL,
	"feedback" text NOT NULL,
	"conflict_of_interest" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "research_identity_sequences" (
	"year" integer PRIMARY KEY NOT NULL,
	"next_number" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "research_projects" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text DEFAULT 'system' NOT NULL,
	"slug" text NOT NULL,
	"category" text NOT NULL,
	"title_es" text NOT NULL,
	"title_en" text NOT NULL,
	"subtitle_es" text NOT NULL,
	"subtitle_en" text NOT NULL,
	"description_es" text NOT NULL,
	"description_en" text NOT NULL,
	"maturity" text NOT NULL,
	"limits_es" text NOT NULL,
	"limits_en" text NOT NULL,
	"source_url" text,
	"source_commit" text,
	"license" text,
	"verification_status" text DEFAULT 'unverified' NOT NULL,
	"visibility" text DEFAULT 'public' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "research_proposals" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"topic_id" text,
	"title" text NOT NULL,
	"abstract" text NOT NULL,
	"proposal_type" text DEFAULT 'article' NOT NULL,
	"status" text DEFAULT 'received' NOT NULL,
	"visibility" text DEFAULT 'private' NOT NULL,
	"share_consent" boolean DEFAULT false NOT NULL,
	"license" text,
	"source_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "research_topics" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"slug" text NOT NULL,
	"area" text NOT NULL,
	"title_es" text NOT NULL,
	"title_en" text NOT NULL,
	"question_es" text NOT NULL,
	"question_en" text NOT NULL,
	"contributors_es" text NOT NULL,
	"contributors_en" text NOT NULL,
	"format_es" text NOT NULL,
	"format_en" text NOT NULL,
	"modes" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "researcher_profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"public_name" text NOT NULL,
	"role_code" text,
	"tri" text,
	"orcid" text,
	"isni" text,
	"affiliation" text,
	"research_lines" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"verification_status" text DEFAULT 'declared' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"ipAddress" text,
	"userAgent" text,
	"userId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tqaf_assessments" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"proposal_id" text NOT NULL,
	"criterion_code" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"rationale" text,
	"evidence_url" text,
	"reviewer_id" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"emailVerified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" text DEFAULT 'member' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now(),
	"updatedAt" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_policy_consents" ADD CONSTRAINT "account_policy_consents_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_contributions" ADD CONSTRAINT "collaboration_contributions_project_id_collaboration_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."collaboration_projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_contributions" ADD CONSTRAINT "collaboration_contributions_proposer_id_collaborators_id_fk" FOREIGN KEY ("proposer_id") REFERENCES "public"."collaborators"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_events" ADD CONSTRAINT "collaboration_events_project_id_collaboration_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."collaboration_projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_events" ADD CONSTRAINT "collaboration_events_contribution_id_collaboration_contributions_id_fk" FOREIGN KEY ("contribution_id") REFERENCES "public"."collaboration_contributions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_events" ADD CONSTRAINT "collaboration_events_actor_user_id_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_grants" ADD CONSTRAINT "collaboration_grants_collaborator_id_collaborators_id_fk" FOREIGN KEY ("collaborator_id") REFERENCES "public"."collaborators"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_grants" ADD CONSTRAINT "collaboration_grants_project_id_collaboration_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."collaboration_projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_grants" ADD CONSTRAINT "collaboration_grants_granted_by_user_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_grants" ADD CONSTRAINT "collaboration_grants_revoked_by_user_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_migrations" ADD CONSTRAINT "collaboration_migrations_project_id_collaboration_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."collaboration_projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_migrations" ADD CONSTRAINT "collaboration_migrations_contribution_id_collaboration_contributions_id_fk" FOREIGN KEY ("contribution_id") REFERENCES "public"."collaboration_contributions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_migrations" ADD CONSTRAINT "collaboration_migrations_requested_by_user_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_migrations" ADD CONSTRAINT "collaboration_migrations_authorized_by_user_id_fk" FOREIGN KEY ("authorized_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_migrations" ADD CONSTRAINT "collaboration_migrations_applied_by_user_id_fk" FOREIGN KEY ("applied_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_oauth_states" ADD CONSTRAINT "collaboration_oauth_states_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_promotions" ADD CONSTRAINT "collaboration_promotions_project_id_collaboration_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."collaboration_projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_promotions" ADD CONSTRAINT "collaboration_promotions_contribution_id_collaboration_contributions_id_fk" FOREIGN KEY ("contribution_id") REFERENCES "public"."collaboration_contributions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_promotions" ADD CONSTRAINT "collaboration_promotions_requested_by_user_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_promotions" ADD CONSTRAINT "collaboration_promotions_authorized_by_user_id_fk" FOREIGN KEY ("authorized_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_promotions" ADD CONSTRAINT "collaboration_promotions_promoted_by_user_id_fk" FOREIGN KEY ("promoted_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_promotions" ADD CONSTRAINT "collaboration_promotions_verified_by_user_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_reviews" ADD CONSTRAINT "collaboration_reviews_contribution_id_collaboration_contributions_id_fk" FOREIGN KEY ("contribution_id") REFERENCES "public"."collaboration_contributions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaboration_reviews" ADD CONSTRAINT "collaboration_reviews_reviewer_id_collaborators_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."collaborators"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaborator_cla_acceptances" ADD CONSTRAINT "collaborator_cla_acceptances_collaborator_id_collaborators_id_fk" FOREIGN KEY ("collaborator_id") REFERENCES "public"."collaborators"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collaborators" ADD CONSTRAINT "collaborators_id_user_id_fk" FOREIGN KEY ("id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_applications" ADD CONSTRAINT "community_applications_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_applications" ADD CONSTRAINT "community_applications_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_membership_events" ADD CONSTRAINT "community_membership_events_application_id_community_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."community_applications"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_membership_events" ADD CONSTRAINT "community_membership_events_membership_id_community_memberships_id_fk" FOREIGN KEY ("membership_id") REFERENCES "public"."community_memberships"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_membership_events" ADD CONSTRAINT "community_membership_events_actor_user_id_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD CONSTRAINT "community_memberships_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD CONSTRAINT "community_memberships_application_id_community_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."community_applications"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD CONSTRAINT "community_memberships_accepted_by_user_id_fk" FOREIGN KEY ("accepted_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "encyclopedia_private_content" ADD CONSTRAINT "encyclopedia_private_content_rights_confirmed_by_user_id_fk" FOREIGN KEY ("rights_confirmed_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "encyclopedia_private_content" ADD CONSTRAINT "encyclopedia_private_content_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hcu_run_reservations" ADD CONSTRAINT "hcu_run_reservations_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lgs_audit_events" ADD CONSTRAINT "lgs_audit_events_actor_user_id_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member_course_progress" ADD CONSTRAINT "member_course_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membership_subscriptions" ADD CONSTRAINT "membership_subscriptions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_api_events" ADD CONSTRAINT "orcid_api_events_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_coauthor_invitations" ADD CONSTRAINT "orcid_coauthor_invitations_proposal_id_research_proposals_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."research_proposals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_coauthor_invitations" ADD CONSTRAINT "orcid_coauthor_invitations_owner_user_id_user_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_connections" ADD CONSTRAINT "orcid_connections_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_oauth_states" ADD CONSTRAINT "orcid_oauth_states_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_work_syncs" ADD CONSTRAINT "orcid_work_syncs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_work_syncs" ADD CONSTRAINT "orcid_work_syncs_connection_id_orcid_connections_id_fk" FOREIGN KEY ("connection_id") REFERENCES "public"."orcid_connections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orcid_work_syncs" ADD CONSTRAINT "orcid_work_syncs_proposal_id_research_proposals_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."research_proposals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "account_policy_consents_user_policy_version_uq" ON "account_policy_consents" USING btree ("user_id","policy_key","policy_version");--> statement-breakpoint
CREATE INDEX "account_policy_consents_user_accepted_idx" ON "account_policy_consents" USING btree ("user_id","accepted_at");--> statement-breakpoint
CREATE INDEX "collaboration_contributions_project_state_idx" ON "collaboration_contributions" USING btree ("project_id","state");--> statement-breakpoint
CREATE INDEX "collaboration_contributions_proposer_idx" ON "collaboration_contributions" USING btree ("proposer_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_contributions_project_pr_uq" ON "collaboration_contributions" USING btree ("project_id","staging_pr_number") WHERE "collaboration_contributions"."staging_pr_number" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_events_stream_sequence_uq" ON "collaboration_events" USING btree ("stream_key","sequence");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_events_event_id_uq" ON "collaboration_events" USING btree ("event_id");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_events_event_hash_uq" ON "collaboration_events" USING btree ("event_hash");--> statement-breakpoint
CREATE INDEX "collaboration_events_project_occurred_idx" ON "collaboration_events" USING btree ("project_id","occurred_at");--> statement-breakpoint
CREATE INDEX "collaboration_events_contribution_sequence_idx" ON "collaboration_events" USING btree ("contribution_id","sequence");--> statement-breakpoint
CREATE INDEX "collaboration_grants_collaborator_idx" ON "collaboration_grants" USING btree ("collaborator_id","status");--> statement-breakpoint
CREATE INDEX "collaboration_grants_project_idx" ON "collaboration_grants" USING btree ("project_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_migrations_identity_uq" ON "collaboration_migrations" USING btree ("project_id","environment","migration_name","sha256") WHERE "collaboration_migrations"."status" IN ('planned', 'authorized', 'applied', 'verified');--> statement-breakpoint
CREATE INDEX "collaboration_migrations_project_status_idx" ON "collaboration_migrations" USING btree ("project_id","status");--> statement-breakpoint
CREATE INDEX "collaboration_oauth_states_expiry_idx" ON "collaboration_oauth_states" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_projects_staging_repo_uq" ON "collaboration_projects" USING btree ("staging_repo");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_promotions_contribution_uq" ON "collaboration_promotions" USING btree ("contribution_id") WHERE "collaboration_promotions"."status" IN ('planned', 'authorized', 'promoted');--> statement-breakpoint
CREATE INDEX "collaboration_promotions_project_status_idx" ON "collaboration_promotions" USING btree ("project_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "collaboration_reviews_revision_reviewer_kind_uq" ON "collaboration_reviews" USING btree ("contribution_id","revision","kind","reviewer_id");--> statement-breakpoint
CREATE INDEX "collaboration_reviews_contribution_idx" ON "collaboration_reviews" USING btree ("contribution_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "collaborator_cla_acceptances_id_uq" ON "collaborator_cla_acceptances" USING btree ("id");--> statement-breakpoint
CREATE INDEX "collaborator_cla_acceptances_collaborator_idx" ON "collaborator_cla_acceptances" USING btree ("collaborator_id","accepted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "collaborators_did_uq" ON "collaborators" USING btree ("did");--> statement-breakpoint
CREATE UNIQUE INDEX "collaborators_github_handle_uq" ON "collaborators" USING btree ("github_handle");--> statement-breakpoint
CREATE UNIQUE INDEX "collaborators_github_user_id_uq" ON "collaborators" USING btree ("github_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "community_applications_open_track_uq" ON "community_applications" USING btree ("user_id","track") WHERE "community_applications"."status" IN ('submitted', 'under_review');--> statement-breakpoint
CREATE INDEX "community_applications_user_created_idx" ON "community_applications" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "community_applications_queue_idx" ON "community_applications" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "community_membership_events_application_idx" ON "community_membership_events" USING btree ("application_id","created_at");--> statement-breakpoint
CREATE INDEX "community_membership_events_actor_idx" ON "community_membership_events" USING btree ("actor_user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "community_memberships_application_uq" ON "community_memberships" USING btree ("application_id");--> statement-breakpoint
CREATE UNIQUE INDEX "community_memberships_live_track_uq" ON "community_memberships" USING btree ("user_id","track") WHERE "community_memberships"."status" IN ('active', 'suspended');--> statement-breakpoint
CREATE INDEX "community_memberships_status_accepted_idx" ON "community_memberships" USING btree ("status","accepted_at");--> statement-breakpoint
CREATE INDEX "encyclopedia_private_status_tier_idx" ON "encyclopedia_private_content" USING btree ("status","access_tier","published_at");--> statement-breakpoint
CREATE INDEX "encyclopedia_private_updated_idx" ON "encyclopedia_private_content" USING btree ("updated_at");--> statement-breakpoint
CREATE INDEX "github_webhook_events_repository_idx" ON "github_webhook_events" USING btree ("repository_full_name","received_at");--> statement-breakpoint
CREATE INDEX "hcu_run_reservations_user_expiry_idx" ON "hcu_run_reservations" USING btree ("user_id","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "lgs_audit_events_event_id_uq" ON "lgs_audit_events" USING btree ("event_id");--> statement-breakpoint
CREATE UNIQUE INDEX "lgs_audit_events_event_hash_uq" ON "lgs_audit_events" USING btree ("event_hash");--> statement-breakpoint
CREATE INDEX "lgs_audit_events_occurred_at_idx" ON "lgs_audit_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "lgs_audit_events_actor_idx" ON "lgs_audit_events" USING btree ("actor_user_id","occurred_at");--> statement-breakpoint
CREATE INDEX "orcid_api_events_user_created_idx" ON "orcid_api_events" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "orcid_api_events_operation_created_idx" ON "orcid_api_events" USING btree ("operation","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "orcid_coauthor_invitations_token_uq" ON "orcid_coauthor_invitations" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "orcid_coauthor_invitations_proposal_idx" ON "orcid_coauthor_invitations" USING btree ("proposal_id","created_at");--> statement-breakpoint
CREATE INDEX "orcid_coauthor_invitations_status_idx" ON "orcid_coauthor_invitations" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "orcid_connections_active_user_uq" ON "orcid_connections" USING btree ("user_id") WHERE "orcid_connections"."status" = 'active';--> statement-breakpoint
CREATE UNIQUE INDEX "orcid_connections_active_orcid_uq" ON "orcid_connections" USING btree ("orcid") WHERE "orcid_connections"."status" = 'active';--> statement-breakpoint
CREATE INDEX "orcid_connections_user_created_idx" ON "orcid_connections" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "orcid_connections_status_idx" ON "orcid_connections" USING btree ("status");--> statement-breakpoint
CREATE INDEX "orcid_oauth_states_expiry_idx" ON "orcid_oauth_states" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "orcid_work_syncs_proposal_connection_uq" ON "orcid_work_syncs" USING btree ("proposal_id","connection_id");--> statement-breakpoint
CREATE INDEX "orcid_work_syncs_user_created_idx" ON "orcid_work_syncs" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "orcid_work_syncs_put_code_idx" ON "orcid_work_syncs" USING btree ("put_code");