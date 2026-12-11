/**
 * The owner's changes of 11 December 2026, for a database that already has
 * content, such as the live site:
 *
 *   - two new student stories (Snehil Kaushik and Rakesh V, from the testimonial
 *     cards the owner sent), with their photographs, shown first;
 *   - Cecilia Freitas's name spelt as she spells it (it read "Cecilla Fretias");
 *   - the homepage: no "Get a programme guide" button beside "Find your ICF level"
 *     (the guide form sits right under it), and room in the stories carousel for
 *     every story.
 *
 * Nothing else is touched. The homepage is published straight away only when it
 * had no other unpublished changes; otherwise it is saved as a draft for the
 * owner to publish (Admin > Pages > Home).
 *
 *   npm run content:add-stories              dry run: shows what would change
 *   npm run content:add-stories -- --apply   writes it
 *
 * On the live site, deploy the code first: the photographs are served from the
 * site itself.
 */
import { asc, eq, inArray, sql } from "drizzle-orm";
import { MEDIA } from "../seed/media";
import { HOME_STORIES, TESTIMONIALS } from "../seed/content";
import { buildPageSnapshot } from "../src/lib/content/snapshot";
import { closeDb, db } from "../src/lib/db";
import * as s from "../src/lib/db/schema";
import { loadEnv } from "./env";
import { seedId } from "./seed";

const apply = process.argv.includes("--apply");

const NEW_STORIES = ["Snehil Kaushik", "Rakesh V"];
const OLD_NAME = "Cecilla Fretias";
const NEW_NAME = "Cecilia Freitas";
const PHOTO_DIMENSIONS = { width: 700, height: 860 };

