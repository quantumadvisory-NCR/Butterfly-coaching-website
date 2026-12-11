/**
 * The old WordPress contact form (Contact Form 7) talked to these addresses. A visitor whose
 * browser still shows the cached old contact page (WordPress asked browsers to keep pages for
 * 31 days; the site moved on 11 December 2026) would otherwise press Send and watch the form
 * spin for ever while the message is lost. Instead they are told to reload, and the browser is
 * told to drop its cached copy of the old site, so the reload shows the new contact form.
 * Nothing is stored: these requests carry none of the new form's spam protection.
 */
const HEADERS = { "Clear-Site-Data": '"cache"', "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8" };

const OUT_OF_DATE =
  "This page is out of date: our website has a new version. Please reload the page (press F5, or pull down on a phone) and send your message again. Your message has not been sent.";

type Params = { params: Promise<{ id: string; action: string[] }> };

export async function POST(request: Request, { params }: Params) {
  const { id, action } = await params;
  let unitTag = "";
  try {
    const form = await request.formData();
    unitTag = String(form.get("_wpcf7_unit_tag") ?? "");
  } catch {
    // Not form data: answer the same way.
  }
  if (action[0] === "feedback" && action.length === 1) {
    return Response.json(
      { contact_form_id: Number(id) || 0, status: "mail_failed", message: OUT_OF_DATE, posted_data_hash: "", into: unitTag ? `#${unitTag}` : "", invalid_fields: [] },
      { headers: HEADERS },
    );
  }
  return Response.json({}, { headers: HEADERS });
}

export async function GET(_request: Request, { params }: Params) {
  const { action } = await params;
  // The form's live validation rules: none, so the old form lets the visitor press Send and see the message above.
  if (action.join("/") === "feedback/schema") {
    return Response.json({ version: "Contact Form 7 SWV Schema 2024-10", locale: "en_US", rules: [] }, { headers: HEADERS });
  }
  return Response.json({}, { headers: HEADERS });
}
