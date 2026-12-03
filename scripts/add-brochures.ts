/**
 * Adds the 2026 brochures and programme guide (seed/media.ts DOCUMENTS, the PDFs
 * in public/brochures) to a database that already has content, such as the live
 * site, without touching anything else:
 *
 *   - a media library item for each PDF (the same ids the seed uses);
 *   - each level's brochure on its programme (Level 1, 2 and 3), so the programme
 *     page's "Download brochure" button and the fees table's "Brochure (PDF)"
 *     link download it;
 *   - the programme guide in Settings > Downloads, so it downloads when someone
 *     asks for the guide.
 *
 * A programme or setting that already has a different file is left alone (the
 * owner chose it) unless --replace is given.
 *
 *   npm run content:add-brochures              dry run: shows what would change
 *   npm run content:add-brochures -- --apply   writes it
 *
 * On the live site, deploy the code first (the PDFs are served from the site
 * itself) or the links point at files that are not there yet.
 */
import { statSync } from "node:fs";
import path from "node:path";
import { eq, inArray } from "drizzle-orm";
import { DOCUMENTS } from "../seed/media";
import { closeDb, db } from "../src/lib/db";
import * as s from "../src/lib/db/schema";
import { DEFAULT_SETTINGS } from "../src/lib/settings";
import { loadEnv } from "./env";
import { seedId } from "./seed";

const apply = process.argv.includes("--apply");
const replace = process.argv.includes("--replace");

const BROCHURES: Record<string, string> = {
  "level-1-acc": "brochure.level-1-acc",
  "level-2-pcc": "brochure.level-2-pcc",
  "level-3-mcc": "brochure.level-3-mcc",
};
const GUIDE = "guide.programme-2026";

async function main() {
  loadEnv();
  const target = process.env.BCA_LOCAL_MODE === "1" ? "the LOCAL development database" : "the database in DATABASE_URL (live site)";
  console.log(`${apply ? "Applying to" : "Dry run against"} ${target}\n`);
  const database = db();
  const ids = DOCUMENTS.map((doc) => seedId(`media:${doc.key}`));
  const existing = new Set((await database.select({ id: s.media.id }).from(s.media).where(inArray(s.media.id, ids))).map((r) => r.id));
  const programmes = await database
    .select({ id: s.programmes.id, slug: s.programmes.slug, brochureId: s.programmes.brochureId })
    .from(s.programmes)
    .where(inArray(s.programmes.slug, Object.keys(BROCHURES)));
  const [stored] = await database.select().from(s.siteSettings).where(eq(s.siteSettings.key, "downloads"));
  const downloads = { ...DEFAULT_SETTINGS.downloads, ...((stored?.value as object | undefined) ?? {}) } as typeof DEFAULT_SETTINGS.downloads;

  const plan: string[] = [];
  for (const doc of DOCUMENTS) {
    plan.push(`${existing.has(seedId(`media:${doc.key}`)) ? "update" : "add"} media item: ${doc.title} (${doc.url})`);
  }
  const programmeChanges: { id: string; slug: string; brochureId: string }[] = [];
  for (const [slug, key] of Object.entries(BROCHURES)) {
    const row = programmes.find((p) => p.slug === slug);
    const want = seedId(`media:${key}`);
    if (!row) plan.push(`skip ${slug}: no such programme`);
    else if (row.brochureId === want) plan.push(`${slug}: already has its brochure`);
    else if (row.brochureId && !replace) plan.push(`${slug}: keeps the brochure already chosen (use --replace to change it)`);
    else {
      programmeChanges.push({ id: row.id, slug, brochureId: want });
      plan.push(`${slug}: brochure -> ${key}`);
    }
  }
  const guideId = seedId(`media:${GUIDE}`);
  const setGuide = downloads.programmeGuide !== guideId && (!downloads.programmeGuide || replace);
  plan.push(
    downloads.programmeGuide === guideId
      ? "Settings > Downloads: programme guide already set"
      : setGuide
        ? "Settings > Downloads: programme guide -> the 2026 programme guide"
        : "Settings > Downloads: keeps the guide already chosen (use --replace to change it)",
  );
  console.log(plan.map((line) => `  - ${line}`).join("\n"));

  if (!apply) {
    console.log("\nNothing written (dry run). Add --apply to write.");
    return;
  }
  await database.transaction(async (tx) => {
    for (const doc of DOCUMENTS) {
      const row = {
        id: seedId(`media:${doc.key}`),
        kind: "file" as const,
        source: "bca" as const,
        storage: "static" as const,
        url: doc.url,
        filename: doc.url.split("/").pop()!,
        mimeType: "application/pdf",
        sizeBytes: statSync(path.join(path.resolve("public"), doc.url)).size,
        alt: "",
        caption: doc.title,
        licence: doc.licence,
      };
      const { id: _id, ...update } = row;
      await tx.insert(s.media).values(row).onConflictDoUpdate({ target: s.media.id, set: { ...update, updatedAt: new Date() } });
    }
    for (const change of programmeChanges) {
      await tx.update(s.programmes).set({ brochureId: change.brochureId, updatedAt: new Date() }).where(eq(s.programmes.id, change.id));
    }
    if (setGuide) {
      const value = { ...downloads, programmeGuide: guideId };
      await tx.insert(s.siteSettings).values({ key: "downloads", value }).onConflictDoUpdate({ target: s.siteSettings.key, set: { value, updatedAt: new Date() } });
    }
    await tx.insert(s.auditLogs).values({
      action: "content.brochures",
      entityType: "media",
      summary: "Added the 2026 brochures and programme guide (PDFs) and linked them to Levels 1-3 and Settings > Downloads",
    });
  });
  console.log("\nWritten. The site shows it once its content cache refreshes (within the hour, or at once after any save in the admin).");
}

main()
  .then(() => closeDb())
  .catch(async (error) => {
    console.error(error);
    await closeDb().catch(() => {});
    process.exit(1);
  });
