"use client";

import { DEFAULT_SETTINGS } from "@/lib/settings";

// Replaces the whole page when even the site's layout fails, so it carries its own
// document and plain inline styles (the site's stylesheet is not loaded here).
const contact = DEFAULT_SETTINGS.contact;

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fcfcfc", color: "#2b2b2b" }}>
        <title>Something went wrong | Butterfly Coaching Academy</title>
        <main style={{ maxWidth: "36rem", margin: "0 auto", padding: "4rem 1.25rem", lineHeight: 1.6 }}>
          <p style={{ fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", fontSize: "0.8rem", color: "#6b6b6b" }}>
            Butterfly Coaching Academy
          </p>
          <h1 style={{ fontSize: "2rem", lineHeight: 1.2, margin: "0.5rem 0 1rem" }}>Something went wrong</h1>
          <p>Sorry, the website did not load. Please try again in a moment. If it keeps happening, we are happy to help:</p>
          <p>
            Phone: <a href={`tel:${contact.phoneE164}`}>{contact.phoneDisplay}</a>
            <br />
            Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: "1rem", padding: "0.8rem 1.6rem", border: 0, borderRadius: "999px", background: "#f5b700", color: "#1f1f1f", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
