"use client";

import Link from "next/link";
import { useEffect } from "react";
import { HeaderFlourish } from "@/components/ui/effects";

// Shown between the site's header and footer when a page fails to load. Those still carry the
// live phone, WhatsApp and email from Site settings, so this page points to them rather than
// repeating details that could be out of date. (If the layout itself fails, global-error.tsx shows.)
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="relative isolate overflow-hidden bg-page">
      <HeaderFlourish />
      <div className="container-site relative py-16 md:py-24">
        <div className="max-w-xl">
          <p className="eyebrow mb-3">Something went wrong</p>
          <h1 className="text-h1">This page did not load</h1>
          <p className="mt-4 text-lead">
            Sorry, something went wrong on our side. Please try again in a moment. If it keeps happening, our phone, WhatsApp and email
            are at the bottom of this page, and we are happy to help.
          </p>
          <div className="mt-8 flex flex-col gap-3 min-[26rem]:flex-row">
            <button type="button" onClick={() => retry()} className="btn btn-primary">
              Try again
            </button>
            <Link href="/contact-us/" className="btn btn-secondary">
              Contact us
            </Link>
          </div>
          <p className="mt-6">
            <Link href="/" className="text-link">
              Back to the homepage
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
