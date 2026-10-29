import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Convert legacy plain-text review bodies into valid JSON strings so the
  // (now JSON-typed) ro/ru/en columns can be parsed by Payload.
  await db.run(sql`UPDATE \`reviews\` SET \`ro\` = json_quote(\`ro\`) WHERE \`ro\` IS NOT NULL AND json_valid(\`ro\`) = 0;`)
  await db.run(sql`UPDATE \`reviews\` SET \`ru\` = json_quote(\`ru\`) WHERE \`ru\` IS NOT NULL AND json_valid(\`ru\`) = 0;`)
  await db.run(sql`UPDATE \`reviews\` SET \`en\` = json_quote(\`en\`) WHERE \`en\` IS NOT NULL AND json_valid(\`en\`) = 0;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`UPDATE \`reviews\` SET \`ro\` = json_extract(\`ro\`, '$') WHERE \`ro\` IS NOT NULL AND json_valid(\`ro\`) = 1;`)
  await db.run(sql`UPDATE \`reviews\` SET \`ru\` = json_extract(\`ru\`, '$') WHERE \`ru\` IS NOT NULL AND json_valid(\`ru\`) = 1;`)
  await db.run(sql`UPDATE \`reviews\` SET \`en\` = json_extract(\`en\`, '$') WHERE \`en\` IS NOT NULL AND json_valid(\`en\`) = 1;`)
}