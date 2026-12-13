import { DownloadSimpleIcon, FilePdfIcon } from "@phosphor-icons/react/dist/ssr";
import { LiteYouTube } from "@/components/site/lite-youtube";
import { MediaImage } from "@/components/ui/media-image";
import { Section, SectionHeading } from "@/components/ui/section";
import { getResources } from "@/lib/content/public";
import { youtubeId } from "@/lib/utils";
import { type BlockProps, pickMedia } from "./types";

export function GalleryBlock({ data, ctx }: BlockProps<"gallery">) {
  const images = data.images.map((item) => ({ ...item, media: pickMedia(ctx, item.image) })).filter((item) => item.media);
  if (images.length === 0) return null;
  // Even rows (13 December 2026): every photo in the same 4:3 frame, so captions line up. Shown sharper
  // than the default, because these are real photographs people look at closely.
  if (data.layout === "grid") {
    return (
      <Section background={data.background} anchor={data.anchor}>
        <div className="container-site">
          <SectionHeading heading={data.heading} intro={data.intro} />
          <ul className="mt-9 grid gap-x-5 gap-y-7 min-[30rem]:grid-cols-2 md:mt-12 lg:grid-cols-3">
            {images.map((item, i) => (
              <li key={`${item.media!.id}-${i}`}>
                <figure className="group">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-tint-deep shadow-[0_18px_36px_-28px_rgb(43_43_43/0.7)]">
                    <MediaImage
                      media={item.media}
                      fill
                      quality={85}
                      sizes="(min-width: 80rem) 400px, (min-width: 64rem) 31vw, (min-width: 30rem) 46vw, 100vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  {(item.caption || item.media!.caption) && (
                    <figcaption className="mt-3 text-sm text-muted">{item.caption || item.media!.caption}</figcaption>
                  )}
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    );
  }
  return (
    <Section background={data.background} anchor={data.anchor}>
      <div className="container-site">
        <SectionHeading heading={data.heading} intro={data.intro} />
        <ul className="mt-9 gap-5 [column-fill:_balance] min-[30rem]:columns-2 md:mt-12 lg:columns-3">
          {images.map((item, i) => (
            <li key={`${item.media!.id}-${i}`} className="mb-5 break-inside-avoid">
              <figure>
                <div className="overflow-hidden rounded-card bg-tint-deep">
                  <MediaImage media={item.media} quality={85} sizes="(min-width: 64rem) 31vw, (min-width: 30rem) 46vw, 100vw" />
                </div>
                {(item.caption || item.media!.caption) && (
                  <figcaption className="mt-2.5 text-sm text-muted">{item.caption || item.media!.caption}</figcaption>
                )}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function VideoBlock({ data }: BlockProps<"video">) {
  const videos = data.videos.map((video) => ({ ...video, id: youtubeId(video.url) })).filter((video) => video.id);
  if (videos.length === 0) return null;
  return (
    <Section background={data.background} anchor={data.anchor}>
      <div className="container-site">
        <SectionHeading heading={data.heading} intro={data.intro} />
        <ul className={videos.length === 1 ? "mt-9 max-w-4xl md:mt-12" : "mt-9 grid gap-6 md:mt-12 md:grid-cols-2"}>
          {videos.map((video) => (
            <li key={video.id}>
              <LiteYouTube id={video.id!} title={video.title} />
              <p className="mt-3 font-semibold text-navy">{video.title}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export async function ResourceDownloadsBlock({ data, ctx }: BlockProps<"resource_downloads">) {
  const resources = (await getResources()).map((r) => ({ ...r, file: pickMedia(ctx, r.fileId) })).filter((r) => r.file);
  if (resources.length === 0) {
    // Nothing published yet: stay invisible on the live site, explain in preview.
    return ctx.preview ? (
      <Section background={data.background}>
        <p className="container-site rounded-card border border-dashed border-line p-6 text-muted">
          Resource downloads: no resources are published yet. Add them under Resources in the admin.
        </p>
      </Section>
    ) : null;
  }
  return (
    <Section background={data.background} anchor={data.anchor}>
      <div className="container-site">
        <SectionHeading heading={data.heading} intro={data.intro} />
        <ul className="mt-9 grid gap-5 md:mt-12 md:grid-cols-2">
          {resources.map((resource) => (
            <li key={resource.id} className="flex items-start gap-4 rounded-card border border-line bg-surface p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-tint text-primary">
                <FilePdfIcon aria-hidden weight="fill" className="size-6" />
              </span>
              <div className="min-w-0">
                <h3 className="text-h3">{resource.title}</h3>
                {resource.description && <p className="mt-1.5">{resource.description}</p>}
                <a
                  href={resource.file!.url}
                  download
                  data-track="download"
                  data-track-label={resource.title}
                  className="text-link mt-2"
                >
                  <DownloadSimpleIcon aria-hidden weight="bold" className="size-4" />
                  Download
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