async function main() {
  loadEnv();
  const target = process.env.BCA_LOCAL_MODE === "1" ? "the LOCAL development database" : "the database in DATABASE_URL (live site)";
  console.log(`${apply ? "Applying to" : "Dry run against"} ${target}\n`);
  const database = db();
  const plan: string[] = [];

  /* ---- stories ---- */
  const stories = TESTIMONIALS.filter((t) => NEW_STORIES.includes(t.name));
  const existing = await database.select({ id: s.testimonials.id, name: s.testimonials.name, position: s.testimonials.position }).from(s.testimonials);
  const toAdd = stories.filter((t) => !existing.some((row) => row.name === t.name));
  for (const t of stories) plan.push(toAdd.includes(t) ? `add story: ${t.name} (shown first)` : `story already there: ${t.name}`);
  if (toAdd.length) plan.push(`move the other ${existing.length} stories down by ${toAdd.length}`);
  const photos = MEDIA.filter((m) => stories.some((t) => t.photo === m.key));
  const programmeSlugs = [...new Set(stories.map((t) => t.programme).filter((slug): slug is string => Boolean(slug)))];
  const programmes = programmeSlugs.length
    ? await database.select({ id: s.programmes.id, slug: s.programmes.slug }).from(s.programmes).where(inArray(s.programmes.slug, programmeSlugs))
    : [];

  const misspelt = existing.find((row) => row.name === OLD_NAME);
  plan.push(misspelt ? `rename story: "${OLD_NAME}" -> "${NEW_NAME}"` : `no story named "${OLD_NAME}" (already renamed?)`);
  const cecilia = MEDIA.find((m) => m.key === "person.cecilla-fretias")!;
  const [ceciliaPhoto] = await database.select({ id: s.media.id, alt: s.media.alt }).from(s.media).where(eq(s.media.id, seedId(`media:${cecilia.key}`)));
  const fixAlt = ceciliaPhoto?.alt === OLD_NAME;
  if (fixAlt) plan.push(`photo description: "${OLD_NAME}" -> "${NEW_NAME}"`);

  /* ---- homepage ---- */
  const [home] = await database.select().from(s.pages).where(eq(s.pages.path, "/"));
  if (!home) throw new Error("No homepage (path /) found.");
  const sections = await database.select().from(s.pageSections).where(eq(s.pageSections.pageId, home.id)).orderBy(asc(s.pageSections.position));
  const sectionChanges: { id: string; data: Record<string, unknown> }[] = [];
  const hero = sections.find((section) => section.type === "hero" && !section.isHidden);
  const heroData = (hero?.data ?? {}) as Record<string, unknown>;
  const secondary = heroData.secondaryCta as { label?: string; href?: string } | undefined;
  if (hero && secondary?.label) {
    sectionChanges.push({ id: hero.id, data: { ...heroData, secondaryCta: { label: "", href: "" } } });
    plan.push(`homepage: remove the "${secondary.label}" button beside "${String((heroData.primaryCta as { label?: string })?.label ?? "")}"`);
  } else {
    plan.push("homepage: no second hero button (already removed)");
  }
  const storiesCount = existing.length + toAdd.length;
  for (const section of sections.filter((row) => row.type === "testimonials" && !row.isHidden)) {
    const data = (section.data ?? {}) as Record<string, unknown>;
    const limit = Number(data.limit ?? 0);
    if (data.source === "all" && limit > 0 && limit < storiesCount) {
      sectionChanges.push({ id: section.id, data: { ...data, limit: Math.max(HOME_STORIES.limit, storiesCount) } });
      plan.push(`homepage stories: show up to ${Math.max(HOME_STORIES.limit, storiesCount)} (was ${limit}, so ${storiesCount - limit} stories were left out)`);
    }
  }
  const publish = sectionChanges.length > 0 && !home.hasUnpublishedChanges;
  if (sectionChanges.length) {
    plan.push(
      publish
        ? "homepage: publish (it had no other unpublished changes)"
        : "homepage: saved as a DRAFT only, because it already had unpublished changes; publish it in Admin > Pages > Home",
    );
  }

  console.log(plan.map((line) => `  - ${line}`).join("\n"));
  if (!apply) {
    console.log("\nNothing written (dry run). Add --apply to write.");
    return;
  }

  await database.transaction(async (tx) => {
    for (const photo of photos) {
      const row = {
        id: seedId(`media:${photo.key}`),
        kind: "image" as const,
        source: photo.source,
        storage: "static" as const,
        url: photo.url,
        filename: photo.url.split("/").pop()!,
        mimeType: "image/webp",
        ...PHOTO_DIMENSIONS,
        alt: photo.alt,
        licence: photo.licence,
        focalX: photo.focal?.[0] ?? 0.5,
        focalY: photo.focal?.[1] ?? 0.5,
      };
      const { id: _id, ...update } = row;
      await tx.insert(s.media).values(row).onConflictDoUpdate({ target: s.media.id, set: { ...update, updatedAt: new Date() } });
    }
    if (toAdd.length) {
      await tx.update(s.testimonials).set({ position: sql`${s.testimonials.position} + ${toAdd.length}` });
      for (const [position, t] of toAdd.entries()) {
        await tx.insert(s.testimonials).values({
          id: seedId(`testimonial:${t.name}`),
          name: t.name,
          roleTitle: t.roleTitle,
          organisation: "organisation" in t ? t.organisation : null,
          quote: t.quote,
          excerpt: t.excerpt,
          photoId: seedId(`media:${t.photo}`),
          programmeId: programmes.find((p) => p.slug === t.programme)?.id ?? null,
          status: "approved",
          isFeatured: false,
          position,
          sourceNote: "Testimonial card supplied by the owner on 11 December 2026.",
        });
      }
    }
    if (misspelt) await tx.update(s.testimonials).set({ name: NEW_NAME, updatedAt: new Date() }).where(eq(s.testimonials.id, misspelt.id));
    if (fixAlt) await tx.update(s.media).set({ alt: NEW_NAME, updatedAt: new Date() }).where(eq(s.media.id, ceciliaPhoto!.id));
    if (toAdd.length || misspelt) {
      await tx.insert(s.auditLogs).values({
        action: "testimonial.update",
        entityType: "testimonials",
        summary: `Added the stories of ${toAdd.map((t) => t.name).join(" and ") || "nobody new"}; ${misspelt ? `renamed ${OLD_NAME} to ${NEW_NAME}` : "no rename"} (scripts/add-stories.ts)`,
      });
    }

    if (sectionChanges.length) {
      for (const change of sectionChanges) {
        await tx.update(s.pageSections).set({ data: change.data }).where(eq(s.pageSections.id, change.id));
      }
      await tx.update(s.pages).set({ hasUnpublishedChanges: true, updatedAt: new Date() }).where(eq(s.pages.id, home.id));
      await tx.insert(s.auditLogs).values({
        action: "page.save",
        entityType: "page",
        entityId: home.id,
        summary: "Homepage: removed the second hero button and made room for every story (scripts/add-stories.ts)",
      });
      if (publish) {
        const saved = await tx.select().from(s.pageSections).where(eq(s.pageSections.pageId, home.id));
        const [revision] = await tx
          .insert(s.revisions)
          .values({ entityType: "page", entityId: home.id, snapshot: buildPageSnapshot(home, saved), label: "Published" })
          .returning({ id: s.revisions.id });
        await tx
          .update(s.pages)
          .set({ status: "published", publishedRevisionId: revision!.id, publishedAt: new Date(), hasUnpublishedChanges: false, updatedAt: new Date() })
          .where(eq(s.pages.id, home.id));
        await tx.insert(s.auditLogs).values({ action: "page.publish", entityType: "page", entityId: home.id, summary: "Homepage published by scripts/add-stories.ts" });
      }
    }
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
