# Email setup: send the programme guide to every visitor who asks

**Status: live since 11 December 2026.** The domain is verified in Resend (records on
`send`, `rsend` and `resend._domainkey` at GoDaddy), and `RESEND_API_KEY` and
`EMAIL_FROM` are set in Vercel Production. The steps below are done; keep them for
reference or to set email up again.

When someone types their email into **Get the programme guide**, the website
already does three things:

1. the guide (the PDF chosen in **Admin > Settings > Downloads**) starts
   downloading in their browser;
2. the request is saved in **Admin > Enquiries**;
3. once email is set up (below), two emails go out:
   - to the visitor: "Your programme guide from Butterfly Coaching Academy",
     with the PDF attached and a **Download the programme guide (PDF)** button;
   - to the academy: "New programme guide request from …", with a link to the
     request in the admin.

Until email is set up, step 3 is skipped quietly: the download and the saved
request still work. The website sends email through **Resend**. Its free plan has
a daily and a monthly limit; check <https://resend.com/pricing> if you expect more
than about 100 requests a day.

## What you need

- Access to the DNS settings of `butterflycoachingacademy.com`: the place where the
  domain is managed, such as GoDaddy, Hostinger, Namecheap or Cloudflare.
- Access to the Vercel project `butterfly-coaching-website`.

The website is at <https://butterflycoachingacademy.com> and the emails come from
`guide@butterflycoachingacademy.com` (both live since 11 December 2026).
`NEXT_PUBLIC_SITE_URL` sets every link in the emails, so in Vercel Production it is
`https://butterflycoachingacademy.com`. A Gmail address cannot be used as the sender.

## Steps

1. **Create a Resend account** at <https://resend.com> (sign up, then confirm your email).
2. **Add your domain.** In Resend, open **Domains > Add domain** and enter
   `butterflycoachingacademy.com`. If it asks for a region, choose the one closest to India.
3. **Copy the DNS records into your domain's settings.** Resend lists about three
   records: an MX record and a TXT (SPF) record on `send`, and a TXT (DKIM)
   record on `resend._domainkey`. In your domain provider's DNS page, add each one
   exactly as shown: type, name and value. Leave your existing records, especially
   your current MX records for email, as they are.
4. **Verify.** Back in Resend, press **Verify DNS records**. It usually turns
   green within minutes; it can take a few hours.
5. **Create an API key.** In Resend, open **API Keys > Create API key**. Name it
   `BCA website`, choose **Sending access** and your domain, then copy the key. It
   starts with `re_` and is shown only once.
6. **Add three settings in Vercel.** Open the project, then **Settings >
   Environment Variables**, and add for **Production**:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | the key from step 5 (tick **Sensitive**) |
   | `EMAIL_FROM` | `Butterfly Coaching Academy <guide@butterflycoachingacademy.com>` |
   | `ENQUIRY_NOTIFY_TO` | optional: where the academy's notices go, for example `contact@butterflycoachingacademy.com`. Several addresses can be separated by commas. If empty, the contact email in **Admin > Settings** is used. |

   The part before `@` in `EMAIL_FROM` can be any word (`guide`, `hello`,
   `website`). It does not need a mailbox.
7. **Redeploy.** In Vercel, open **Deployments**, then the menu (**⋯**) on the
   latest one, then **Redeploy**. New settings only apply to a new deployment.
8. **Test it.** On the live site, enter your own email in **Get the programme
   guide** (one that has not asked for it twice already today). Within a minute you should have:
   - the guide email, with the PDF attached and the download button;
   - the academy's notice.

   In **Admin > Enquiries** the request then reads "The guide was emailed to
   them automatically." If the guide email is in Spam, mark it **Not spam** once.
   Gmail and Outlook learn from that, and the verified domain from step 4
   builds trust over the first few days.

## Good to know

- When a visitor replies to the guide email, the reply goes to the contact email in **Admin >
  Settings > Contact details**, so it reaches the academy's normal inbox.
- To change the PDF that is sent, upload a new one in **Admin > Media** and choose it in
  **Admin > Settings > Downloads**. The download and the email both use it.
- The form accepts up to 5 requests in 15 minutes from the same connection. On top of that,
  each inbox is sent the guide by email at most twice a day (name+anything@ and, for Gmail,
  dotted versions of a name count as the same inbox), and the site sends at most 200 guide
  emails a day in all. A request over a limit is still saved, the PDF still downloads and the
  team is still told; only the guide email is skipped, and the enquiry does not say it was
  emailed. The daily counts start again at 05:30 India time.
- If an email fails (for example, the key was deleted), the request is still saved and the
  download still works. The admin enquiry shows the notice status.
- For developers: keep `RESEND_API_KEY` empty in `.env.local`. A local server with a key
  would email real visitors and the team, with `localhost` links. `.env.example` explains
  how to test email safely.
