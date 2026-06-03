import dotenv from 'dotenv';
import path from 'path';
import { execSync } from 'child_process';

dotenv.config({ path: path.resolve(__dirname, '../../.env.test') });

export default async function globalSetup() {
  const backendDir = path.resolve(__dirname, '../..');
  const dbUrl = process.env.DATABASE_URL!;

  execSync('npx prisma migrate deploy', {
    cwd: backendDir,
    env: { ...process.env, DATABASE_URL: dbUrl },
    stdio: 'pipe',
  });

  const psqlPath = 'C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe';
  const postgisSql = path.resolve(backendDir, 'prisma/migrations/postgis_setup.sql');

  execSync(
    `"${psqlPath}" -U postgres -h localhost -d webcosoyte_test -f "${postgisSql}"`,
    {
      env: { ...process.env, PGPASSWORD: '123456' },
      stdio: 'pipe',
    }
  );

  execSync('npx tsx prisma/seed.ts', {
    cwd: backendDir,
    env: { ...process.env, DATABASE_URL: dbUrl },
    stdio: 'pipe',
  });
}
