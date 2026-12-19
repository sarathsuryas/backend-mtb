CREATE TABLE "certifications" (
	"certification_id" bigserial PRIMARY KEY NOT NULL,
	"code" varchar(10) NOT NULL,
	"description" varchar(255),
	CONSTRAINT "certifications_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "genres" (
	"genre_id" bigserial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	CONSTRAINT "genres_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "languages" (
	"code" varchar(10) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	CONSTRAINT "languages_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "movie_genres" (
	"movie_id" bigint NOT NULL,
	"genre_id" bigint NOT NULL,
	CONSTRAINT "movie_genres_movie_id_genre_id_pk" PRIMARY KEY("movie_id","genre_id")
);
--> statement-breakpoint
CREATE TABLE "movie_languages" (
	"movie_id" bigint NOT NULL,
	"language_code" varchar(10) NOT NULL,
	CONSTRAINT "movie_languages_movie_id_language_code_pk" PRIMARY KEY("movie_id","language_code")
);
--> statement-breakpoint
CREATE TABLE "movie_statuses" (
	"status_id" smallint PRIMARY KEY NOT NULL,
	"name" varchar(30) NOT NULL,
	CONSTRAINT "movie_statuses_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "movies" (
	"movie_id" bigserial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"duration_minutes" smallint NOT NULL,
	"release_date" date,
	"certification_id" bigint,
	"original_language_code" varchar(10),
	"poster_url" text NOT NULL,
	"backdrop_url" text,
	"trailer_url" text,
	"status_id" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "movies_duration_minutes_check" CHECK ("movies"."duration_minutes" > 0)
);
--> statement-breakpoint
ALTER TABLE "movie_genres" ADD CONSTRAINT "movie_genres_movie_id_movies_movie_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("movie_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_genres" ADD CONSTRAINT "movie_genres_genre_id_genres_genre_id_fk" FOREIGN KEY ("genre_id") REFERENCES "public"."genres"("genre_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_languages" ADD CONSTRAINT "movie_languages_movie_id_movies_movie_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("movie_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_languages" ADD CONSTRAINT "movie_languages_language_code_languages_code_fk" FOREIGN KEY ("language_code") REFERENCES "public"."languages"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movies" ADD CONSTRAINT "movies_certification_id_certifications_certification_id_fk" FOREIGN KEY ("certification_id") REFERENCES "public"."certifications"("certification_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movies" ADD CONSTRAINT "movies_original_language_code_languages_code_fk" FOREIGN KEY ("original_language_code") REFERENCES "public"."languages"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movies" ADD CONSTRAINT "movies_status_id_movie_statuses_status_id_fk" FOREIGN KEY ("status_id") REFERENCES "public"."movie_statuses"("status_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "movie_genres_genre_id_idx" ON "movie_genres" USING btree ("genre_id");--> statement-breakpoint
CREATE INDEX "movie_languages_language_code_idx" ON "movie_languages" USING btree ("language_code");--> statement-breakpoint
CREATE INDEX "movies_certification_id_idx" ON "movies" USING btree ("certification_id");--> statement-breakpoint
CREATE INDEX "movies_original_language_code_idx" ON "movies" USING btree ("original_language_code");--> statement-breakpoint
CREATE INDEX "movies_status_id_idx" ON "movies" USING btree ("status_id");--> statement-breakpoint
CREATE INDEX "movies_title_idx" ON "movies" USING btree ("title");--> statement-breakpoint
CREATE INDEX "movies_release_date_idx" ON "movies" USING btree ("release_date");