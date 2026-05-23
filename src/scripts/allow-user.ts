import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { Client } from "pg";

async function main() {
  const email = "crce.10246.ceb@gmail.com";

  const connectionString = process.env.DATABASE_URL!;
  
  // Try with SSL first, fall back to without SSL
  const client = new Client({
    connectionString,
    ssl: connectionString.includes("localhost") || connectionString.includes("127.0.0.1")
      ? false
      : { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query(
      `INSERT INTO allowed_emails (email, note) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [email, "Admin user"]
    );
    console.log(`\n✅ Successfully added ${email} to the allowlist!\n`);
  } catch (err: any) {
    // If SSL fails, retry without it
    if (err.message?.includes("SSL")) {
      console.log("Retrying without SSL...");
      await client.end().catch(() => {});
      const clientNoSsl = new Client({ connectionString, ssl: false });
      await clientNoSsl.connect();
      await clientNoSsl.query(
        `INSERT INTO allowed_emails (email, note) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [email, "Admin user"]
      );
      await clientNoSsl.end();
      console.log(`\n✅ Successfully added ${email} to the allowlist!\n`);
      return;
    }
    throw err;
  }

  await client.end();
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});

