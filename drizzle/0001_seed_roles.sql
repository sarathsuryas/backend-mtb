INSERT INTO "roles" ("id", "name")
VALUES
  (1, 'ADMIN'),
  (2, 'MANAGER'),
  (3, 'TICKET_STAFF')
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
SELECT setval(pg_get_serial_sequence('roles', 'id'), GREATEST((SELECT MAX("id") FROM "roles"), 1));
