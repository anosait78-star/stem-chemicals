import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_products_nutrients_element" AS ENUM('N', 'P', 'K', 'S', 'Ca', 'Mg', 'Zn', 'Fe', 'Mn', 'B');
  CREATE TYPE "public"."enum_products_element_groups" AS ENUM('N', 'P', 'K', 'micro');
  CREATE TYPE "public"."enum_products_methods" AS ENUM('soil', 'foliar', 'drip');
  CREATE TYPE "public"."enum_products_stages" AS ENUM('planting', 'growth', 'flowering', 'fruiting');
  CREATE TYPE "public"."enum_products_storage" AS ENUM('dry', 'sun', 'stack', 'away', 'kids', 'oxid', 'freeze');
  CREATE TYPE "public"."enum_products_form" AS ENUM('granular', 'powder', 'liquid');
  CREATE TYPE "public"."enum_products_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__products_v_version_nutrients_element" AS ENUM('N', 'P', 'K', 'S', 'Ca', 'Mg', 'Zn', 'Fe', 'Mn', 'B');
  CREATE TYPE "public"."enum__products_v_version_element_groups" AS ENUM('N', 'P', 'K', 'micro');
  CREATE TYPE "public"."enum__products_v_version_methods" AS ENUM('soil', 'foliar', 'drip');
  CREATE TYPE "public"."enum__products_v_version_stages" AS ENUM('planting', 'growth', 'flowering', 'fruiting');
  CREATE TYPE "public"."enum__products_v_version_storage" AS ENUM('dry', 'sun', 'stack', 'away', 'kids', 'oxid', 'freeze');
  CREATE TYPE "public"."enum__products_v_version_form" AS ENUM('granular', 'powder', 'liquid');
  CREATE TYPE "public"."enum__products_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__products_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_crops_needs_element" AS ENUM('N', 'P', 'K', 'S', 'Ca', 'Mg', 'Zn', 'Fe', 'Mn', 'B');
  CREATE TYPE "public"."enum_crops_needs_level" AS ENUM('1', '2', '3');
  CREATE TYPE "public"."enum_crops_schedule_stage" AS ENUM('planting', 'growth', 'flowering', 'fruiting');
  CREATE TYPE "public"."enum_crops_icon" AS ENUM('wheat', 'corn', 'rice', 'cotton', 'potato', 'tomato', 'citrus', 'grape', 'beet');
  CREATE TYPE "public"."enum_crops_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__crops_v_version_needs_element" AS ENUM('N', 'P', 'K', 'S', 'Ca', 'Mg', 'Zn', 'Fe', 'Mn', 'B');
  CREATE TYPE "public"."enum__crops_v_version_needs_level" AS ENUM('1', '2', '3');
  CREATE TYPE "public"."enum__crops_v_version_schedule_stage" AS ENUM('planting', 'growth', 'flowering', 'fruiting');
  CREATE TYPE "public"."enum__crops_v_version_icon" AS ENUM('wheat', 'corn', 'rice', 'cotton', 'potato', 'tomato', 'citrus', 'grape', 'beet');
  CREATE TYPE "public"."enum__crops_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__crops_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_deficiencies_element" AS ENUM('N', 'P', 'K', 'S', 'Ca', 'Mg', 'Zn', 'Fe', 'Mn', 'B');
  CREATE TYPE "public"."enum_deficiencies_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__deficiencies_v_version_element" AS ENUM('N', 'P', 'K', 'S', 'Ca', 'Mg', 'Zn', 'Fe', 'Mn', 'B');
  CREATE TYPE "public"."enum__deficiencies_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__deficiencies_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_posts_kind" AS ENUM('article', 'news');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_kind" AS ENUM('article', 'news');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_applications_status" AS ENUM('new', 'review', 'accepted', 'rejected');
  CREATE TYPE "public"."enum_applications_type" AS ENUM('distributor', 'agent');
  CREATE TYPE "public"."enum_applications_governorate" AS ENUM('cairo', 'giza', 'alex', 'qalyubia', 'sharqia', 'dakahlia', 'gharbia', 'monufia', 'kafr', 'beheira', 'damietta', 'portsaid', 'ismailia', 'suez', 'faiyum', 'benisuef', 'minya', 'asyut', 'sohag', 'qena', 'luxor', 'aswan', 'redsea', 'newvalley', 'matrouh', 'northsinai', 'southsinai');
  CREATE TYPE "public"."enum_applications_has_warehouse" AS ENUM('yes', 'no');
  CREATE TYPE "public"."enum_messages_kind" AS ENUM('contact', 'quote');
  CREATE TYPE "public"."enum_messages_governorate" AS ENUM('cairo', 'giza', 'alex', 'qalyubia', 'sharqia', 'dakahlia', 'gharbia', 'monufia', 'kafr', 'beheira', 'damietta', 'portsaid', 'ismailia', 'suez', 'faiyum', 'benisuef', 'minya', 'asyut', 'sohag', 'qena', 'luxor', 'aswan', 'redsea', 'newvalley', 'matrouh', 'northsinai', 'southsinai');
  CREATE TYPE "public"."enum_distributors_type" AS ENUM('distributor', 'agent');
  CREATE TYPE "public"."enum_distributors_governorate" AS ENUM('cairo', 'giza', 'alex', 'qalyubia', 'sharqia', 'dakahlia', 'gharbia', 'monufia', 'kafr', 'beheira', 'damietta', 'portsaid', 'ismailia', 'suez', 'faiyum', 'benisuef', 'minya', 'asyut', 'sohag', 'qena', 'luxor', 'aswan', 'redsea', 'newvalley', 'matrouh', 'northsinai', 'southsinai');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'sales', 'agronomist');
  CREATE TYPE "public"."enum_site_settings_about_production_lines_icon" AS ENUM('layers', 'flask', 'drop', 'package');
  CREATE TABLE "products_nutrients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"element" "enum_products_nutrients_element",
  	"percent" numeric
  );
  
  CREATE TABLE "products_element_groups" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_element_groups",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_methods" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_methods",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_stages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_stages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_usage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_usage_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "products_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_features_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "products_storage" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_storage",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"order" numeric DEFAULT 100,
  	"color" varchar DEFAULT '#1F7A3A',
  	"featured" boolean DEFAULT false,
  	"demo" boolean DEFAULT false,
  	"grade" varchar,
  	"image_id" integer,
  	"form" "enum_products_form",
  	"leaflet_id" integer,
  	"sds_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_products_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "products_locales" (
  	"name" varchar,
  	"description" varchar,
  	"packaging" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "products_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"crops_id" integer
  );
  
  CREATE TABLE "_products_v_version_nutrients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"element" "enum__products_v_version_nutrients_element",
  	"percent" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_element_groups" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__products_v_version_element_groups",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_products_v_version_methods" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__products_v_version_methods",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_products_v_version_stages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__products_v_version_stages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_products_v_version_usage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_usage_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v_version_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_features_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v_version_storage" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__products_v_version_storage",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_products_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_order" numeric DEFAULT 100,
  	"version_color" varchar DEFAULT '#1F7A3A',
  	"version_featured" boolean DEFAULT false,
  	"version_demo" boolean DEFAULT false,
  	"version_grade" varchar,
  	"version_image_id" integer,
  	"version_form" "enum__products_v_version_form",
  	"version_leaflet_id" integer,
  	"version_sds_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__products_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__products_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_products_v_locales" (
  	"version_name" varchar,
  	"version_description" varchar,
  	"version_packaging" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"crops_id" integer
  );
  
  CREATE TABLE "crops_needs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"element" "enum_crops_needs_element",
  	"level" "enum_crops_needs_level"
  );
  
  CREATE TABLE "crops_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stage" "enum_crops_schedule_stage"
  );
  
  CREATE TABLE "crops_schedule_locales" (
  	"title" varchar,
  	"instructions" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "crops" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"order" numeric DEFAULT 100,
  	"icon" "enum_crops_icon",
  	"color" varchar DEFAULT '#1F7A3A',
  	"reviewed" boolean DEFAULT false,
  	"demo" boolean DEFAULT false,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_crops_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "crops_locales" (
  	"name" varchar,
  	"season" varchar,
  	"intro" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "crops_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"deficiencies_id" integer
  );
  
  CREATE TABLE "_crops_v_version_needs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"element" "enum__crops_v_version_needs_element",
  	"level" "enum__crops_v_version_needs_level",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crops_v_version_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"stage" "enum__crops_v_version_schedule_stage",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crops_v_version_schedule_locales" (
  	"title" varchar,
  	"instructions" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_crops_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_order" numeric DEFAULT 100,
  	"version_icon" "enum__crops_v_version_icon",
  	"version_color" varchar DEFAULT '#1F7A3A',
  	"version_reviewed" boolean DEFAULT false,
  	"version_demo" boolean DEFAULT false,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__crops_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__crops_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_crops_v_locales" (
  	"version_name" varchar,
  	"version_season" varchar,
  	"version_intro" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_crops_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"deficiencies_id" integer
  );
  
  CREATE TABLE "deficiencies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"order" numeric DEFAULT 100,
  	"reviewed" boolean DEFAULT false,
  	"demo" boolean DEFAULT false,
  	"element" "enum_deficiencies_element",
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_deficiencies_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "deficiencies_locales" (
  	"title" varchar,
  	"symptoms" varchar,
  	"treatment" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "deficiencies_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer
  );
  
  CREATE TABLE "_deficiencies_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_order" numeric DEFAULT 100,
  	"version_reviewed" boolean DEFAULT false,
  	"version_demo" boolean DEFAULT false,
  	"version_element" "enum__deficiencies_v_version_element",
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__deficiencies_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__deficiencies_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_deficiencies_v_locales" (
  	"version_title" varchar,
  	"version_symptoms" varchar,
  	"version_treatment" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_deficiencies_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"published_at" timestamp(3) with time zone,
  	"demo" boolean DEFAULT false,
  	"kind" "enum_posts_kind" DEFAULT 'article',
  	"review_notes" varchar,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "posts_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"content" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"crops_id" integer
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_demo" boolean DEFAULT false,
  	"version_kind" "enum__posts_v_version_kind" DEFAULT 'article',
  	"version_review_notes" varchar,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__posts_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_v_locales" (
  	"version_title" varchar,
  	"version_excerpt" varchar,
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"crops_id" integer
  );
  
  CREATE TABLE "certificates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" numeric DEFAULT 100,
  	"demo" boolean DEFAULT false,
  	"code" varchar NOT NULL,
  	"edition" varchar,
  	"valid_until" timestamp(3) with time zone,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "certificates_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"benefit" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "applications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_applications_status" DEFAULT 'new' NOT NULL,
  	"reference" varchar,
  	"internal_notes" varchar,
  	"full_name" varchar NOT NULL,
  	"company" varchar NOT NULL,
  	"type" "enum_applications_type" NOT NULL,
  	"governorate" "enum_applications_governorate" NOT NULL,
  	"city" varchar NOT NULL,
  	"address" varchar NOT NULL,
  	"mobile" varchar NOT NULL,
  	"email" varchar,
  	"years_of_experience" numeric,
  	"monthly_tons" numeric,
  	"has_warehouse" "enum_applications_has_warehouse",
  	"commercial_register_id" integer,
  	"tax_card_id" integer,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "applications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer
  );
  
  CREATE TABLE "messages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"handled" boolean DEFAULT false,
  	"kind" "enum_messages_kind" NOT NULL,
  	"name" varchar NOT NULL,
  	"mobile" varchar NOT NULL,
  	"email" varchar,
  	"subject" varchar,
  	"message" varchar,
  	"product_id" integer,
  	"tons" numeric,
  	"governorate" "enum_messages_governorate",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "distributors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT false,
  	"demo" boolean DEFAULT false,
  	"application_id" integer,
  	"type" "enum_distributors_type" NOT NULL,
  	"governorate" "enum_distributors_governorate" NOT NULL,
  	"phone" varchar NOT NULL,
  	"whatsapp" varchar,
  	"location_lat" numeric,
  	"location_lng" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "distributors_locales" (
  	"name" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"address" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"original_name" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'sales' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"crops_id" integer,
  	"deficiencies_id" integer,
  	"posts_id" integer,
  	"certificates_id" integer,
  	"applications_id" integer,
  	"messages_id" integer,
  	"distributors_id" integer,
  	"documents_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_about_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_about_story_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_about_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric NOT NULL
  );
  
  CREATE TABLE "site_settings_about_timeline_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_about_production_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"capacity" numeric NOT NULL,
  	"icon" "enum_site_settings_about_production_lines_icon" NOT NULL
  );
  
  CREATE TABLE "site_settings_about_production_lines_locales" (
  	"name" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"phone" varchar NOT NULL,
  	"hotline" varchar,
  	"whatsapp" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"sales_email" varchar,
  	"location_lat" numeric,
  	"location_lng" numeric,
  	"social_facebook" varchar,
  	"social_instagram" varchar,
  	"social_youtube" varchar,
  	"social_linkedin" varchar,
  	"stats_founded" numeric NOT NULL,
  	"stats_years" numeric NOT NULL,
  	"stats_capacity" numeric NOT NULL,
  	"stats_governorates" numeric NOT NULL,
  	"google_verification" varchar,
  	"analytics_id" varchar,
  	"about_story_image_id" integer,
  	"about_chairman_photo_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_locales" (
  	"address" varchar NOT NULL,
  	"hours" varchar,
  	"about_story_title" varchar,
  	"about_vision" varchar,
  	"about_mission" varchar,
  	"about_chairman_name" varchar,
  	"about_chairman_title" varchar,
  	"about_chairman_message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "products_nutrients" ADD CONSTRAINT "products_nutrients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_element_groups" ADD CONSTRAINT "products_element_groups_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_methods" ADD CONSTRAINT "products_methods_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_stages" ADD CONSTRAINT "products_stages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_usage" ADD CONSTRAINT "products_usage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_usage_locales" ADD CONSTRAINT "products_usage_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_usage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_features" ADD CONSTRAINT "products_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_features_locales" ADD CONSTRAINT "products_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_storage" ADD CONSTRAINT "products_storage_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_leaflet_id_media_id_fk" FOREIGN KEY ("leaflet_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_sds_id_media_id_fk" FOREIGN KEY ("sds_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_crops_fk" FOREIGN KEY ("crops_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_nutrients" ADD CONSTRAINT "_products_v_version_nutrients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_element_groups" ADD CONSTRAINT "_products_v_version_element_groups_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_methods" ADD CONSTRAINT "_products_v_version_methods_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_stages" ADD CONSTRAINT "_products_v_version_stages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_usage" ADD CONSTRAINT "_products_v_version_usage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_usage_locales" ADD CONSTRAINT "_products_v_version_usage_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_usage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_features" ADD CONSTRAINT "_products_v_version_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_features_locales" ADD CONSTRAINT "_products_v_version_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_storage" ADD CONSTRAINT "_products_v_version_storage_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_parent_id_products_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_leaflet_id_media_id_fk" FOREIGN KEY ("version_leaflet_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_sds_id_media_id_fk" FOREIGN KEY ("version_sds_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_crops_fk" FOREIGN KEY ("crops_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops_needs" ADD CONSTRAINT "crops_needs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops_schedule" ADD CONSTRAINT "crops_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops_schedule_locales" ADD CONSTRAINT "crops_schedule_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crops_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops" ADD CONSTRAINT "crops_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "crops_locales" ADD CONSTRAINT "crops_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "crops_locales" ADD CONSTRAINT "crops_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops_rels" ADD CONSTRAINT "crops_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops_rels" ADD CONSTRAINT "crops_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crops_rels" ADD CONSTRAINT "crops_rels_deficiencies_fk" FOREIGN KEY ("deficiencies_id") REFERENCES "public"."deficiencies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v_version_needs" ADD CONSTRAINT "_crops_v_version_needs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crops_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v_version_schedule" ADD CONSTRAINT "_crops_v_version_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crops_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v_version_schedule_locales" ADD CONSTRAINT "_crops_v_version_schedule_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crops_v_version_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v" ADD CONSTRAINT "_crops_v_parent_id_crops_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."crops"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_crops_v" ADD CONSTRAINT "_crops_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_crops_v_locales" ADD CONSTRAINT "_crops_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_crops_v_locales" ADD CONSTRAINT "_crops_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crops_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v_rels" ADD CONSTRAINT "_crops_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_crops_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v_rels" ADD CONSTRAINT "_crops_v_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crops_v_rels" ADD CONSTRAINT "_crops_v_rels_deficiencies_fk" FOREIGN KEY ("deficiencies_id") REFERENCES "public"."deficiencies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "deficiencies" ADD CONSTRAINT "deficiencies_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "deficiencies_locales" ADD CONSTRAINT "deficiencies_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "deficiencies_locales" ADD CONSTRAINT "deficiencies_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."deficiencies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "deficiencies_rels" ADD CONSTRAINT "deficiencies_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."deficiencies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "deficiencies_rels" ADD CONSTRAINT "deficiencies_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_deficiencies_v" ADD CONSTRAINT "_deficiencies_v_parent_id_deficiencies_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."deficiencies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_deficiencies_v" ADD CONSTRAINT "_deficiencies_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_deficiencies_v_locales" ADD CONSTRAINT "_deficiencies_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_deficiencies_v_locales" ADD CONSTRAINT "_deficiencies_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_deficiencies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_deficiencies_v_rels" ADD CONSTRAINT "_deficiencies_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_deficiencies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_deficiencies_v_rels" ADD CONSTRAINT "_deficiencies_v_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_crops_fk" FOREIGN KEY ("crops_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_crops_fk" FOREIGN KEY ("crops_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "certificates" ADD CONSTRAINT "certificates_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "certificates_locales" ADD CONSTRAINT "certificates_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."certificates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications" ADD CONSTRAINT "applications_commercial_register_id_documents_id_fk" FOREIGN KEY ("commercial_register_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "applications" ADD CONSTRAINT "applications_tax_card_id_documents_id_fk" FOREIGN KEY ("tax_card_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "applications_rels" ADD CONSTRAINT "applications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_rels" ADD CONSTRAINT "applications_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "messages" ADD CONSTRAINT "messages_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "distributors" ADD CONSTRAINT "distributors_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "distributors_locales" ADD CONSTRAINT "distributors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."distributors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_crops_fk" FOREIGN KEY ("crops_id") REFERENCES "public"."crops"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_deficiencies_fk" FOREIGN KEY ("deficiencies_id") REFERENCES "public"."deficiencies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_certificates_fk" FOREIGN KEY ("certificates_id") REFERENCES "public"."certificates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_applications_fk" FOREIGN KEY ("applications_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_messages_fk" FOREIGN KEY ("messages_id") REFERENCES "public"."messages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_distributors_fk" FOREIGN KEY ("distributors_id") REFERENCES "public"."distributors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_about_story" ADD CONSTRAINT "site_settings_about_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_about_story_locales" ADD CONSTRAINT "site_settings_about_story_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_about_story"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_about_timeline" ADD CONSTRAINT "site_settings_about_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_about_timeline_locales" ADD CONSTRAINT "site_settings_about_timeline_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_about_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_about_production_lines" ADD CONSTRAINT "site_settings_about_production_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_about_production_lines_locales" ADD CONSTRAINT "site_settings_about_production_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_about_production_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_about_story_image_id_media_id_fk" FOREIGN KEY ("about_story_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_about_chairman_photo_id_media_id_fk" FOREIGN KEY ("about_chairman_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_nutrients_order_idx" ON "products_nutrients" USING btree ("_order");
  CREATE INDEX "products_nutrients_parent_id_idx" ON "products_nutrients" USING btree ("_parent_id");
  CREATE INDEX "products_element_groups_order_idx" ON "products_element_groups" USING btree ("order");
  CREATE INDEX "products_element_groups_parent_idx" ON "products_element_groups" USING btree ("parent_id");
  CREATE INDEX "products_methods_order_idx" ON "products_methods" USING btree ("order");
  CREATE INDEX "products_methods_parent_idx" ON "products_methods" USING btree ("parent_id");
  CREATE INDEX "products_stages_order_idx" ON "products_stages" USING btree ("order");
  CREATE INDEX "products_stages_parent_idx" ON "products_stages" USING btree ("parent_id");
  CREATE INDEX "products_usage_order_idx" ON "products_usage" USING btree ("_order");
  CREATE INDEX "products_usage_parent_id_idx" ON "products_usage" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_usage_locales_locale_parent_id_unique" ON "products_usage_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_usage_locales_parent_id_idx" ON "products_usage_locales" USING btree ("_parent_id");
  CREATE INDEX "products_features_order_idx" ON "products_features" USING btree ("_order");
  CREATE INDEX "products_features_parent_id_idx" ON "products_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_features_locales_locale_parent_id_unique" ON "products_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_features_locales_parent_id_idx" ON "products_features_locales" USING btree ("_parent_id");
  CREATE INDEX "products_storage_order_idx" ON "products_storage" USING btree ("order");
  CREATE INDEX "products_storage_parent_idx" ON "products_storage" USING btree ("parent_id");
  CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_order_idx" ON "products" USING btree ("order");
  CREATE INDEX "products_demo_idx" ON "products" USING btree ("demo");
  CREATE INDEX "products_image_idx" ON "products" USING btree ("image_id");
  CREATE INDEX "products_leaflet_idx" ON "products" USING btree ("leaflet_id");
  CREATE INDEX "products_sds_idx" ON "products" USING btree ("sds_id");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE INDEX "products__status_idx" ON "products" USING btree ("_status");
  CREATE INDEX "products_meta_meta_image_idx" ON "products_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "products_locales_locale_parent_id_unique" ON "products_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_locales_parent_id_idx" ON "products_locales" USING btree ("_parent_id");
  CREATE INDEX "products_rels_order_idx" ON "products_rels" USING btree ("order");
  CREATE INDEX "products_rels_parent_idx" ON "products_rels" USING btree ("parent_id");
  CREATE INDEX "products_rels_path_idx" ON "products_rels" USING btree ("path");
  CREATE INDEX "products_rels_crops_id_idx" ON "products_rels" USING btree ("crops_id");
  CREATE INDEX "_products_v_version_nutrients_order_idx" ON "_products_v_version_nutrients" USING btree ("_order");
  CREATE INDEX "_products_v_version_nutrients_parent_id_idx" ON "_products_v_version_nutrients" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_element_groups_order_idx" ON "_products_v_version_element_groups" USING btree ("order");
  CREATE INDEX "_products_v_version_element_groups_parent_idx" ON "_products_v_version_element_groups" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_methods_order_idx" ON "_products_v_version_methods" USING btree ("order");
  CREATE INDEX "_products_v_version_methods_parent_idx" ON "_products_v_version_methods" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_stages_order_idx" ON "_products_v_version_stages" USING btree ("order");
  CREATE INDEX "_products_v_version_stages_parent_idx" ON "_products_v_version_stages" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_usage_order_idx" ON "_products_v_version_usage" USING btree ("_order");
  CREATE INDEX "_products_v_version_usage_parent_id_idx" ON "_products_v_version_usage" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_products_v_version_usage_locales_locale_parent_id_unique" ON "_products_v_version_usage_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_version_usage_locales_parent_id_idx" ON "_products_v_version_usage_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_features_order_idx" ON "_products_v_version_features" USING btree ("_order");
  CREATE INDEX "_products_v_version_features_parent_id_idx" ON "_products_v_version_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_products_v_version_features_locales_locale_parent_id_unique" ON "_products_v_version_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_version_features_locales_parent_id_idx" ON "_products_v_version_features_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_storage_order_idx" ON "_products_v_version_storage" USING btree ("order");
  CREATE INDEX "_products_v_version_storage_parent_idx" ON "_products_v_version_storage" USING btree ("parent_id");
  CREATE INDEX "_products_v_parent_idx" ON "_products_v" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_version_slug_idx" ON "_products_v" USING btree ("version_slug");
  CREATE INDEX "_products_v_version_version_order_idx" ON "_products_v" USING btree ("version_order");
  CREATE INDEX "_products_v_version_version_demo_idx" ON "_products_v" USING btree ("version_demo");
  CREATE INDEX "_products_v_version_version_image_idx" ON "_products_v" USING btree ("version_image_id");
  CREATE INDEX "_products_v_version_version_leaflet_idx" ON "_products_v" USING btree ("version_leaflet_id");
  CREATE INDEX "_products_v_version_version_sds_idx" ON "_products_v" USING btree ("version_sds_id");
  CREATE INDEX "_products_v_version_version_updated_at_idx" ON "_products_v" USING btree ("version_updated_at");
  CREATE INDEX "_products_v_version_version_created_at_idx" ON "_products_v" USING btree ("version_created_at");
  CREATE INDEX "_products_v_version_version__status_idx" ON "_products_v" USING btree ("version__status");
  CREATE INDEX "_products_v_created_at_idx" ON "_products_v" USING btree ("created_at");
  CREATE INDEX "_products_v_updated_at_idx" ON "_products_v" USING btree ("updated_at");
  CREATE INDEX "_products_v_snapshot_idx" ON "_products_v" USING btree ("snapshot");
  CREATE INDEX "_products_v_published_locale_idx" ON "_products_v" USING btree ("published_locale");
  CREATE INDEX "_products_v_latest_idx" ON "_products_v" USING btree ("latest");
  CREATE INDEX "_products_v_version_meta_version_meta_image_idx" ON "_products_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_products_v_locales_locale_parent_id_unique" ON "_products_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_locales_parent_id_idx" ON "_products_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_rels_order_idx" ON "_products_v_rels" USING btree ("order");
  CREATE INDEX "_products_v_rels_parent_idx" ON "_products_v_rels" USING btree ("parent_id");
  CREATE INDEX "_products_v_rels_path_idx" ON "_products_v_rels" USING btree ("path");
  CREATE INDEX "_products_v_rels_crops_id_idx" ON "_products_v_rels" USING btree ("crops_id");
  CREATE INDEX "crops_needs_order_idx" ON "crops_needs" USING btree ("_order");
  CREATE INDEX "crops_needs_parent_id_idx" ON "crops_needs" USING btree ("_parent_id");
  CREATE INDEX "crops_schedule_order_idx" ON "crops_schedule" USING btree ("_order");
  CREATE INDEX "crops_schedule_parent_id_idx" ON "crops_schedule" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "crops_schedule_locales_locale_parent_id_unique" ON "crops_schedule_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "crops_schedule_locales_parent_id_idx" ON "crops_schedule_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "crops_slug_idx" ON "crops" USING btree ("slug");
  CREATE INDEX "crops_order_idx" ON "crops" USING btree ("order");
  CREATE INDEX "crops_demo_idx" ON "crops" USING btree ("demo");
  CREATE INDEX "crops_image_idx" ON "crops" USING btree ("image_id");
  CREATE INDEX "crops_updated_at_idx" ON "crops" USING btree ("updated_at");
  CREATE INDEX "crops_created_at_idx" ON "crops" USING btree ("created_at");
  CREATE INDEX "crops__status_idx" ON "crops" USING btree ("_status");
  CREATE INDEX "crops_meta_meta_image_idx" ON "crops_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "crops_locales_locale_parent_id_unique" ON "crops_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "crops_locales_parent_id_idx" ON "crops_locales" USING btree ("_parent_id");
  CREATE INDEX "crops_rels_order_idx" ON "crops_rels" USING btree ("order");
  CREATE INDEX "crops_rels_parent_idx" ON "crops_rels" USING btree ("parent_id");
  CREATE INDEX "crops_rels_path_idx" ON "crops_rels" USING btree ("path");
  CREATE INDEX "crops_rels_products_id_idx" ON "crops_rels" USING btree ("products_id");
  CREATE INDEX "crops_rels_deficiencies_id_idx" ON "crops_rels" USING btree ("deficiencies_id");
  CREATE INDEX "_crops_v_version_needs_order_idx" ON "_crops_v_version_needs" USING btree ("_order");
  CREATE INDEX "_crops_v_version_needs_parent_id_idx" ON "_crops_v_version_needs" USING btree ("_parent_id");
  CREATE INDEX "_crops_v_version_schedule_order_idx" ON "_crops_v_version_schedule" USING btree ("_order");
  CREATE INDEX "_crops_v_version_schedule_parent_id_idx" ON "_crops_v_version_schedule" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_crops_v_version_schedule_locales_locale_parent_id_unique" ON "_crops_v_version_schedule_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_crops_v_version_schedule_locales_parent_id_idx" ON "_crops_v_version_schedule_locales" USING btree ("_parent_id");
  CREATE INDEX "_crops_v_parent_idx" ON "_crops_v" USING btree ("parent_id");
  CREATE INDEX "_crops_v_version_version_slug_idx" ON "_crops_v" USING btree ("version_slug");
  CREATE INDEX "_crops_v_version_version_order_idx" ON "_crops_v" USING btree ("version_order");
  CREATE INDEX "_crops_v_version_version_demo_idx" ON "_crops_v" USING btree ("version_demo");
  CREATE INDEX "_crops_v_version_version_image_idx" ON "_crops_v" USING btree ("version_image_id");
  CREATE INDEX "_crops_v_version_version_updated_at_idx" ON "_crops_v" USING btree ("version_updated_at");
  CREATE INDEX "_crops_v_version_version_created_at_idx" ON "_crops_v" USING btree ("version_created_at");
  CREATE INDEX "_crops_v_version_version__status_idx" ON "_crops_v" USING btree ("version__status");
  CREATE INDEX "_crops_v_created_at_idx" ON "_crops_v" USING btree ("created_at");
  CREATE INDEX "_crops_v_updated_at_idx" ON "_crops_v" USING btree ("updated_at");
  CREATE INDEX "_crops_v_snapshot_idx" ON "_crops_v" USING btree ("snapshot");
  CREATE INDEX "_crops_v_published_locale_idx" ON "_crops_v" USING btree ("published_locale");
  CREATE INDEX "_crops_v_latest_idx" ON "_crops_v" USING btree ("latest");
  CREATE INDEX "_crops_v_version_meta_version_meta_image_idx" ON "_crops_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_crops_v_locales_locale_parent_id_unique" ON "_crops_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_crops_v_locales_parent_id_idx" ON "_crops_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_crops_v_rels_order_idx" ON "_crops_v_rels" USING btree ("order");
  CREATE INDEX "_crops_v_rels_parent_idx" ON "_crops_v_rels" USING btree ("parent_id");
  CREATE INDEX "_crops_v_rels_path_idx" ON "_crops_v_rels" USING btree ("path");
  CREATE INDEX "_crops_v_rels_products_id_idx" ON "_crops_v_rels" USING btree ("products_id");
  CREATE INDEX "_crops_v_rels_deficiencies_id_idx" ON "_crops_v_rels" USING btree ("deficiencies_id");
  CREATE UNIQUE INDEX "deficiencies_slug_idx" ON "deficiencies" USING btree ("slug");
  CREATE INDEX "deficiencies_order_idx" ON "deficiencies" USING btree ("order");
  CREATE INDEX "deficiencies_demo_idx" ON "deficiencies" USING btree ("demo");
  CREATE INDEX "deficiencies_image_idx" ON "deficiencies" USING btree ("image_id");
  CREATE INDEX "deficiencies_updated_at_idx" ON "deficiencies" USING btree ("updated_at");
  CREATE INDEX "deficiencies_created_at_idx" ON "deficiencies" USING btree ("created_at");
  CREATE INDEX "deficiencies__status_idx" ON "deficiencies" USING btree ("_status");
  CREATE INDEX "deficiencies_meta_meta_image_idx" ON "deficiencies_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "deficiencies_locales_locale_parent_id_unique" ON "deficiencies_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "deficiencies_locales_parent_id_idx" ON "deficiencies_locales" USING btree ("_parent_id");
  CREATE INDEX "deficiencies_rels_order_idx" ON "deficiencies_rels" USING btree ("order");
  CREATE INDEX "deficiencies_rels_parent_idx" ON "deficiencies_rels" USING btree ("parent_id");
  CREATE INDEX "deficiencies_rels_path_idx" ON "deficiencies_rels" USING btree ("path");
  CREATE INDEX "deficiencies_rels_products_id_idx" ON "deficiencies_rels" USING btree ("products_id");
  CREATE INDEX "_deficiencies_v_parent_idx" ON "_deficiencies_v" USING btree ("parent_id");
  CREATE INDEX "_deficiencies_v_version_version_slug_idx" ON "_deficiencies_v" USING btree ("version_slug");
  CREATE INDEX "_deficiencies_v_version_version_order_idx" ON "_deficiencies_v" USING btree ("version_order");
  CREATE INDEX "_deficiencies_v_version_version_demo_idx" ON "_deficiencies_v" USING btree ("version_demo");
  CREATE INDEX "_deficiencies_v_version_version_image_idx" ON "_deficiencies_v" USING btree ("version_image_id");
  CREATE INDEX "_deficiencies_v_version_version_updated_at_idx" ON "_deficiencies_v" USING btree ("version_updated_at");
  CREATE INDEX "_deficiencies_v_version_version_created_at_idx" ON "_deficiencies_v" USING btree ("version_created_at");
  CREATE INDEX "_deficiencies_v_version_version__status_idx" ON "_deficiencies_v" USING btree ("version__status");
  CREATE INDEX "_deficiencies_v_created_at_idx" ON "_deficiencies_v" USING btree ("created_at");
  CREATE INDEX "_deficiencies_v_updated_at_idx" ON "_deficiencies_v" USING btree ("updated_at");
  CREATE INDEX "_deficiencies_v_snapshot_idx" ON "_deficiencies_v" USING btree ("snapshot");
  CREATE INDEX "_deficiencies_v_published_locale_idx" ON "_deficiencies_v" USING btree ("published_locale");
  CREATE INDEX "_deficiencies_v_latest_idx" ON "_deficiencies_v" USING btree ("latest");
  CREATE INDEX "_deficiencies_v_version_meta_version_meta_image_idx" ON "_deficiencies_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_deficiencies_v_locales_locale_parent_id_unique" ON "_deficiencies_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_deficiencies_v_locales_parent_id_idx" ON "_deficiencies_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_deficiencies_v_rels_order_idx" ON "_deficiencies_v_rels" USING btree ("order");
  CREATE INDEX "_deficiencies_v_rels_parent_idx" ON "_deficiencies_v_rels" USING btree ("parent_id");
  CREATE INDEX "_deficiencies_v_rels_path_idx" ON "_deficiencies_v_rels" USING btree ("path");
  CREATE INDEX "_deficiencies_v_rels_products_id_idx" ON "_deficiencies_v_rels" USING btree ("products_id");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_published_at_idx" ON "posts" USING btree ("published_at");
  CREATE INDEX "posts_demo_idx" ON "posts" USING btree ("demo");
  CREATE INDEX "posts_image_idx" ON "posts" USING btree ("image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "posts_meta_meta_image_idx" ON "posts_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "posts_locales_locale_parent_id_unique" ON "posts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_locales_parent_id_idx" ON "posts_locales" USING btree ("_parent_id");
  CREATE INDEX "posts_rels_order_idx" ON "posts_rels" USING btree ("order");
  CREATE INDEX "posts_rels_parent_idx" ON "posts_rels" USING btree ("parent_id");
  CREATE INDEX "posts_rels_path_idx" ON "posts_rels" USING btree ("path");
  CREATE INDEX "posts_rels_products_id_idx" ON "posts_rels" USING btree ("products_id");
  CREATE INDEX "posts_rels_crops_id_idx" ON "posts_rels" USING btree ("crops_id");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_published_at_idx" ON "_posts_v" USING btree ("version_published_at");
  CREATE INDEX "_posts_v_version_version_demo_idx" ON "_posts_v" USING btree ("version_demo");
  CREATE INDEX "_posts_v_version_version_image_idx" ON "_posts_v" USING btree ("version_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_snapshot_idx" ON "_posts_v" USING btree ("snapshot");
  CREATE INDEX "_posts_v_published_locale_idx" ON "_posts_v" USING btree ("published_locale");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_version_meta_version_meta_image_idx" ON "_posts_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_posts_v_locales_locale_parent_id_unique" ON "_posts_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_locales_parent_id_idx" ON "_posts_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_rels_order_idx" ON "_posts_v_rels" USING btree ("order");
  CREATE INDEX "_posts_v_rels_parent_idx" ON "_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_v_rels_path_idx" ON "_posts_v_rels" USING btree ("path");
  CREATE INDEX "_posts_v_rels_products_id_idx" ON "_posts_v_rels" USING btree ("products_id");
  CREATE INDEX "_posts_v_rels_crops_id_idx" ON "_posts_v_rels" USING btree ("crops_id");
  CREATE INDEX "certificates_order_idx" ON "certificates" USING btree ("order");
  CREATE INDEX "certificates_demo_idx" ON "certificates" USING btree ("demo");
  CREATE UNIQUE INDEX "certificates_code_idx" ON "certificates" USING btree ("code");
  CREATE INDEX "certificates_image_idx" ON "certificates" USING btree ("image_id");
  CREATE INDEX "certificates_updated_at_idx" ON "certificates" USING btree ("updated_at");
  CREATE INDEX "certificates_created_at_idx" ON "certificates" USING btree ("created_at");
  CREATE UNIQUE INDEX "certificates_locales_locale_parent_id_unique" ON "certificates_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "certificates_locales_parent_id_idx" ON "certificates_locales" USING btree ("_parent_id");
  CREATE INDEX "applications_status_idx" ON "applications" USING btree ("status");
  CREATE UNIQUE INDEX "applications_reference_idx" ON "applications" USING btree ("reference");
  CREATE INDEX "applications_commercial_register_idx" ON "applications" USING btree ("commercial_register_id");
  CREATE INDEX "applications_tax_card_idx" ON "applications" USING btree ("tax_card_id");
  CREATE INDEX "applications_updated_at_idx" ON "applications" USING btree ("updated_at");
  CREATE INDEX "applications_created_at_idx" ON "applications" USING btree ("created_at");
  CREATE INDEX "applications_rels_order_idx" ON "applications_rels" USING btree ("order");
  CREATE INDEX "applications_rels_parent_idx" ON "applications_rels" USING btree ("parent_id");
  CREATE INDEX "applications_rels_path_idx" ON "applications_rels" USING btree ("path");
  CREATE INDEX "applications_rels_products_id_idx" ON "applications_rels" USING btree ("products_id");
  CREATE INDEX "messages_handled_idx" ON "messages" USING btree ("handled");
  CREATE INDEX "messages_product_idx" ON "messages" USING btree ("product_id");
  CREATE INDEX "messages_updated_at_idx" ON "messages" USING btree ("updated_at");
  CREATE INDEX "messages_created_at_idx" ON "messages" USING btree ("created_at");
  CREATE INDEX "distributors_visible_idx" ON "distributors" USING btree ("visible");
  CREATE INDEX "distributors_demo_idx" ON "distributors" USING btree ("demo");
  CREATE INDEX "distributors_application_idx" ON "distributors" USING btree ("application_id");
  CREATE INDEX "distributors_governorate_idx" ON "distributors" USING btree ("governorate");
  CREATE INDEX "distributors_updated_at_idx" ON "distributors" USING btree ("updated_at");
  CREATE INDEX "distributors_created_at_idx" ON "distributors" USING btree ("created_at");
  CREATE UNIQUE INDEX "distributors_locales_locale_parent_id_unique" ON "distributors_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "distributors_locales_parent_id_idx" ON "distributors_locales" USING btree ("_parent_id");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_crops_id_idx" ON "payload_locked_documents_rels" USING btree ("crops_id");
  CREATE INDEX "payload_locked_documents_rels_deficiencies_id_idx" ON "payload_locked_documents_rels" USING btree ("deficiencies_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_certificates_id_idx" ON "payload_locked_documents_rels" USING btree ("certificates_id");
  CREATE INDEX "payload_locked_documents_rels_applications_id_idx" ON "payload_locked_documents_rels" USING btree ("applications_id");
  CREATE INDEX "payload_locked_documents_rels_messages_id_idx" ON "payload_locked_documents_rels" USING btree ("messages_id");
  CREATE INDEX "payload_locked_documents_rels_distributors_id_idx" ON "payload_locked_documents_rels" USING btree ("distributors_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_about_story_order_idx" ON "site_settings_about_story" USING btree ("_order");
  CREATE INDEX "site_settings_about_story_parent_id_idx" ON "site_settings_about_story" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_about_story_locales_locale_parent_id_unique" ON "site_settings_about_story_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_about_story_locales_parent_id_idx" ON "site_settings_about_story_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_about_timeline_order_idx" ON "site_settings_about_timeline" USING btree ("_order");
  CREATE INDEX "site_settings_about_timeline_parent_id_idx" ON "site_settings_about_timeline" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_about_timeline_locales_locale_parent_id_unique" ON "site_settings_about_timeline_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_about_timeline_locales_parent_id_idx" ON "site_settings_about_timeline_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_about_production_lines_order_idx" ON "site_settings_about_production_lines" USING btree ("_order");
  CREATE INDEX "site_settings_about_production_lines_parent_id_idx" ON "site_settings_about_production_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_about_production_lines_locales_locale_parent_i" ON "site_settings_about_production_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_about_production_lines_locales_parent_id_idx" ON "site_settings_about_production_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_about_about_story_image_idx" ON "site_settings" USING btree ("about_story_image_id");
  CREATE INDEX "site_settings_about_chairman_about_chairman_photo_idx" ON "site_settings" USING btree ("about_chairman_photo_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "site_settings_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "products_nutrients" CASCADE;
  DROP TABLE "products_element_groups" CASCADE;
  DROP TABLE "products_methods" CASCADE;
  DROP TABLE "products_stages" CASCADE;
  DROP TABLE "products_usage" CASCADE;
  DROP TABLE "products_usage_locales" CASCADE;
  DROP TABLE "products_features" CASCADE;
  DROP TABLE "products_features_locales" CASCADE;
  DROP TABLE "products_storage" CASCADE;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_locales" CASCADE;
  DROP TABLE "products_rels" CASCADE;
  DROP TABLE "_products_v_version_nutrients" CASCADE;
  DROP TABLE "_products_v_version_element_groups" CASCADE;
  DROP TABLE "_products_v_version_methods" CASCADE;
  DROP TABLE "_products_v_version_stages" CASCADE;
  DROP TABLE "_products_v_version_usage" CASCADE;
  DROP TABLE "_products_v_version_usage_locales" CASCADE;
  DROP TABLE "_products_v_version_features" CASCADE;
  DROP TABLE "_products_v_version_features_locales" CASCADE;
  DROP TABLE "_products_v_version_storage" CASCADE;
  DROP TABLE "_products_v" CASCADE;
  DROP TABLE "_products_v_locales" CASCADE;
  DROP TABLE "_products_v_rels" CASCADE;
  DROP TABLE "crops_needs" CASCADE;
  DROP TABLE "crops_schedule" CASCADE;
  DROP TABLE "crops_schedule_locales" CASCADE;
  DROP TABLE "crops" CASCADE;
  DROP TABLE "crops_locales" CASCADE;
  DROP TABLE "crops_rels" CASCADE;
  DROP TABLE "_crops_v_version_needs" CASCADE;
  DROP TABLE "_crops_v_version_schedule" CASCADE;
  DROP TABLE "_crops_v_version_schedule_locales" CASCADE;
  DROP TABLE "_crops_v" CASCADE;
  DROP TABLE "_crops_v_locales" CASCADE;
  DROP TABLE "_crops_v_rels" CASCADE;
  DROP TABLE "deficiencies" CASCADE;
  DROP TABLE "deficiencies_locales" CASCADE;
  DROP TABLE "deficiencies_rels" CASCADE;
  DROP TABLE "_deficiencies_v" CASCADE;
  DROP TABLE "_deficiencies_v_locales" CASCADE;
  DROP TABLE "_deficiencies_v_rels" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_locales" CASCADE;
  DROP TABLE "posts_rels" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_locales" CASCADE;
  DROP TABLE "_posts_v_rels" CASCADE;
  DROP TABLE "certificates" CASCADE;
  DROP TABLE "certificates_locales" CASCADE;
  DROP TABLE "applications" CASCADE;
  DROP TABLE "applications_rels" CASCADE;
  DROP TABLE "messages" CASCADE;
  DROP TABLE "distributors" CASCADE;
  DROP TABLE "distributors_locales" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_about_story" CASCADE;
  DROP TABLE "site_settings_about_story_locales" CASCADE;
  DROP TABLE "site_settings_about_timeline" CASCADE;
  DROP TABLE "site_settings_about_timeline_locales" CASCADE;
  DROP TABLE "site_settings_about_production_lines" CASCADE;
  DROP TABLE "site_settings_about_production_lines_locales" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_products_nutrients_element";
  DROP TYPE "public"."enum_products_element_groups";
  DROP TYPE "public"."enum_products_methods";
  DROP TYPE "public"."enum_products_stages";
  DROP TYPE "public"."enum_products_storage";
  DROP TYPE "public"."enum_products_form";
  DROP TYPE "public"."enum_products_status";
  DROP TYPE "public"."enum__products_v_version_nutrients_element";
  DROP TYPE "public"."enum__products_v_version_element_groups";
  DROP TYPE "public"."enum__products_v_version_methods";
  DROP TYPE "public"."enum__products_v_version_stages";
  DROP TYPE "public"."enum__products_v_version_storage";
  DROP TYPE "public"."enum__products_v_version_form";
  DROP TYPE "public"."enum__products_v_version_status";
  DROP TYPE "public"."enum__products_v_published_locale";
  DROP TYPE "public"."enum_crops_needs_element";
  DROP TYPE "public"."enum_crops_needs_level";
  DROP TYPE "public"."enum_crops_schedule_stage";
  DROP TYPE "public"."enum_crops_icon";
  DROP TYPE "public"."enum_crops_status";
  DROP TYPE "public"."enum__crops_v_version_needs_element";
  DROP TYPE "public"."enum__crops_v_version_needs_level";
  DROP TYPE "public"."enum__crops_v_version_schedule_stage";
  DROP TYPE "public"."enum__crops_v_version_icon";
  DROP TYPE "public"."enum__crops_v_version_status";
  DROP TYPE "public"."enum__crops_v_published_locale";
  DROP TYPE "public"."enum_deficiencies_element";
  DROP TYPE "public"."enum_deficiencies_status";
  DROP TYPE "public"."enum__deficiencies_v_version_element";
  DROP TYPE "public"."enum__deficiencies_v_version_status";
  DROP TYPE "public"."enum__deficiencies_v_published_locale";
  DROP TYPE "public"."enum_posts_kind";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_kind";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum__posts_v_published_locale";
  DROP TYPE "public"."enum_applications_status";
  DROP TYPE "public"."enum_applications_type";
  DROP TYPE "public"."enum_applications_governorate";
  DROP TYPE "public"."enum_applications_has_warehouse";
  DROP TYPE "public"."enum_messages_kind";
  DROP TYPE "public"."enum_messages_governorate";
  DROP TYPE "public"."enum_distributors_type";
  DROP TYPE "public"."enum_distributors_governorate";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_site_settings_about_production_lines_icon";`)
}
