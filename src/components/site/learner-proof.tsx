import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { type BlockContext, pickMedia } from "@/components/blocks/types";
import { MediaImage } from "@/components/ui/media-image";
import { getTestimonials } from "@/lib/content/public";
import { cn } from "@/lib/utils";

/**
 * Beside the hero's main button (the owner's request of 13 December 2026, where the second
 * button used to be): real learners' photographs from their published stories, and how many
 * stories there are, leading to them. Nothing here is invented: no ratings, no totals beyond
 * the approved stories themselves.
 */
export async function LearnerProof({ ctx, className, style }: { ctx: BlockContext; className?: string; style?: React.CSSProperties }) {
  const stories = await getTestimonials();
  const faces = stories
    .map((story) => ({ name: story.name, photo: pickMedia(ctx, story.photoId) }))
    .filter((face): face is { name: string; photo: NonNullable<typeof face.photo> } => face.photo?.kind === "image")
    .slice(0, 4);
  if (stories.length < 3 || faces.length < 3) return null;

  return (
    <Link
      href="/testimonial/"
      className={cn(
        "group inline-flex min-h-14 items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4 no-underline transition-colors hover:bg-white focus-visible:bg-white",
        className,
      )}
      style={style}
    >
      <span aria-hidden className="flex -space-x-3">
        {faces.map((face) => (
          <span key={face.name} className="relative block size-11 overflow-hidden rounded-full bg-tint shadow-[0_0_0_3px_#fff,0_6px_14px_-8px_rgb(43_43_43/0.6)]">
            <MediaImage media={face.photo} alt="" fill sizes="44px" className="object-cover !object-top" />
          </span>
        ))}
      </span>
      <span className="flex flex-col text-left leading-tight">
        <strong className="text-[0.9375rem] font-semibold text-ink-deep">{stories.length} student stories</strong>
        <span className="mt-0.5 inline-flex items-center gap-1 text-sm text-mauve-deep group-hover:text-ink-deep">
          In their own words
          <ArrowRightIcon aria-hidden weight="bold" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}
