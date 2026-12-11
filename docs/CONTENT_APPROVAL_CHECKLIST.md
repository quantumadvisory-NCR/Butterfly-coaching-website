# Content approval checklist

Everything on the new site that the business owner needs to confirm, correct or supply before launch. Items are ordered by risk. Each one says where to change it in the admin.

Nothing below was guessed. Where the existing website was unclear or contradicted itself, the new site takes the cautious reading and waits for your answer.

## A. Must be confirmed before launch

### 1. The accreditation claim in the hero

The homepage (redesigned October 2026) says, as instructed:

> **Learning that stays. Coaching that transforms.**
> ICF-accredited coach training built on practice, spaced review and founder mentoring.

- [ ] Confirm BCA's current ICF accreditation covers what these lines imply. The site shows the ICF Level 1, 2 and 3 accreditation badges.
- [ ] Confirm "spaced review" describes something learners actually experience in your programmes. The phrase comes from the brief; the existing site does not use it.
- [ ] Confirm "founder mentoring" is accurate for every programme, including cohorts led by other faculty.

Change it in: **Pages > Home > Hero**.

### 1a. Hero proof points, trust line and photograph (added October 2026)

Each claim appears once on the homepage (owner, October 2026): the "ICF-accredited coach education · India" tag and the "ICF-accredited", "Founded by Anup Mittal, MCC" and "4,100+ hours of founder coaching" proof points were removed from the hero, and the founder section no longer repeats the 4,100+ figure; the statistics strip (1b) gives it.

| Shown | Source | Please check |
|---|---|---|
| Card on the photo: "Anup Mittal, MCC / Master Certified Coach, ICF" | Founder profile | None expected |
| "Join coaches learning through practice, reflection and feedback." | Written to avoid an unverified number | Replace with a count of coaches trained only once that number is confirmed |
| Small learner photos beside that line | Photos of people with approved testimonials | Same consent as item 5 |
| Hero photograph: Anup with learners at a practice table | Authentic BCA photo (`gallery/anup-with-table-group.jpg`) | Confirm consent of the people pictured. A background-removed ("cut-out") practice-lab photo of Anup with two or three learners would be the ideal replacement: upload it and choose it as the hero image |

Change them in: **Pages > Home > Hero** (proof points, trust line, photo crop and credential card).

### 1b. Figures in the statistics strip (added October 2026)

Only figures that already appear on the site are published: **4,100+** hours of one-to-one coaching by our founder, **3** ICF credential pathways, **24+** years of the founder's professional experience, founded **2022**.

- [ ] **Coaches trained** and **Organisations partnered** are prepared but empty, so they are hidden. Enter each number in **Pages > Home > Statistics strip** only once it is verified. Up to four filled-in figures show, in list order, so move a new one up the list if it should replace one of the four.

### 1c. Announcement bar (added October 2026)

