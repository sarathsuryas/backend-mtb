INSERT INTO "certifications" ("code") VALUES ('U'), ('UA'), ('A'), ('S')
ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "genres" ("name") VALUES ('Action'), ('Comedy'), ('Drama'), ('Thriller'), ('Romance')
ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "languages" ("code", "name") VALUES
  ('en', 'English'),
  ('ml', 'Malayalam'),
  ('hi', 'Hindi'),
  ('ta', 'Tamil'),
  ('te', 'Telugu')
ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "movie_statuses" ("status_id", "name") VALUES
  (1, 'DRAFT'),
  (2, 'ACTIVE'),
  (3, 'INACTIVE'),
  (4, 'ARCHIVED')
ON CONFLICT DO NOTHING;
