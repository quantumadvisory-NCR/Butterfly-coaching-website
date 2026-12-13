"use server";

import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { describeUtm } from "@/lib/campaign";
import { getMediaMap, getSettings } from "@/lib/content/public";
import { db } from "@/lib/db";
import { enquiries, newsletterSubscribers, programmes } from "@/lib/db/schema";
import { emailConfigured, escapeHtml, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/env";
import { sanitisePlainText } from "@/lib/sanitise";
import { issueFormToken, mailboxKey, privateKey, rateLimit, verifyFormToken } from "@/lib/security";
import { openMasterClasses } from "@/lib/settings";
import { downloadHref } from "@/lib/utils";
import { ENQUIRY_LABELS, type FormState, enquirySchema, newsletterSchema } from "@/lib/validation/forms";

const GENERIC_ERROR = "Sorry, something went wrong on our side. Please try again, or contact us by phone or WhatsApp.";
const TOO_MANY = "You have sent several messages in a short time. Please wait a few minutes and try again.";

/** Called by forms when a visitor starts typing. See verifyFormToken(). */
export async function getFormToken(): Promise<string> {
  return issueFormToken();
}

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

function echo(formData: FormData, keys: string[]) {
  const values: Record<string, string> = {};
  for (const key of keys) {
    const value = formData.get(key);
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

const ENQUIRY_FIELDS = ["type", "name", "email", "phone", "organisation", "roleTitle", "programmeId", "teamSize", "message", "consentMarketing"];

export async function submitEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = echo(formData, ENQUIRY_FIELDS);
  // Tick boxes share one name, so read every value. Kept so a failed submission keeps the ticks.
  const tickedClasses = formData.getAll("classes").map(String).slice(0, 20);
  if (formData.get("type") === "masterclass") values.classes = tickedClasses.join(",");

  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (formData.get("website")) redirect("/thank-you/");

  const parsed = enquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: fieldErrors(parsed.error.issues),
      values,
    };
  }

  if (!verifyFormToken(String(formData.get("token") ?? ""))) {
    return {
      status: "error",
      message: "We could not verify this submission. Please refresh the page and send the form again.",
      values,
    };
  }

  let enquiryId: string;
  try {
    if (!(await rateLimit("enquiry", 5, 15 * 60))) return { status: "error", message: TOO_MANY, values };

    const input = parsed.data;
    const settings = await getSettings();
    let programmeName: string | null = null;
    if (input.programmeId) {
      const [programme] = await db().select({ name: programmes.name }).from(programmes).where(eq(programmes.id, input.programmeId)).limit(1);
      programmeName = programme?.name ?? null;
    }
    // Master classes are matched against Settings, so only real class names are ever stored.
    const classNames =
      input.type === "masterclass" ? openMasterClasses(settings).filter((c) => tickedClasses.includes(c.slug)).map((c) => c.name) : [];
    const interest = programmeName ?? (classNames.length > 0 ? classNames.join("; ") : null);

    let utm: Record<string, string> | null = null;
    try {
      const raw = input.utm ? (JSON.parse(input.utm) as Record<string, unknown>) : null;
      if (raw) {
        utm = Object.fromEntries(
          Object.entries(raw)
            .filter(([key, value]) => key.startsWith("utm_") && typeof value === "string")
            .map(([key, value]) => [key, sanitisePlainText(String(value)).slice(0, 120)]),
        );
      }
    } catch {
      utm = null;
    }

    const [row] = await db()
      .insert(enquiries)
      .values({
        type: input.type,
        name: sanitisePlainText(input.name),
        email: input.email,
        phone: input.phone,
        organisation: input.organisation ? sanitisePlainText(input.organisation) : null,
        roleTitle: input.roleTitle ? sanitisePlainText(input.roleTitle) : null,
        programmeId: programmeName ? input.programmeId : null,
        programmeInterest: interest,
        teamSize: input.teamSize,
        message: sanitisePlainText(input.message),
        consentMarketing: input.consentMarketing,
        sourcePath: input.sourcePath,
        referrer: input.referrer,
        utm,
      })
      .returning({ id: enquiries.id });
    enquiryId = row!.id;

    // Notify the team. Failure to send never loses the enquiry: it is already stored.
    const to = (process.env.ENQUIRY_NOTIFY_TO || settings.contact.email).split(",").map((s) => s.trim()).filter(Boolean);
    const lines: [string, string | null][] = [
      ["Type", ENQUIRY_LABELS[input.type]],
      ["Name", input.name],
      ["Email", input.email],
      ["Phone", input.phone],
      ["Organisation", input.organisation],
      ["Role", input.roleTitle],
      ["Interested in", interest],
      ["Team size", input.teamSize],
      ["Message", input.message || null],
      ["Sent from", input.sourcePath],
      ["Came from", describeUtm(utm)],
    ];
    const present = lines.filter((line): line is [string, string] => Boolean(line[1]));
    const adminLink = `${siteUrl()}/admin/enquiries/${enquiryId}/`;
    const id = enquiryId;
    // Sent after the reply (11 December 2026), so the visitor reaches the thank-you page without waiting for the email service.
    after(async () => {
      try {
        const result = await sendEmail({
          to,
          replyTo: input.email,
          subject: `New ${ENQUIRY_LABELS[input.type].toLowerCase()} from ${input.name}`,
          text: `${present.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen in the admin: ${adminLink}`,
          html: `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${present
            .map(([k, v]) => `<tr><td style="color:#555;vertical-align:top"><b>${escapeHtml(k)}</b></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
            .join("")}</table><p style="font-family:sans-serif;font-size:14px"><a href="${adminLink}">Open in the admin</a></p>`,
        });
        await db().update(enquiries).set({ notificationStatus: result }).where(eq(enquiries.id, id));
      } catch (error) {
        console.error("[enquiry] could not send the team notice", error);
      }
    });

    // Optional: a failure here must not tell the visitor their (already saved) enquiry failed.
    if (input.consentMarketing) {
      await db()
        .insert(newsletterSubscribers)
        .values({ email: input.email, name: sanitisePlainText(input.name), sourcePath: input.sourcePath })
        .onConflictDoNothing()
        .catch((error) => console.error("[enquiry] newsletter opt-in failed", error));
    }
  } catch (error) {
    console.error("[enquiry] failed to store enquiry", error);
    return { status: "error", message: GENERIC_ERROR, values };
  }

  redirect(`/thank-you/?type=${parsed.data.type}`);
}

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("website")) return { status: "success", message: "Thank you. You are on the list." };

  const parsed = newsletterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error.issues), values: echo(formData, ["email"]) };
  }
  if (!verifyFormToken(String(formData.get("token") ?? ""), 1)) {
    return { status: "error", message: "We could not verify this submission. Please try again.", values: echo(formData, ["email"]) };
  }
  try {
    if (!(await rateLimit("newsletter", 5, 15 * 60))) return { status: "error", message: TOO_MANY };
    // The unique index is on lower(email), which the query builder cannot target, hence raw SQL.
    await db().execute(sql`
      insert into newsletter_subscribers (email, source_path)
      values (${parsed.data.email}, ${parsed.data.sourcePath})
      on conflict (lower(email)) do update set status = 'subscribed', updated_at = now()
    `);
  } catch (error) {
    console.error("[newsletter] failed to subscribe", error);
    return { status: "error", message: GENERIC_ERROR };
  }
  return { status: "success", message: "Thank you. You are on the list." };
}

/**
 * "Get the programme guide": an email address only. Saved in Enquiries as a
 * "Programme guide request"; the guide (Settings > Downloads) downloads at once,
 * and when email is set up the visitor is also emailed it and the team is told.
 */
/** The name the programme guide gets on the visitor's device. */
const GUIDE_FILENAME = "BCA-Programme-Guide-2026.pdf";

export async function requestGuide(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = echo(formData, ["email"]);
  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (formData.get("website")) return { status: "success", values };

  const parsed = newsletterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error.issues), values };
  if (!verifyFormToken(String(formData.get("token") ?? ""), 1)) {
    return { status: "error", message: "We could not verify this request. Please try again.", values };
  }
  const { email, sourcePath } = parsed.data;
  let download: FormState["download"];
  let emailed = false;
  try {
    if (!(await rateLimit("guide", 5, 15 * 60))) return { status: "error", message: TOO_MANY, values };
    const settings = await getSettings();
    const message = "Please send me the programme guide: fees, dates and session times.";
    const [row] = await db()
      .insert(enquiries)
      // There is no name on this form; the address stands in for it in the inbox.
      .values({ type: "guide", name: email, email, message, sourcePath })
      .returning({ id: enquiries.id });
    const adminLink = `${siteUrl()}/admin/enquiries/${row!.id}/`;
    const to = (process.env.ENQUIRY_NOTIFY_TO || settings.contact.email).split(",").map((s) => s.trim()).filter(Boolean);
    download = await guideDownload();
    const guide = download;
    // The visitor gets the guide by email as well when email is set up (see docs/EMAIL_SETUP.md): at most
    // twice a day per inbox and 200 a day in all, so the form cannot be used to flood someone's inbox or
    // spend the sending allowance. If the check itself fails, no visitor email (the download and the
    // team notice still go ahead).
    const mayEmail =
      Boolean(guide) &&
      emailConfigured() &&
      (await rateLimit("guide-email", 2, 24 * 60 * 60, privateKey(mailboxKey(email)))
        .then((ok) => ok && rateLimit("guide-email-all", 200, 24 * 60 * 60, "all"))
        .catch((error) => {
          console.error("[guide] could not check the guide email limits", error);
          return false;
        }));
    emailed = mayEmail;
    // Both emails go out after the reply, so the guide starts downloading at once.
    after(async () => {
      try {
        const [result, sentGuide] = await Promise.all([
          sendEmail({
            to,
            replyTo: email,
            subject: `New ${ENQUIRY_LABELS.guide.toLowerCase()} from ${email}`,
            text: `${email} asked for the programme guide (fees, dates and session times).\nSent from: ${sourcePath ?? "the website"}\n\nOpen in the admin: ${adminLink}`,
            html: `<p style="font-family:sans-serif;font-size:14px"><b>${escapeHtml(email)}</b> asked for the programme guide (fees, dates and session times).<br>Sent from: ${escapeHtml(sourcePath ?? "the website")}</p><p style="font-family:sans-serif;font-size:14px"><a href="${adminLink}">Open in the admin</a></p>`,
          }),
          guide && mayEmail ? sendGuide(email, guide, settings.contact.email) : Promise.resolve("skipped" as const),
        ]);
        await db()
          .update(enquiries)
          .set({ notificationStatus: result, message: sentGuide === "sent" ? `${message}\n\nThe guide was emailed to them automatically.` : message })
          .where(eq(enquiries.id, row!.id));
      } catch (error) {
        console.error("[guide] could not send the emails", error);
      }
    });
  } catch (error) {
    console.error("[guide] failed to store the request", error);
    return { status: "error", message: GENERIC_ERROR, values };
  }
  return { status: "success", values: { email }, download, emailed };
}

/** Emails the visitor their programme guide: attached, with a download link in case the attachment is stripped. */
async function sendGuide(email: string, download: NonNullable<FormState["download"]>, replyTo: string) {
  const site = siteUrl();
  // Links to our own site carry a query string. Besides showing in analytics where the visit came from, it
  // makes a fresh address: the old WordPress site told browsers to keep its pages (and a 404 for the PDF)
  // for 31 days, and a browser holding one would otherwise show that instead of the new site.
  const own = new URL(site).origin;
  const tagged = (href: string) => {
    const link = new URL(href, site);
    if (link.origin === own) {
      link.searchParams.set("utm_source", "programme-guide");
      link.searchParams.set("utm_medium", "email");
    }
    return link.toString();
  };
  const url = tagged(download.href);
  const home = tagged("/");
  const logo = new URL("/images/brand/bca-logo-email.png", site).toString();
  // The owner's own wording (13 December 2026), emoji and all. The PDF is also attached.
  const p = (html: string, extra = "") => `<p style="margin:0 0 16px;${extra}">${html}</p>`;
  return sendEmail({
    to: [email],
    replyTo: replyTo || undefined,
    subject: "Your programme guide from Butterfly Coaching Academy 🦋",
    text: [
      "Hello there! 🦋",
      "Thank you for choosing Butterfly Coaching Academy!",
      "We're delighted to have you here. 💛",
      "Your requested guide is ready, and we're excited for you to explore it!",
      "📖 Your guide is just one click away.",
      `DOWNLOAD YOUR FREE GUIDE: ${url}`,
      "We hope this resource brings you valuable insights, fresh perspectives, and practical guidance to support you on your journey of personal growth and transformation.",
      "At Butterfly Coaching Academy, we believe that every individual has the potential to grow, transform, and create a more fulfilling life. We're happy to be a small part of your journey.",
      "✨ A little reminder: Every great transformation begins with a single step. We're glad you've taken yours!",
      "Should you have any questions or need assistance, simply reply to this email. We'd love to hear from you.",
      "With warmth and gratitude,\nTeam Butterfly Coaching Academy 🦋\nGrow. Transform. Flourish.",
      home,
    ].join("\n\n"),
    html: `<div style="background:#f6f4ef;padding:24px 12px">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#2b2b2b">
<p style="margin:0 0 24px"><img src="${escapeHtml(logo)}" width="180" height="50" alt="Butterfly Coaching Academy" style="display:block;border:0;height:auto"></p>
${p("Hello there! 🦋", "font-size:18px")}
${p("<strong>Thank you for choosing Butterfly Coaching Academy!</strong>")}
${p("We're delighted to have you here. 💛")}
${p("Your requested guide is ready, and we're excited for you to explore it!")}
${p("📖 <strong>Your guide is just one click away.</strong>")}
<p style="margin:8px 0 28px;text-align:center"><a href="${escapeHtml(url)}" style="display:inline-block;background:#f5b700;color:#1f1f1f;font-weight:bold;letter-spacing:0.04em;text-decoration:none;padding:14px 28px;border-radius:999px">DOWNLOAD YOUR FREE GUIDE</a></p>
${p("We hope this resource brings you valuable insights, fresh perspectives, and practical guidance to support you on your journey of personal growth and transformation.")}
${p("At <strong>Butterfly Coaching Academy</strong>, we believe that every individual has the potential to grow, transform, and create a more fulfilling life. We're happy to be a small part of your journey.")}
${p("✨ <strong>A little reminder:</strong> Every great transformation begins with a single step. We're glad you've taken yours!")}
${p("Should you have any questions or need assistance, simply reply to this email. We'd love to hear from you.")}
<p style="margin:24px 0 0">With warmth and gratitude,<br><strong>Team Butterfly Coaching Academy</strong> 🦋<br><span style="color:#6b6b6b">Grow. Transform. Flourish.</span></p>
<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #eeeeee;font-size:13px;color:#8a8a8a"><a href="${escapeHtml(home)}" style="color:#8a8a8a">${escapeHtml(site.replace(/^https?:\/\//, ""))}</a></p>
</div>
</div>`,
    // Resend fetches the file itself, so it must be on a public https address (the live site).
    attachments: url.startsWith("https://") ? [{ filename: download.filename, path: url }] : undefined,
  });
}

/** The programme guide PDF (Settings > Downloads), as a link that downloads it; none until one is set. */
async function guideDownload(): Promise<FormState["download"]> {
  try {
    const [settings, media] = await Promise.all([getSettings(), getMediaMap()]);
    const file = media[settings.downloads.programmeGuide ?? ""];
    if (!file || file.kind !== "file") return undefined;
    return { href: downloadHref(file.url, GUIDE_FILENAME), filename: GUIDE_FILENAME };
  } catch {
    return undefined; // the request is saved either way; the guide also goes by email
  }
}
