import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import bcrypt from 'bcrypt';
import { Pool } from 'pg';
import * as schema from '../schema/index.js';

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Administrator';
  const phone = process.env.ADMIN_PHONE?.trim() || '+10000000000';
  const rounds = Number(process.env.BCRYPT_ROUNDS ?? 12);

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required.');
  }

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required.');
  }

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema, casing: 'snake_case' });

  try {
    const [adminRole] = await db
      .select()
      .from(schema.roles)
      .where(eq(schema.roles.name, 'ADMIN'))
      .limit(1);

    if (!adminRole) {
      throw new Error('ADMIN role not found. Run `npm run db:migrate` first.');
    }

    const [existing] = await db
      .select()
      .from(schema.staff)
      .where(eq(schema.staff.email, email))
      .limit(1);

    if (existing) {
      console.log(`Admin ${email} already exists; nothing to do.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, rounds);

    await db.insert(schema.staff).values({
      name,
      email,
      phone,
      passwordHash,
      roleId: adminRole.id,
      status: 'ACTIVE',
    });

    console.log(`Admin ${email} created.`);
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
