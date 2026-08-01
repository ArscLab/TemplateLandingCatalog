import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_leads_form_type" AS ENUM('contacto', 'tasacion');
  CREATE TYPE "public"."enum_leads_status" AS ENUM('nuevo', 'contactado', 'descartado');
  CREATE TYPE "public"."enum_vehiculos_galeria_carroceria" AS ENUM('sedan', 'suv', 'hatchback', 'pickup', 'coupe');
  CREATE TYPE "public"."enum_vehiculos_transmision" AS ENUM('manual', 'automatica');
  CREATE TYPE "public"."enum_vehiculos_estado" AS ENUM('disponible', 'reservado', 'vendido');
  CREATE TYPE "public"."enum_vehiculos_combustible" AS ENUM('nafta', 'diesel', 'hibrido', 'electrico');
  CREATE TYPE "public"."enum_vehiculos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__vehiculos_v_version_galeria_carroceria" AS ENUM('sedan', 'suv', 'hatchback', 'pickup', 'coupe');
  CREATE TYPE "public"."enum__vehiculos_v_version_transmision" AS ENUM('manual', 'automatica');
  CREATE TYPE "public"."enum__vehiculos_v_version_estado" AS ENUM('disponible', 'reservado', 'vendido');
  CREATE TYPE "public"."enum__vehiculos_v_version_combustible" AS ENUM('nafta', 'diesel', 'hibrido', 'electrico');
  CREATE TYPE "public"."enum__vehiculos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_features_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__features_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_faq_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__faq_v_version_status" AS ENUM('draft', 'published');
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
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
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
  
  CREATE TABLE "leads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_type" "enum_leads_form_type" NOT NULL,
  	"nombre" varchar NOT NULL,
  	"telefono" varchar NOT NULL,
  	"email" varchar,
  	"mensaje" varchar,
  	"vehiculo_interes" varchar,
  	"marca_auto" varchar,
  	"modelo_auto" varchar,
  	"anio_auto" numeric,
  	"km_auto" numeric,
  	"privacidad" boolean DEFAULT false NOT NULL,
  	"user_agent" varchar,
  	"status" "enum_leads_status" DEFAULT 'nuevo' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "vehiculos_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"seed" varchar,
  	"carroceria" "enum_vehiculos_galeria_carroceria",
  	"color" varchar,
  	"alt" varchar
  );
  
  CREATE TABLE "vehiculos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"codigo" varchar,
  	"slug" varchar,
  	"marca_id" integer,
  	"modelo" varchar,
  	"anio" numeric,
  	"precio" numeric,
  	"kilometraje" numeric,
  	"transmision" "enum_vehiculos_transmision",
  	"estado" "enum_vehiculos_estado" DEFAULT 'disponible',
  	"combustible" "enum_vehiculos_combustible",
  	"descripcion" varchar,
  	"destacado" boolean DEFAULT false,
  	"fecha_publicado" timestamp(3) with time zone,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_vehiculos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_vehiculos_v_version_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"seed" varchar,
  	"carroceria" "enum__vehiculos_v_version_galeria_carroceria",
  	"color" varchar,
  	"alt" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_vehiculos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_codigo" varchar,
  	"version_slug" varchar,
  	"version_marca_id" integer,
  	"version_modelo" varchar,
  	"version_anio" numeric,
  	"version_precio" numeric,
  	"version_kilometraje" numeric,
  	"version_transmision" "enum__vehiculos_v_version_transmision",
  	"version_estado" "enum__vehiculos_v_version_estado" DEFAULT 'disponible',
  	"version_combustible" "enum__vehiculos_v_version_combustible",
  	"version_descripcion" varchar,
  	"version_destacado" boolean DEFAULT false,
  	"version_fecha_publicado" timestamp(3) with time zone,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__vehiculos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "marcas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"codigo" varchar NOT NULL,
  	"nombre" varchar NOT NULL,
  	"logo_seed" varchar NOT NULL,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "features" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"codigo" varchar,
  	"icono" varchar,
  	"titulo" varchar,
  	"texto" varchar,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_features_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_features_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_codigo" varchar,
  	"version_icono" varchar,
  	"version_titulo" varchar,
  	"version_texto" varchar,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__features_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "steps" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"numero" numeric NOT NULL,
  	"icono" varchar NOT NULL,
  	"titulo" varchar NOT NULL,
  	"texto" varchar NOT NULL,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"codigo" varchar,
  	"nombre" varchar,
  	"ubicacion" varchar,
  	"texto" varchar,
  	"avatar_seed" varchar,
  	"rating" numeric,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_testimonials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_codigo" varchar,
  	"version_nombre" varchar,
  	"version_ubicacion" varchar,
  	"version_texto" varchar,
  	"version_avatar_seed" varchar,
  	"version_rating" numeric,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__testimonials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "faq" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"codigo" varchar,
  	"pregunta" varchar,
  	"respuesta" varchar,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_faq_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_faq_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_codigo" varchar,
  	"version_pregunta" varchar,
  	"version_respuesta" varchar,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__faq_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "search_rangos_anio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"anio_min" numeric,
  	"anio_max" numeric,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "search_rangos_precio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"precio_min" numeric,
  	"precio_max" numeric,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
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
  	"users_id" integer,
  	"media_id" integer,
  	"leads_id" integer,
  	"vehiculos_id" integer,
  	"marcas_id" integer,
  	"features_id" integer,
  	"steps_id" integer,
  	"testimonials_id" integer,
  	"faq_id" integer,
  	"search_rangos_anio_id" integer,
  	"search_rangos_precio_id" integer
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
  
  CREATE TABLE "site_redes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"claim" varchar NOT NULL,
  	"whatsapp_numero" varchar NOT NULL,
  	"whatsapp_mensaje_base" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"telefono" varchar NOT NULL,
  	"direccion" varchar NOT NULL,
  	"horarios" varchar NOT NULL,
  	"seo_og_claim" varchar NOT NULL,
  	"seo_meta_home_titulo" varchar NOT NULL,
  	"seo_meta_home_descripcion" varchar NOT NULL,
  	"seo_meta_catalogo_titulo" varchar NOT NULL,
  	"seo_meta_catalogo_descripcion" varchar NOT NULL,
  	"seo_meta_detalle_titulo" varchar NOT NULL,
  	"seo_meta_detalle_descripcion" varchar NOT NULL,
  	"seo_meta_gracias_titulo" varchar NOT NULL,
  	"seo_meta_gracias_descripcion" varchar NOT NULL,
  	"seo_meta_privacidad_titulo" varchar NOT NULL,
  	"seo_meta_terminos_titulo" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "nav_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "nav_legales" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "nav" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_whatsapp" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "announcement" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"activo" boolean DEFAULT true NOT NULL,
  	"texto" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "hero" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"badge" varchar NOT NULL,
  	"headline" varchar NOT NULL,
  	"subheadline" varchar NOT NULL,
  	"cta_primario" varchar NOT NULL,
  	"cta_secundario" varchar NOT NULL,
  	"vehiculo_destacado_id" integer NOT NULL,
  	"quick_search_marca" varchar NOT NULL,
  	"quick_search_anio" varchar NOT NULL,
  	"quick_search_precio" varchar NOT NULL,
  	"quick_search_boton" varchar NOT NULL,
  	"quick_search_marca_placeholder" varchar NOT NULL,
  	"quick_search_anio_placeholder" varchar NOT NULL,
  	"quick_search_precio_placeholder" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "legal_privacidad_cuerpo" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"parrafo" varchar NOT NULL
  );
  
  CREATE TABLE "legal_terminos_cuerpo" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"parrafo" varchar NOT NULL
  );
  
  CREATE TABLE "legal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"actualizado_label" varchar NOT NULL,
  	"privacidad_titulo" varchar NOT NULL,
  	"privacidad_actualizado" varchar NOT NULL,
  	"terminos_titulo" varchar NOT NULL,
  	"terminos_actualizado" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "trust_bar_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"valor" numeric NOT NULL,
  	"sufijo" varchar,
  	"etiqueta" varchar NOT NULL
  );
  
  CREATE TABLE "trust_bar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "section_headings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"features_titulo" varchar NOT NULL,
  	"steps_titulo" varchar NOT NULL,
  	"testimonials_titulo" varchar NOT NULL,
  	"faq_titulo" varchar NOT NULL,
  	"catalogo_destacado_titulo" varchar NOT NULL,
  	"catalogo_destacado_link" varchar NOT NULL,
  	"catalogo_destacado_vacio" varchar NOT NULL,
  	"catalogo_titulo" varchar NOT NULL,
  	"relacionados_titulo" varchar NOT NULL,
  	"contacto_cta_titulo" varchar NOT NULL,
  	"contacto_cta_subtitulo" varchar NOT NULL,
  	"contacto_cta_alternativa" varchar NOT NULL,
  	"tasacion_titulo" varchar NOT NULL,
  	"tasacion_subtitulo" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "form_copy" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"frm_label_nombre" varchar NOT NULL,
  	"frm_ph_nombre" varchar NOT NULL,
  	"frm_label_telefono" varchar NOT NULL,
  	"frm_ph_telefono" varchar NOT NULL,
  	"frm_label_email" varchar NOT NULL,
  	"frm_ph_email" varchar NOT NULL,
  	"frm_label_mensaje" varchar NOT NULL,
  	"frm_label_privacidad" varchar NOT NULL,
  	"frm_err_nombre" varchar NOT NULL,
  	"frm_err_telefono" varchar NOT NULL,
  	"frm_err_email" varchar NOT NULL,
  	"frm_err_requerido" varchar NOT NULL,
  	"frm_err_privacidad" varchar NOT NULL,
  	"frm_err_anio" varchar NOT NULL,
  	"frm_err_km" varchar NOT NULL,
  	"frm_error_banner" varchar NOT NULL,
  	"frm_boton_contacto" varchar NOT NULL,
  	"frm_boton_enviando" varchar NOT NULL,
  	"frm_trigger_tasacion" varchar NOT NULL,
  	"frm_label_marca_auto" varchar NOT NULL,
  	"frm_ph_marca_auto" varchar NOT NULL,
  	"frm_label_modelo_auto" varchar NOT NULL,
  	"frm_ph_modelo_auto" varchar NOT NULL,
  	"frm_label_anio_auto" varchar NOT NULL,
  	"frm_ph_anio_auto" varchar NOT NULL,
  	"frm_label_km_auto" varchar NOT NULL,
  	"frm_ph_km_auto" varchar NOT NULL,
  	"frm_boton_tasacion" varchar NOT NULL,
  	"gracias_titulo" varchar NOT NULL,
  	"gracias_texto" varchar NOT NULL,
  	"gracias_cta" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_labels_orden_opciones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "ui_labels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"catalogo_contador" varchar NOT NULL,
  	"catalogo_orden_label" varchar NOT NULL,
  	"catalogo_filtro_vacio" varchar NOT NULL,
  	"catalogo_limpiar_filtros" varchar NOT NULL,
  	"catalogo_chip_todos" varchar NOT NULL,
  	"catalogo_chip_disponibles" varchar NOT NULL,
  	"filtro_labels_marca" varchar NOT NULL,
  	"filtro_labels_estado" varchar NOT NULL,
  	"filtro_labels_transmision" varchar NOT NULL,
  	"estado_labels_disponible" varchar NOT NULL,
  	"estado_labels_reservado" varchar NOT NULL,
  	"estado_labels_vendido" varchar NOT NULL,
  	"transmision_labels_automatica" varchar NOT NULL,
  	"transmision_labels_manual" varchar NOT NULL,
  	"spec_label_marca" varchar NOT NULL,
  	"spec_label_anio" varchar NOT NULL,
  	"spec_label_kilometraje" varchar NOT NULL,
  	"spec_label_transmision" varchar NOT NULL,
  	"detalle_cta_whatsapp" varchar NOT NULL,
  	"detalle_cta_vendido" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "error_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"not_found_titulo" varchar NOT NULL,
  	"not_found_texto" varchar NOT NULL,
  	"error_boundary_texto" varchar NOT NULL,
  	"volver_al_inicio" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vehiculos_galeria" ADD CONSTRAINT "vehiculos_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."vehiculos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vehiculos" ADD CONSTRAINT "vehiculos_marca_id_marcas_id_fk" FOREIGN KEY ("marca_id") REFERENCES "public"."marcas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_vehiculos_v_version_galeria" ADD CONSTRAINT "_vehiculos_v_version_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_vehiculos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_vehiculos_v" ADD CONSTRAINT "_vehiculos_v_parent_id_vehiculos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."vehiculos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_vehiculos_v" ADD CONSTRAINT "_vehiculos_v_version_marca_id_marcas_id_fk" FOREIGN KEY ("version_marca_id") REFERENCES "public"."marcas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_features_v" ADD CONSTRAINT "_features_v_parent_id_features_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."features"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_faq_v" ADD CONSTRAINT "_faq_v_parent_id_faq_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faq"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vehiculos_fk" FOREIGN KEY ("vehiculos_id") REFERENCES "public"."vehiculos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_marcas_fk" FOREIGN KEY ("marcas_id") REFERENCES "public"."marcas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_features_fk" FOREIGN KEY ("features_id") REFERENCES "public"."features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_steps_fk" FOREIGN KEY ("steps_id") REFERENCES "public"."steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_rangos_anio_fk" FOREIGN KEY ("search_rangos_anio_id") REFERENCES "public"."search_rangos_anio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_rangos_precio_fk" FOREIGN KEY ("search_rangos_precio_id") REFERENCES "public"."search_rangos_precio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_redes" ADD CONSTRAINT "site_redes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_items" ADD CONSTRAINT "nav_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_legales" ADD CONSTRAINT "nav_legales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "hero" ADD CONSTRAINT "hero_vehiculo_destacado_id_vehiculos_id_fk" FOREIGN KEY ("vehiculo_destacado_id") REFERENCES "public"."vehiculos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "legal_privacidad_cuerpo" ADD CONSTRAINT "legal_privacidad_cuerpo_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_terminos_cuerpo" ADD CONSTRAINT "legal_terminos_cuerpo_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "trust_bar_items" ADD CONSTRAINT "trust_bar_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."trust_bar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_labels_orden_opciones" ADD CONSTRAINT "ui_labels_orden_opciones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_labels"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "leads_updated_at_idx" ON "leads" USING btree ("updated_at");
  CREATE INDEX "leads_created_at_idx" ON "leads" USING btree ("created_at");
  CREATE INDEX "vehiculos_galeria_order_idx" ON "vehiculos_galeria" USING btree ("_order");
  CREATE INDEX "vehiculos_galeria_parent_id_idx" ON "vehiculos_galeria" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "vehiculos_codigo_idx" ON "vehiculos" USING btree ("codigo");
  CREATE UNIQUE INDEX "vehiculos_slug_idx" ON "vehiculos" USING btree ("slug");
  CREATE INDEX "vehiculos_marca_idx" ON "vehiculos" USING btree ("marca_id");
  CREATE INDEX "vehiculos_updated_at_idx" ON "vehiculos" USING btree ("updated_at");
  CREATE INDEX "vehiculos_created_at_idx" ON "vehiculos" USING btree ("created_at");
  CREATE INDEX "vehiculos__status_idx" ON "vehiculos" USING btree ("_status");
  CREATE INDEX "_vehiculos_v_version_galeria_order_idx" ON "_vehiculos_v_version_galeria" USING btree ("_order");
  CREATE INDEX "_vehiculos_v_version_galeria_parent_id_idx" ON "_vehiculos_v_version_galeria" USING btree ("_parent_id");
  CREATE INDEX "_vehiculos_v_parent_idx" ON "_vehiculos_v" USING btree ("parent_id");
  CREATE INDEX "_vehiculos_v_version_version_codigo_idx" ON "_vehiculos_v" USING btree ("version_codigo");
  CREATE INDEX "_vehiculos_v_version_version_slug_idx" ON "_vehiculos_v" USING btree ("version_slug");
  CREATE INDEX "_vehiculos_v_version_version_marca_idx" ON "_vehiculos_v" USING btree ("version_marca_id");
  CREATE INDEX "_vehiculos_v_version_version_updated_at_idx" ON "_vehiculos_v" USING btree ("version_updated_at");
  CREATE INDEX "_vehiculos_v_version_version_created_at_idx" ON "_vehiculos_v" USING btree ("version_created_at");
  CREATE INDEX "_vehiculos_v_version_version__status_idx" ON "_vehiculos_v" USING btree ("version__status");
  CREATE INDEX "_vehiculos_v_created_at_idx" ON "_vehiculos_v" USING btree ("created_at");
  CREATE INDEX "_vehiculos_v_updated_at_idx" ON "_vehiculos_v" USING btree ("updated_at");
  CREATE INDEX "_vehiculos_v_latest_idx" ON "_vehiculos_v" USING btree ("latest");
  CREATE UNIQUE INDEX "marcas_codigo_idx" ON "marcas" USING btree ("codigo");
  CREATE INDEX "marcas_updated_at_idx" ON "marcas" USING btree ("updated_at");
  CREATE INDEX "marcas_created_at_idx" ON "marcas" USING btree ("created_at");
  CREATE UNIQUE INDEX "features_codigo_idx" ON "features" USING btree ("codigo");
  CREATE INDEX "features_updated_at_idx" ON "features" USING btree ("updated_at");
  CREATE INDEX "features_created_at_idx" ON "features" USING btree ("created_at");
  CREATE INDEX "features__status_idx" ON "features" USING btree ("_status");
  CREATE INDEX "_features_v_parent_idx" ON "_features_v" USING btree ("parent_id");
  CREATE INDEX "_features_v_version_version_codigo_idx" ON "_features_v" USING btree ("version_codigo");
  CREATE INDEX "_features_v_version_version_updated_at_idx" ON "_features_v" USING btree ("version_updated_at");
  CREATE INDEX "_features_v_version_version_created_at_idx" ON "_features_v" USING btree ("version_created_at");
  CREATE INDEX "_features_v_version_version__status_idx" ON "_features_v" USING btree ("version__status");
  CREATE INDEX "_features_v_created_at_idx" ON "_features_v" USING btree ("created_at");
  CREATE INDEX "_features_v_updated_at_idx" ON "_features_v" USING btree ("updated_at");
  CREATE INDEX "_features_v_latest_idx" ON "_features_v" USING btree ("latest");
  CREATE INDEX "steps_updated_at_idx" ON "steps" USING btree ("updated_at");
  CREATE INDEX "steps_created_at_idx" ON "steps" USING btree ("created_at");
  CREATE UNIQUE INDEX "testimonials_codigo_idx" ON "testimonials" USING btree ("codigo");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version_codigo_idx" ON "_testimonials_v" USING btree ("version_codigo");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  CREATE UNIQUE INDEX "faq_codigo_idx" ON "faq" USING btree ("codigo");
  CREATE INDEX "faq_updated_at_idx" ON "faq" USING btree ("updated_at");
  CREATE INDEX "faq_created_at_idx" ON "faq" USING btree ("created_at");
  CREATE INDEX "faq__status_idx" ON "faq" USING btree ("_status");
  CREATE INDEX "_faq_v_parent_idx" ON "_faq_v" USING btree ("parent_id");
  CREATE INDEX "_faq_v_version_version_codigo_idx" ON "_faq_v" USING btree ("version_codigo");
  CREATE INDEX "_faq_v_version_version_updated_at_idx" ON "_faq_v" USING btree ("version_updated_at");
  CREATE INDEX "_faq_v_version_version_created_at_idx" ON "_faq_v" USING btree ("version_created_at");
  CREATE INDEX "_faq_v_version_version__status_idx" ON "_faq_v" USING btree ("version__status");
  CREATE INDEX "_faq_v_created_at_idx" ON "_faq_v" USING btree ("created_at");
  CREATE INDEX "_faq_v_updated_at_idx" ON "_faq_v" USING btree ("updated_at");
  CREATE INDEX "_faq_v_latest_idx" ON "_faq_v" USING btree ("latest");
  CREATE UNIQUE INDEX "search_rangos_anio_value_idx" ON "search_rangos_anio" USING btree ("value");
  CREATE INDEX "search_rangos_anio_updated_at_idx" ON "search_rangos_anio" USING btree ("updated_at");
  CREATE INDEX "search_rangos_anio_created_at_idx" ON "search_rangos_anio" USING btree ("created_at");
  CREATE UNIQUE INDEX "search_rangos_precio_value_idx" ON "search_rangos_precio" USING btree ("value");
  CREATE INDEX "search_rangos_precio_updated_at_idx" ON "search_rangos_precio" USING btree ("updated_at");
  CREATE INDEX "search_rangos_precio_created_at_idx" ON "search_rangos_precio" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_leads_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_id");
  CREATE INDEX "payload_locked_documents_rels_vehiculos_id_idx" ON "payload_locked_documents_rels" USING btree ("vehiculos_id");
  CREATE INDEX "payload_locked_documents_rels_marcas_id_idx" ON "payload_locked_documents_rels" USING btree ("marcas_id");
  CREATE INDEX "payload_locked_documents_rels_features_id_idx" ON "payload_locked_documents_rels" USING btree ("features_id");
  CREATE INDEX "payload_locked_documents_rels_steps_id_idx" ON "payload_locked_documents_rels" USING btree ("steps_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_faq_id_idx" ON "payload_locked_documents_rels" USING btree ("faq_id");
  CREATE INDEX "payload_locked_documents_rels_search_rangos_anio_id_idx" ON "payload_locked_documents_rels" USING btree ("search_rangos_anio_id");
  CREATE INDEX "payload_locked_documents_rels_search_rangos_precio_id_idx" ON "payload_locked_documents_rels" USING btree ("search_rangos_precio_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_redes_order_idx" ON "site_redes" USING btree ("_order");
  CREATE INDEX "site_redes_parent_id_idx" ON "site_redes" USING btree ("_parent_id");
  CREATE INDEX "nav_items_order_idx" ON "nav_items" USING btree ("_order");
  CREATE INDEX "nav_items_parent_id_idx" ON "nav_items" USING btree ("_parent_id");
  CREATE INDEX "nav_legales_order_idx" ON "nav_legales" USING btree ("_order");
  CREATE INDEX "nav_legales_parent_id_idx" ON "nav_legales" USING btree ("_parent_id");
  CREATE INDEX "hero_vehiculo_destacado_idx" ON "hero" USING btree ("vehiculo_destacado_id");
  CREATE INDEX "legal_privacidad_cuerpo_order_idx" ON "legal_privacidad_cuerpo" USING btree ("_order");
  CREATE INDEX "legal_privacidad_cuerpo_parent_id_idx" ON "legal_privacidad_cuerpo" USING btree ("_parent_id");
  CREATE INDEX "legal_terminos_cuerpo_order_idx" ON "legal_terminos_cuerpo" USING btree ("_order");
  CREATE INDEX "legal_terminos_cuerpo_parent_id_idx" ON "legal_terminos_cuerpo" USING btree ("_parent_id");
  CREATE INDEX "trust_bar_items_order_idx" ON "trust_bar_items" USING btree ("_order");
  CREATE INDEX "trust_bar_items_parent_id_idx" ON "trust_bar_items" USING btree ("_parent_id");
  CREATE INDEX "ui_labels_orden_opciones_order_idx" ON "ui_labels_orden_opciones" USING btree ("_order");
  CREATE INDEX "ui_labels_orden_opciones_parent_id_idx" ON "ui_labels_orden_opciones" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "leads" CASCADE;
  DROP TABLE "vehiculos_galeria" CASCADE;
  DROP TABLE "vehiculos" CASCADE;
  DROP TABLE "_vehiculos_v_version_galeria" CASCADE;
  DROP TABLE "_vehiculos_v" CASCADE;
  DROP TABLE "marcas" CASCADE;
  DROP TABLE "features" CASCADE;
  DROP TABLE "_features_v" CASCADE;
  DROP TABLE "steps" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  DROP TABLE "faq" CASCADE;
  DROP TABLE "_faq_v" CASCADE;
  DROP TABLE "search_rangos_anio" CASCADE;
  DROP TABLE "search_rangos_precio" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_redes" CASCADE;
  DROP TABLE "site" CASCADE;
  DROP TABLE "nav_items" CASCADE;
  DROP TABLE "nav_legales" CASCADE;
  DROP TABLE "nav" CASCADE;
  DROP TABLE "announcement" CASCADE;
  DROP TABLE "hero" CASCADE;
  DROP TABLE "legal_privacidad_cuerpo" CASCADE;
  DROP TABLE "legal_terminos_cuerpo" CASCADE;
  DROP TABLE "legal" CASCADE;
  DROP TABLE "trust_bar_items" CASCADE;
  DROP TABLE "trust_bar" CASCADE;
  DROP TABLE "section_headings" CASCADE;
  DROP TABLE "form_copy" CASCADE;
  DROP TABLE "ui_labels_orden_opciones" CASCADE;
  DROP TABLE "ui_labels" CASCADE;
  DROP TABLE "error_pages" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_leads_form_type";
  DROP TYPE "public"."enum_leads_status";
  DROP TYPE "public"."enum_vehiculos_galeria_carroceria";
  DROP TYPE "public"."enum_vehiculos_transmision";
  DROP TYPE "public"."enum_vehiculos_estado";
  DROP TYPE "public"."enum_vehiculos_combustible";
  DROP TYPE "public"."enum_vehiculos_status";
  DROP TYPE "public"."enum__vehiculos_v_version_galeria_carroceria";
  DROP TYPE "public"."enum__vehiculos_v_version_transmision";
  DROP TYPE "public"."enum__vehiculos_v_version_estado";
  DROP TYPE "public"."enum__vehiculos_v_version_combustible";
  DROP TYPE "public"."enum__vehiculos_v_version_status";
  DROP TYPE "public"."enum_features_status";
  DROP TYPE "public"."enum__features_v_version_status";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_status";
  DROP TYPE "public"."enum_faq_status";
  DROP TYPE "public"."enum__faq_v_version_status";`)
}