The dark strip above the menu reads "Know about our next cohort · Limited seats · Reserve my seat" (since the owner's brief of 25 November 2026; "Reserve yours" from 22 November) and is switched on. If its text uses {date}, it stays hidden until a cohort date is entered, so visitors never see a placeholder, and hides itself the day after that date.

- [ ] When the next ACC cohort date is confirmed: **Settings > Header and announcement**, enter the **Cohort start date**, tick **Show the announcement bar**, save.

### 1d. Claims in the November 2026 homepage design

The new homepage design ("Butterfly Home Redesign") states facts that could not be checked against the existing website. They are in the homepage **draft** made by `npm run content:upgrade-home -- --apply`, exactly as the design has them, and nothing is live until the homepage is published. Confirm each one, or edit or remove it, in **Admin > Pages > Home** before publishing.

- [ ] **"1 of 4 in India", "One of about 46 academies worldwide accredited by ICF at all three levels" .** The hero's dark sticker and the accreditation spotlight heading. The research in [RESEARCH.md](RESEARCH.md) left a similar claim out (item 3) because it could not be evidenced. The design cites "ICF's published data": keep it only if you have that source. To remove it: clear the **Dark sticker** fields in the hero, and edit the spotlight's heading.
- [ ] **Live online, in English, join from anywhere.** The globe badge beside the hero photo, "Every level runs live online, in English." above the fees table, and the community introduction. The programme pages say "English, with Hindi support" and do not mention online delivery.
- [x] **"instalments available".** The handwritten note under the fees table. No longer shown: removed from the homepage on 22 November 2026.
- [ ] **Countries learners join from.** India, UAE, Singapore, Indonesia, UK and USA in "A global learning community". List only places learners really join from.
- [x] **"takes 2 minutes".** The handwritten note beside the hero button. No longer shown: the brief of 25 November 2026 removed every handwritten note.
- [ ] **Fees, dates and session times.** The fees table shows these only when they are entered in **Programmes** (fee) and the programme's cohorts (dates and schedule); until then it says "Ask us for the current fee". The design file's placeholders (`[DD Month]`, `[____]`, `[X] countries`, a second story "from a learner outside India") were not carried over.
- [ ] **The butterfly picture.** The monarch that flies across the pages (`public/images/brand/butterfly-monarch.webp`) was supplied by the owner on 1 November 2026 and its white background removed. It looks like a stock illustration: confirm the site has the right to use it.
- [ ] **The programme guide.** "Get the programme guide" asks only for an email address. Each request arrives in **Enquiries** as a "Programme guide request" (and by email, once notifications are set up); someone needs to reply with the guide. The visitor is told "We'll send you the guide shortly".

### 2. Level 3 (MCC) accreditation

Your existing site disagrees with itself. The MCC page says "ICF Level 3 accredited" and shows a Level 3 badge; the founder's page says BCA is "on its way to achieve Level 3 accreditation".

**Resolved on 10 October 2026:** the owner confirmed that BCA holds ICF Level 3 accreditation. The new site now calls Level 3 accredited and shows the Level 3 badge on the homepage, the About page, the programme card and the MCC page.

- [x] Level 3 accreditation confirmed by the owner.
- [ ] Update or remove the "on its way to achieve Level 3 accreditation" sentence on the old site's founder page if that site stays online, so the two do not disagree.

If this ever changes, open **Programmes > Level 3: MCC Programme > Accreditation** and change the status. The badge on the card and the programme page follows that setting. The badge strips on the homepage and the About page are edited under **Pages**.

### 3. Programme hours

| Programme | Shown on the new site | Please check |
|---|---|---|
| Level 1: ACC | 77 hours education, 10 hours mentoring, 75 hours coaching experience | Your overview page said 60 and 100. ICF's ACC credential asks for 100 experience hours: is 75 the hours within the programme? |
| Level 2: PCC | 140 hours education, 10 hours mentoring, 500 hours experience | Your overview page said 125 |
| Level 3: MCC | 95 hours education, 2,500 hours experience | Your overview page said 200. Mentor coaching hours were not stated |

- [ ] Confirm or correct each figure in **Programmes > (programme) > Hours and format**. Leave a field empty to hide that fact.

### 4. Fees, dates, duration and format

None of these appear anywhere on your existing site, so none appear on the new one. FAQs say "we share current fees and dates when you speak with us".

- [ ] Add fees in **Programmes > Fees and dates** if you want them public.
- [ ] Add cohort dates in the same place. They appear on the programme page automatically, and past cohorts drop off by themselves.
- [ ] Add duration and format (for example "Live online") under **Hours and format**.
- [ ] Upload a brochure PDF under **Images and brochure** if you have one. The programme page then offers it as a download.

### 5. Testimonials

All twelve were migrated word for word from your existing site and are marked **Approved**, since you had already published them.

- [ ] Confirm each person still consents to appearing on the new site, with their photograph.
- [x] Spelling of **Cecilia Freitas** corrected by the owner on 11 December 2026 (it read "Cecilla Fretias").
- [ ] Check the spelling of **Vijay Srinivasan** (the testimonial spelt it "Sriniwasan").
- [ ] Kanika Vijai and Vijay Srinivasan appear both as faculty and as testimonial authors. Confirm you are comfortable with that.
- [ ] Add each person's role or organisation if they agree.

Change them in: **Testimonials**. The short extracts on the homepage are exact phrases from each testimonial; the system refuses an extract that rewords the original.

### 6. Client logos

Amazon, upGrad, Vi and Axis Bank logos appear on the Corporate Programmes page under "Organisations our founder has worked with", as they did on your existing site.

- [ ] Confirm you have permission to display each logo. If unsure, remove the logos in **Pages > Corporate Programmes > Trust strip**.
- [ ] The logo files from the old site are small (200 px wide). Supply sharper versions if you can.

### 7. Legal pages

The Privacy Policy and Terms of Use were written to describe how this website actually handles data. They are drafts and say so at the top.

- [ ] Have both reviewed by your legal adviser, including against India's Digital Personal Data Protection Act.
- [ ] Remove the italic "drafted for review" line from each once approved.

Change them in: **Pages > Privacy Policy** and **Pages > Terms of Use**.

### 8. The logo on a white background

Your logo file has white lettering, designed for dark backgrounds. For the white header, the same artwork is used with the lettering recoloured navy. The butterfly is unchanged.

- [ ] Approve this variant, or supply an official light-background logo and upload it in **Settings > Brand and logo**.

## B. Blog articles

Thirteen articles were imported unchanged from your existing blog, at their original addresses.

### 9. One article is held back as a draft

**"Unleash Your Wings of Confidence with Butterfly Coaching Academy!"** states outcome percentages for BCA participants (for example "90% reported an increase in self-confidence within the first month") and quotes three unnamed participants. These could not be verified, so the article is saved as a **draft** and its old address temporarily redirects to the blog.

- [ ] If the survey figures and quotes are genuine and you can stand behind them: set the article to **Published** in **Blog**, then switch off its redirect in **Redirects**.
- [ ] If not: edit them out first, or leave the article unpublished.

### 10. Statistics in other articles

Nine other published articles quote general statistics, mostly from named studies or with a reference link.

- [ ] Review these and remove any figure you cannot source: The Power of Habits; Elevate Your Career; Unleashing The Power of Effective Communication; Are your goals further away than ever?; Fluttering Focus; Unleash the Power of the Butterfly Effect in Coaching; The Power of Goal Attainment; The Power of Clear Communication; Fluttering Insights.

### 11. Blog images

The old featured images had unclear licences (several were stock illustrations), so each article now uses an image from the new photography set.

- [ ] Replace any you would like to change in **Blog > (article) > Featured image**.

## C. New copy written for this site

Section headings, summaries and FAQs were rewritten for clarity from the facts on your existing pages. Please read these with particular care:

- [ ] **Home**: "Why learners choose BCA", "The learning journey" and the six FAQs.
- [ ] **Programmes**: the comparison table, the iKAN descriptions, "How we build real capability".
- [ ] **Individual and Executive Coaching > How an engagement works**: three steps written to describe a typical start. Your existing site did not describe the process, so please correct this to match what you really do.
- [ ] **Corporate Programmes > Power of Presence**: your existing site gave it the same description as Leader as a Coach. Please supply the real one.
- [ ] **About BCA > Accreditation and credentials**.
- [ ] **Faculty**: each short biography was condensed from the person's own profile page. Ask each faculty member to approve theirs.
- [ ] **Programme FAQs** on each programme page.
- [ ] Every page's **search title and description** (under "Search and sharing" on each page).

## D. Claims from the old site that were deliberately left out

Add these back only if you can evidence them.

- "One of the only 4 organizations based out of India that supports coaches at this level" (MCC page).
- "A growing community of more than 100+ satisfied coaches".
- The ICF Foundation scholarship cohort ("currently leading his second cohort").
- Individual results quoted on a faculty profile (percentage improvements).
- "Trusted names in the world of coaching" and similar superlatives.

## E. Things only you can supply

- [ ] **Social media links** (LinkedIn, Instagram, YouTube and so on): **Settings > Social links**. None were on the old site, so the footer shows none.
- [ ] **A booking link** (Calendly, Cal.com or similar): **Settings > Booking and analytics**. Until then, "Book a discovery call" opens the enquiry form as a discovery-call request.
- [ ] **Where enquiry emails should go**, and a sending address. See [DEPLOYMENT.md](DEPLOYMENT.md).
- [ ] **Analytics IDs** if you use Google Analytics or Tag Manager.
- [ ] **A Google Maps embed link** if you want a map on the Contact page. Note the registered address is a residential flat: you may prefer no map.
- [ ] **Authentic photographs** of cohorts and sessions, to replace generated images over time. See [IMAGE_ASSETS.md](IMAGE_ASSETS.md).
- [ ] **Gallery captions**: the event photographs have general captions. Add the event names if you wish.
- [ ] **Faculty LinkedIn link for Vijay Srinivasan**: the old site linked to the wrong profile, so none is shown.

## F. Added on 27 November 2026

- [ ] **"Organisations our founder has worked with"** (homepage, under the FAQ): Axis Bank, upGrad, Vi and Amazon logos, taken from the old site. Confirm the wording and that the logos may be shown.
- [ ] **The founder video** (`public/videos/anup-mittal-who-we-are.mp4`, from the WhatsApp video of 27 November 2026, compressed to 720p). It has no captions yet; a captions file would make it accessible to people who cannot hear it.
- [ ] **"Recognised by the ICF Foundation"** (About page): the Certificate of Participation for providing 10 scholarships to the 2026 ICF Foundation Scholarship Program, and the two sentences beside it.
- [ ] **Brochures:** the fees table shows "Brochure (PDF)" under each level's "Enroll" button. Until a PDF is uploaded in Admin > Programmes > Images and brochure, the link leads to the programme guide form. None are uploaded yet.

## Sign-off

| | Name | Date |
|---|---|---|
| Accreditation wording and programme facts approved | | |
| Testimonials and photographs approved | | |
| Legal pages approved | | |
| All other copy approved | | |
