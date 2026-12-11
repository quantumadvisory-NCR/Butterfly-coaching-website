import { LinkedinLogoIcon, QuotesIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { StoryCarousel } from "@/components/site/story-carousel";
import { type Story, StoryShowcase } from "@/components/site/story-showcase";
import { StoryVideo } from "@/components/site/story-video";
import { ButtonLink } from "@/components/ui/button-link";
import { Arrow } from "@/components/ui/effects";
import { Emphasis, plainText } from "@/components/ui/emphasis";
import { MediaImage } from "@/components/ui/media-image";
import { Section, SectionHeading } from "@/components/ui/section";
import { type FacultyView, type TestimonialView, getFaculty, getTestimonials } from "@/lib/content/public";
import { cn } from "@/lib/utils";
import { isPlayableVideo } from "@/lib/video";
import { type BlockContext, type BlockProps, pickMedia, usableLink } from "./types";

/** "Dr. Supriya Dhongde" becomes "SD". */
function initials(name: string) {
  return name
    .replace(/^(dr|mr|mrs|ms)\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("");
}

/** A story's role line, e.g. "Executive Coach · Acme". */
function storyRole(t: TestimonialView) {
  return [t.roleTitle, t.organisation].filter(Boolean).join(" · ");
}

/** A story's round photograph, or the person's initials when there is none (pair and carousel designs). */
function StoryAvatar({ t, dark, ctx }: { t: TestimonialView; dark: boolean; ctx: BlockContext }) {
  const photo = pickMedia(ctx, t.photoId);
  return photo ? (
    <span className="relative size-[3.25rem] shrink-0 overflow-hidden rounded-full bg-lav-100">
      <MediaImage media={photo} fill alt="" sizes="52px" className="!object-top" />
    </span>
  ) : (
    <span
      aria-hidden
      className={cn("flex size-[3.25rem] shrink-0 items-center justify-center rounded-full text-[1.0625rem] font-extrabold", dark ? "bg-lav text-ink-deep" : "bg-lav-50 text-lav-deep")}
    >
      {initials(t.name)}
    </span>
  );
}

/**
 * Two student stories side by side, from the November 2026 design: the first
 * large on a deep ink card under an oversized quote mark, the second on a white
 * card with a light gray edge.
 */
function StoryPair({ items, data, ctx }: { items: TestimonialView[]; data: BlockProps<"testimonials">["data"]; ctx: BlockContext }) {
  const [lead, second] = items;
  if (!lead) return null;
  const cta = usableLink(data.cta, ctx.settings);
  // Straight after the community chips the stories continue the same section, so they need little space above.
  const continues = ctx.prev?.type === "community";
  const leadQuote = lead.excerpt || lead.quote;
  const secondQuote = second ? second.excerpt || second.quote : "";
  return (
    <Section
      background={data.background}
      anchor={data.anchor}
      flush
      className={cn("pb-[var(--design-space)] font-text", continues ? "pt-4" : "pt-[var(--design-space)]")}
    >
      <div className="container-site flex flex-col gap-[1.125rem]">
        <h2 className={cn("reveal m-0 font-grotesk text-ink-deep", continues ? "text-2xl" : "text-[clamp(1.75rem,3.2vw,2.25rem)] leading-[1.12]")}>
          <Emphasis text={data.heading} />
        </h2>
        <div className="flex flex-wrap gap-[1.125rem]">
          <figure className="on-dark fx-card reveal relative m-0 flex min-w-0 flex-[1.4_1_27.5rem] flex-col gap-[1.625rem] overflow-hidden rounded-[1.75rem] border border-ink-deep bg-ink-deep p-[clamp(1.75rem,3vw,2.5rem)] text-[#f2f2f2]">
            <span aria-hidden className="pointer-events-none absolute -top-10 right-4 font-grotesk text-[10.3125rem] leading-none text-lav opacity-[0.22]">
              &ldquo;
            </span>
            <blockquote
              className={cn(
                "relative m-0 font-text font-medium leading-[1.4]",
                leadQuote.length > 160 ? "text-[clamp(1.25rem,1.9vw,1.75rem)]" : "text-[clamp(1.5rem,2.4vw,2.125rem)]",
              )}
            >
              <p>&ldquo;{leadQuote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-auto flex items-center gap-3.5">
              <StoryAvatar t={lead} dark ctx={ctx} />
              <span className="flex flex-col gap-0.5">
                <strong className="text-base text-white">{lead.name}</strong>
                {storyRole(lead) && <span className="text-sm text-lilac">{storyRole(lead)}</span>}
              </span>
            </figcaption>
          </figure>
          {second && (
            <figure className="fx-card reveal m-0 flex min-w-0 flex-[1_1_20rem] flex-col justify-between gap-[1.625rem] rounded-[1.75rem] border-[1.5px] border-[#d6d5d0] bg-white p-[clamp(1.75rem,3vw,2.5rem)]">
              <blockquote
                className={cn(
                  "m-0 font-text font-medium leading-[1.45] text-lav-deep",
                  secondQuote.length > 200 ? "text-[1.125rem]" : "text-[clamp(1.25rem,1.8vw,1.5rem)]",
                )}
              >
                <p>&ldquo;{secondQuote}&rdquo;</p>
              </blockquote>
              <figcaption className="flex items-center gap-3.5">
                <StoryAvatar t={second} dark={false} ctx={ctx} />
                <span className="flex flex-col gap-0.5">
                  <strong className="text-base text-ink-deep">{second.name}</strong>
                  {storyRole(second) && <span className="text-sm text-mauve">{storyRole(second)}</span>}
                </span>
              </figcaption>
            </figure>
          )}
        </div>
        {cta && (
          <Link href={cta.href} data-track="cta_click" data-track-label={`Stories: ${cta.label}`} className="fx-link reveal self-start text-[0.9375rem] text-ink-deep">
            {cta.label}
            <Arrow />
          </Link>
        )}
      </div>
    </Section>
  );
}

/* ---- founder and faculty -------------------------------------------------- */

function FacultyCard({ person, ctx }: { person: FacultyView; ctx: BlockContext }) {
  const photo = pickMedia(ctx, person.photoId);
  return (
    <li className="reveal flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-tint-deep">
        {photo && (
          <MediaImage
            media={photo}
            fill
            alt={`${person.name}${person.credential ? `, ${person.credential}` : ""}`}
            sizes="(min-width: 64rem) 22vw, (min-width: 40rem) 44vw, 100vw"
            className="!object-top"
          />
        )}
      </div>
      <h3 className="mt-5 text-h3">{person.name}</h3>
      <p className="mt-1 text-sm font-semibold text-primary">{[person.credential, person.roleTitle].filter(Boolean).join(" · ")}</p>
      {person.shortBio && <p className="mt-3 text-[0.9688rem]">{person.shortBio}</p>}
      {person.linkedinUrl && (
        <a
          href={person.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-track="outbound_click"
          data-track-label={`LinkedIn: ${person.name}`}
          className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-3 text-sm font-semibold text-navy underline-offset-4 hover:underline"
        >
          <LinkedinLogoIcon aria-hidden weight="fill" className="size-5 text-primary" />
          <span>
            {person.name.split(" ")[0]} on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </span>
        </a>
      )}
    </li>
  );
}

/** A video or picture address editors may use: a file on this site ("/videos/...") or in the media library's storage. */
const safeVideoUrl = (url: string) => (/^\/(?!\/)|^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(url.trim()) ? url.trim() : "");

/**
 * "Meet the founder" in the homepage design (27 November 2026): a round portrait,
 * the name and credentials, a row of figures, and a short video beside them with
 * a link to the faculty. Phones stack the video under the founder.
 */
function FounderCompact({ data, ctx, founder }: { data: BlockProps<"profiles">["data"]; ctx: BlockContext; founder: FacultyView }) {
  const photo = pickMedia(ctx, founder.photoId);
  const facts = data.facts.filter((f) => f.value && f.label);
  const cta = usableLink(data.cta, ctx.settings);
  const video = safeVideoUrl(data.videoUrl ?? "");
  const poster = safeVideoUrl(data.videoPoster ?? "");
  const headingId = `founder-${data.anchor || "home"}`;
  return (
    <section id={data.anchor || undefined} aria-labelledby={headingId} className="bg-page py-[var(--design-space)] font-text">
      <div className="container-site flex flex-wrap items-center gap-x-14 gap-y-9">
        <div className="reveal flex min-w-0 flex-[1.15_1_28rem] flex-wrap items-center gap-x-7 gap-y-5">
          <span className="relative size-[8.5rem] shrink-0 overflow-hidden rounded-full bg-tint-deep shadow-[0_0_0_4px_var(--color-accent)] max-sm:size-28">
            {photo && (
              <MediaImage
                media={photo}
                fill
                alt={`${founder.name}${founder.credential ? `, ${founder.credential}` : ""}, founder of Butterfly Coaching Academy`}
                sizes="136px"
                className="!object-top"
              />
            )}
          </span>
          <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-1.5">
            <p className="m-0 text-sm font-semibold text-label">{plainText(data.heading)}</p>
            <h2 id={headingId} className="m-0 font-grotesk text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] text-ink-deep">
              {founder.name}
            </h2>
            <p className="m-0 text-[0.9375rem] text-mauve">{[founder.credential, founder.roleTitle].filter(Boolean).join(" · ")}</p>
            {facts.length > 0 && (
              <dl className="m-0 mt-4 flex flex-wrap gap-x-6 gap-y-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex flex-col-reverse justify-end">
                    <dt className="text-[0.8125rem] leading-snug text-mauve">{fact.label}</dt>
                    <dd className="m-0 font-grotesk text-[1.625rem] leading-tight text-ink-deep">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
        {(video || cta) && (
          <figure className="reveal m-0 flex min-w-0 flex-[1_1_22rem] flex-col gap-3">
            {video && (
              <video
                controls
                playsInline
                preload="none"
                poster={poster || undefined}
                aria-label={data.videoLabel || `A video of ${founder.name}`}
                className="aspect-video w-full rounded-[1.5rem] bg-ink-deep object-cover shadow-[0_24px_48px_-28px_rgb(22_19_29/0.6)]"
              >
                <source src={video} type="video/mp4" />
              </video>
            )}
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              {data.videoLabel && <span className="text-sm text-mauve">{data.videoLabel}</span>}
              {cta && (
                <Link href={cta.href} data-track="cta_click" data-track-label={`Founder: ${cta.label}`} className="fx-link text-[0.9375rem] text-ink-deep">
                  {cta.label}
                  <Arrow />
                </Link>
              )}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

export async function ProfilesBlock({ data, ctx }: BlockProps<"profiles">) {
  const everyone = await getFaculty();
  const founder = everyone.find((p) => p.isFounder) ?? null;
  if (data.layout === "compact" && data.source === "founder" && founder) return <FounderCompact data={data} ctx={ctx} founder={founder} />;
  const team = everyone.filter((p) => !p.isFounder);
  const cta = usableLink(data.cta, ctx.settings);
  const showFounder = data.source !== "faculty" && founder;
  const showTeam = data.source !== "founder" && team.length > 0;
  if (!showFounder && !showTeam) return null;
  const photo = founder ? pickMedia(ctx, founder.photoId) : null;
  const facts = data.facts.filter((f) => f.value && f.label);

  return (
    <Section background={data.background} anchor={data.anchor}>
      <div className="container-site">
        {showFounder && founder && (
          // Phones and tablets: a compact portrait with the name and credentials beside it, then the story,
          // the facts and the button across the full width. Desktop: portrait and text side by side.
          <div className="grid items-center gap-9 max-lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] max-lg:gap-x-5 max-lg:gap-y-6 md:max-lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] md:max-lg:gap-x-8 lg:grid-cols-12 lg:gap-14">
            <div className="reveal relative mx-auto w-full max-w-md max-lg:mx-0 max-lg:max-w-none lg:col-span-5 lg:max-w-none">
              <div aria-hidden className="absolute -right-3 top-8 size-24 rounded-full bg-accent max-lg:hidden md:size-32 lg:-right-6" />
              <div className="relative aspect-[5/6] overflow-hidden rounded-card rounded-tl-[var(--radius-wing)] bg-tint-deep max-lg:aspect-[4/5] max-lg:rounded-tl-[3.5rem]">
                {photo && (
                  <MediaImage
                    media={photo}
                    fill
                    alt={`${founder.name}${founder.credential ? `, ${founder.credential}` : ""}, founder of Butterfly Coaching Academy`}
                    sizes="(min-width: 64rem) 38vw, (min-width: 48rem) 34vw, 42vw"
                    className="!object-top"
                  />
                )}
              </div>
            </div>
            <div className="reveal max-lg:contents lg:col-span-7">
              <div className="max-lg:col-start-2 max-lg:row-start-1 max-lg:self-center">
                <p className="eyebrow mb-3 max-md:mb-2">{data.heading}</p>
                <h2 className="text-h2 max-md:text-[1.75rem] max-md:leading-tight">{founder.name}</h2>
                <p className="mt-2 font-semibold text-primary max-md:text-[0.9375rem] max-md:leading-snug">{[founder.credential, founder.roleTitle].filter(Boolean).join(" · ")}</p>
              </div>
              {(data.intro || founder.shortBio) && <p className="mt-5 max-w-2xl text-lead max-lg:col-span-2 max-lg:mt-0">{data.intro || founder.shortBio}</p>}
              {facts.length > 0 && (
                <dl className="mt-8 grid max-w-2xl grid-cols-1 gap-5 min-[30rem]:grid-cols-3 max-lg:col-span-2 max-lg:mt-0 max-md:grid-cols-3 max-md:gap-3">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex flex-col-reverse justify-end border-l-2 border-accent pl-4 max-md:pl-3">
                      <dt className="text-sm leading-snug text-muted max-md:text-[0.8125rem]">{fact.label}</dt>
                      <dd className="font-display text-[1.75rem] font-bold leading-tight tracking-tight text-navy max-md:text-[1.375rem]">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {cta && (
                <div className="mt-9 max-lg:col-span-2 max-lg:mt-0">
                  <ButtonLink href={cta.href} variant="secondary">
                    {cta.label}
                  </ButtonLink>
                </div>
              )}
            </div>
          </div>
        )}

        {showTeam && (
          <div className={cn(showFounder && "mt-16 border-t border-line pt-14 md:mt-20 md:pt-16")}>
            {!showFounder && <SectionHeading heading={data.heading} intro={data.intro} />}
            {showFounder && <h3 className="text-h2">
<Emphasis text="Faculty and mentor coaches" />
</h3>}
            <ul className="mt-9 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((person) => (
                <FacultyCard key={person.id} person={person} ctx={ctx} />
              ))}
            </ul>
            {!showFounder && cta && (
              <div className="mt-10">
                <ButtonLink href={cta.href} variant="secondary">
                  {cta.label}
                </ButtonLink>
              </div>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}

/* ---- testimonials --------------------------------------------------------- */

function Attribution({ t, ctx }: { t: TestimonialView; ctx: BlockContext }) {
  const photo = pickMedia(ctx, t.photoId);
  const role = [t.roleTitle, t.organisation].filter(Boolean).join(", ");
  return (
    <figcaption className="mt-6 flex items-center gap-3.5 border-t border-line pt-5">
      {photo ? (
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-tint-deep ring-2 ring-transparent ring-offset-2 ring-offset-transparent transition-[box-shadow] duration-300 group-hover:ring-accent">
          <MediaImage media={photo} fill alt="" sizes="48px" className="!object-top" />
        </span>
      ) : (
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-accent font-sans font-bold text-navy">
          {t.name.charAt(0)}
        </span>
      )}
      <span className="min-w-0">
        <span className="block font-semibold text-navy">{t.name}</span>
        {role && <span className="block text-sm text-muted">{role}</span>}
      </span>
    </figcaption>
  );
}

/**
 * Full, unedited stories in a flowing multi-column layout. Every card is white;
 * on hover it lifts and its edge warms into the yellow gradient.
 */
export function TestimonialGrid({ items, ctx }: { items: TestimonialView[]; ctx: BlockContext }) {
  return (
    <div className="gap-5 md:columns-2 md:gap-6 lg:columns-3">
      {items.map((t) => (
        <figure key={t.id} className="reveal lift-card group mb-5 break-inside-avoid p-6 md:mb-6 md:p-7">
          {isPlayableVideo(t.videoUrl) ? (
            <StoryVideo url={t.videoUrl!} title={`${t.name}'s story`} />
          ) : (
            <span
              aria-hidden
              className="grid size-11 place-items-center rounded-full bg-accent-soft text-navy transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
            >
              <QuotesIcon weight="fill" className="size-5" />
            </span>
          )}
          <blockquote className="mt-4 leading-relaxed text-ink">
            <p className="whitespace-pre-line">“{t.quote}”</p>
          </blockquote>
          <Attribution t={t} ctx={ctx} />
        </figure>
      ))}
    </div>
  );
}

/**
 * "What ACC learners say" on a programme page: the first story large on a
 * charcoal card, the others in white cards beside it. Only stories linked to
 * the programme are shown, so there is never placeholder text.
 */
export function ProgrammeStories({ items, credential, ctx }: { items: TestimonialView[]; credential: string | null; ctx: BlockContext }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  return (
    <div className={cn("grid gap-5", rest.length > 0 && "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]")}>
      <StoryCard t={lead} credential={credential} ctx={ctx} lead />
      {rest.length > 0 && (
        <div className="grid content-start gap-5">
          {rest.map((t) => (
            <StoryCard key={t.id} t={t} credential={credential} ctx={ctx} />
          ))}
        </div>
      )}
    </div>
  );
}

function StoryCard({ t, credential, ctx, lead = false }: { t: TestimonialView; credential: string | null; ctx: BlockContext; lead?: boolean }) {
  const photo = pickMedia(ctx, t.photoId);
  const quote = t.excerpt || t.quote;
  const detail = [credential && `${credential} cohort`, [t.roleTitle, t.organisation].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  const monogram = initials(t.name);
  return (
    <figure
      className={cn(
        "reveal fx-card flex flex-col rounded-[var(--radius-panel)] p-6 sm:p-8",
        lead ? "on-dark bg-navy text-white lg:p-10" : "border border-line bg-surface",
      )}
    >
      {lead && <QuotesIcon aria-hidden weight="fill" className="size-8 text-accent" />}
      <blockquote
        className={cn(
          "max-w-3xl leading-snug",
          lead ? "mt-4 font-sans font-medium text-white" : "text-[1.0625rem] text-navy",
          // Long stories step down a size so the lead card stays readable.
          lead && (quote.length > 280 ? "text-lg md:text-xl" : "text-xl md:text-2xl"),
        )}
      >
        <p className="whitespace-pre-line">“{quote}”</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-6">
        {photo ? (
          <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-tint-deep">
            <MediaImage media={photo} fill alt="" sizes="44px" className="!object-top" />
          </span>
        ) : (
          <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold", lead ? "bg-white/10 text-accent" : "bg-accent-soft text-label")}>
            {monogram}
          </span>
        )}
        <span className="min-w-0 text-sm">
          <span className={cn("block font-bold", lead ? "text-white" : "text-navy")}>{t.name}</span>
          {detail && <span className={cn("block", lead ? "text-white/70" : "text-muted")}>{detail}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * One story told large at the top of the stories page: a white card that keeps
 * the yellow gradient edge at all times. Photographs stay small: most are headshots.
 */
function StorySpotlight({ t, ctx }: { t: TestimonialView; ctx: BlockContext }) {
  const photo = pickMedia(ctx, t.photoId);
  const role = [t.roleTitle, t.organisation].filter(Boolean).join(", ");
  return (
    <figure className="reveal lift-card lift-card-featured group grid gap-8 !rounded-[var(--radius-panel)] px-6 py-9 sm:px-10 md:py-12 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:gap-14 lg:px-14 lg:py-14">
      <figcaption className="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-5">
        {photo ? (
          <span className="relative size-20 shrink-0 overflow-hidden rounded-full bg-tint-deep ring-4 ring-accent lg:size-28">
            <MediaImage media={photo} fill alt="" sizes="112px" className="!object-top" />
          </span>
        ) : (
          <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-full bg-accent font-display text-3xl font-bold text-navy lg:size-28">
            {t.name.charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-navy">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            Featured story
          </span>
          <span className="block font-display text-xl font-bold leading-tight text-navy lg:text-2xl">{t.name}</span>
          {role && <span className="mt-1 block text-[0.9375rem] text-muted">{role}</span>}
        </span>
      </figcaption>
      <div>
        <span aria-hidden className="grid size-14 place-items-center rounded-full bg-accent-soft text-navy transition-transform duration-300 group-hover:-rotate-12 md:size-16">
          <QuotesIcon weight="fill" className="size-7 md:size-8" />
        </span>
        <blockquote className={cn("mt-5 font-medium leading-relaxed text-navy", t.quote.length > 420 ? "text-lg" : "text-lg md:text-xl lg:text-[1.375rem] lg:leading-relaxed")}>
          <p className="whitespace-pre-line">“{t.quote}”</p>
        </blockquote>
      </div>
    </figure>
  );
}

/**
 * Student stories as a moving carousel (22 November 2026): cards in the pair
 * design, alternately deep ink and white with a light gray edge, that move
 * along by themselves. Long stories are cut to six lines on the card; the link
 * underneath leads to the full stories.
 */
function StoryCarouselSection({ items, data, ctx }: { items: TestimonialView[]; data: BlockProps<"testimonials">["data"]; ctx: BlockContext }) {
  const cta = usableLink(data.cta, ctx.settings);
  // Straight after the community chips the stories continue the same section, so they need little space above.
  const continues = ctx.prev?.type === "community";
  return (
    <Section
      background={data.background}
      anchor={data.anchor}
      flush
      className={cn("pb-[var(--design-space)] font-text", continues ? "pt-4" : "pt-[var(--design-space)]")}
    >
      <div className="container-site">
        <StoryCarousel
          label={plainText(data.heading) || "Student stories"}
          heading={
            <h2 className={cn("reveal m-0 font-grotesk text-ink-deep", continues ? "text-2xl" : "text-[clamp(1.75rem,3.2vw,2.25rem)] leading-[1.12]")}>
              <Emphasis text={data.heading} />
            </h2>
          }
          footer={
            cta && (
              <Link href={cta.href} data-track="cta_click" data-track-label={`Stories: ${cta.label}`} className="fx-link self-start text-[0.9375rem] text-ink-deep">
                {cta.label}
                <Arrow />
              </Link>
            )
          }
        >
          {items.map((t, i) => {
            const dark = i % 2 === 0;
            const quote = t.excerpt || t.quote;
            const role = storyRole(t);
            // A story with a video link (Admin > Testimonials > Video link: YouTube or an MP4 file) is a video card,
            // as in the owner's design of 27 November 2026.
            if (isPlayableVideo(t.videoUrl)) {
              return (
                <figure
                  key={t.id}
                  className="on-dark relative m-0 flex w-full flex-col gap-5 overflow-hidden rounded-[1.75rem] border border-ink-deep bg-ink-deep p-[clamp(1.25rem,2.2vw,1.75rem)] text-[#f2f2f2]"
                >
                  <StoryVideo url={t.videoUrl!} title={`${t.name}'s story`} />
                  <blockquote className="m-0 line-clamp-3 font-text text-base font-medium leading-[1.45] text-white">
                    <p>&ldquo;{quote}&rdquo;</p>
                  </blockquote>
                  <figcaption className="mt-auto flex items-center gap-3.5">
                    <StoryAvatar t={t} dark ctx={ctx} />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">Video story</span>
                      <strong className="text-base text-white">{t.name}</strong>
                      {role && <span className="text-sm text-lilac">{role}</span>}
                    </span>
                  </figcaption>
                </figure>
              );
            }
            return (
              <figure
                key={t.id}
                className={cn(
                  "relative m-0 flex w-full flex-col justify-between gap-[1.625rem] overflow-hidden rounded-[1.75rem] p-[clamp(1.5rem,2.6vw,2.25rem)]",
                  dark ? "on-dark border border-ink-deep bg-ink-deep text-[#f2f2f2]" : "border-[1.5px] border-[#d6d5d0] bg-white",
                )}
              >
                {dark && (
                  <span aria-hidden className="pointer-events-none absolute -top-8 right-4 font-grotesk text-[7.5rem] leading-none text-lav opacity-[0.22]">
                    &ldquo;
                  </span>
                )}
                <blockquote
                  className={cn(
                    "relative m-0 line-clamp-6 font-text font-medium leading-[1.45]",
                    dark ? "text-white" : "text-lav-deep",
                    quote.length > 200 ? "text-[1.0625rem]" : "text-[clamp(1.125rem,1.6vw,1.375rem)]",
                  )}
                >
                  <p>&ldquo;{quote}&rdquo;</p>
                </blockquote>
                <figcaption className="flex items-center gap-3.5">
                  <StoryAvatar t={t} dark={dark} ctx={ctx} />
                  <span className="flex flex-col gap-0.5">
                    <strong className={cn("text-base", dark ? "text-white" : "text-ink-deep")}>{t.name}</strong>
                    {role && <span className={cn("text-sm", dark ? "text-lilac" : "text-mauve")}>{role}</span>}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </StoryCarousel>
      </div>
    </Section>
  );
}

export async function TestimonialsBlock({ data, ctx }: BlockProps<"testimonials">) {
  const approved = await getTestimonials();
  const pool = data.source === "featured" ? approved.filter((t) => t.isFeatured) : approved;
  const items = pool.slice(0, data.limit ?? (data.source === "featured" ? 3 : 60));
  if (items.length === 0) return null;
  const cta = usableLink(data.cta, ctx.settings);

  if (data.layout === "carousel") return <StoryCarouselSection items={items} data={data} ctx={ctx} />;
  if (data.source === "featured" && data.layout === "pair") return <StoryPair items={items} data={data} ctx={ctx} />;

  // Featured: an editorial showcase, one story told large with the others to choose from.
  if (data.source === "featured") {
    const stories: Story[] = items.map((t) => ({
      id: t.id,
      name: t.name,
      role: [t.roleTitle, t.organisation].filter(Boolean).join(", "),
      excerpt: t.excerpt,
      quote: t.quote,
      photo: pickMedia(ctx, t.photoId),
    }));
    return (
      <Section background={data.background} anchor={data.anchor}>
        <div className="container-site">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow mb-3 flex items-center gap-2">
                <span aria-hidden className="h-0.5 w-6 rounded-full bg-accent" />
                In their own words
              </p>
              <h2 className="text-h2">
                <Emphasis text={data.heading} />
              </h2>
              {data.intro && <p className="mt-4 max-w-xl text-lead text-ink">{data.intro}</p>}
            </div>
            {cta && (
              <ButtonLink href={cta.href} variant="secondary" className="self-start md:shrink-0 md:self-auto">
                {cta.label}
              </ButtonLink>
            )}
          </div>
          <div className="reveal mt-9 md:mt-11">
            <StoryShowcase stories={stories} label="Choose a student story" />
          </div>
        </div>
      </Section>
    );
  }

  // All: one featured story told large, then the rest, full and unedited, in a flowing multi-column layout.
  const spotlight = items.length >= 4 ? (items.find((t) => t.isFeatured && t.photoId) ?? items.find((t) => t.photoId) ?? null) : null;
  const rest = spotlight ? items.filter((t) => t !== spotlight) : items;
  // Straight under a page title the heading needs no second band of space above it.
  const underPageHero = ctx.prev?.type === "hero" && ctx.prev.variant === "page";
  return (
    <Section background={data.background} anchor={data.anchor} className={cn(underPageHero && "!pt-2 md:!pt-4")}>
      <div className="container-site">
        {spotlight && <StorySpotlight t={spotlight} ctx={ctx} />}
        <div className={cn(spotlight && "mt-16 md:mt-20")}>
          <span aria-hidden className="mb-5 block h-1 w-12 rounded-full bg-accent" />
          <SectionHeading heading={data.heading} intro={data.intro} />
        </div>
        <div className="mt-9 md:mt-12">
          <TestimonialGrid items={rest} ctx={ctx} />
        </div>
        {cta && (
          <div className="mt-6">
            <ButtonLink href={cta.href} variant="secondary">
              {cta.label}
            </ButtonLink>
          </div>
        )}
      </div>
    </Section>
  );
}
