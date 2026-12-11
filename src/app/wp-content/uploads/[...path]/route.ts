import { getRedirects } from "@/lib/content/public";
import { legacyImage } from "@/lib/legacy-wordpress";
import { normalisePath } from "@/lib/utils";

/**
 * Image and file addresses from the old WordPress site (on this domain until 11 December 2026).
 * Images carried over redirect to the new file; an address the owner added under Admin >
 * Redirects goes where they chose; the rest are gone. Every answer also tells the browser to
 * drop its cached copy of the old site: WordPress asked browsers to keep its pages for 31 days,
 * so a visitor can still be shown an old page, and that page is what asks for these files.
 * See also the Clear-Site-Data rule in next.config.ts.
 */
const CLEAR = { "Clear-Site-Data": '"cache"' };

const GONE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>File not found | Butterfly Coaching Academy</title></head>
<body style="margin:0;font-family:system-ui,sans-serif;background:#fcfcfc;color:#2b2b2b"><main style="max-width:36rem;margin:0 auto;padding:4rem 1.25rem;line-height:1.6">
<h1 style="font-size:1.75rem;line-height:1.25">This file is no longer here</h1>
<p>It belonged to our previous website. Everything you need is on the new one.</p>
<p><a href="/" style="color:#2b2b2b;font-weight:700">Go to the Butterfly Coaching Academy homepage</a></p>
</main></body></html>`;

export async function GET(request: Request) {
  const { pathname } = new URL(request.url);
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // A malformed address is simply not one of ours.
  }

  const image = legacyImage(path);
  if (image) {
    return new Response(null, { status: 308, headers: { ...CLEAR, Location: image, "Cache-Control": "public, max-age=86400" } });
  }

  // A redirect the owner set up for an old file address (Admin > Redirects), as the catch-all page would honour it.
  try {
    const from = normalisePath(path);
    const hit = (await getRedirects())[from];
    if (hit && normalisePath(hit.destination) !== from) {
      const status = hit.statusCode === 302 || hit.statusCode === 307 ? 307 : 308;
      return new Response(null, { status, headers: { ...CLEAR, Location: hit.destination, "Cache-Control": "no-store" } });
    }
  } catch (error) {
    console.error("[legacy uploads] could not read redirects", error);
  }

  // A person who followed an old link gets a page with a way in; images and scripts get plain text.
  const isPage = request.headers.get("sec-fetch-dest") === "document" || (request.headers.get("accept") ?? "").includes("text/html");
  return new Response(isPage ? GONE_PAGE : "Not found", {
    status: 404,
    headers: { ...CLEAR, "Content-Type": isPage ? "text/html; charset=utf-8" : "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export const HEAD = GET;
