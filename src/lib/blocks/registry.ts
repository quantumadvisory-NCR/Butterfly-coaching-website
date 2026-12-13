/**
 * Page builder blocks. Each block declares its editable fields once; the type,
 * validator and admin form are all derived from that declaration.
 * Renderers live in src/components/blocks and are keyed by `type`.
 */
import { type DataOf, type Field, collectMediaIds, defaultsFor, mapRichText, objectSchema } from "./fields";

const link = <N extends string>(name: N, label: string, help?: string) => ({ type: "link", name, label, help }) as const;

/** Help for text fields that accept the design's emphasis markup (see components/ui/emphasis.tsx). */
const EFFECTS =
  "Headings show their words plainly, in one colour. In body text, marks set words in bold: **words**, ++words++, __words__, ((words)) or [[words]]; ==words== also adds the yellow highlighter.";

/** Options every block shares. */
const shared = [
  {
    type: "select",
    name: "background",
    label: "Background",
    help: "The standard page background suits almost every section. Use white sparingly, for a section that should stand forward.",
    // The stored value stays "cream" (the theme it was named after) so saved pages keep working. Older pages stored
    // "white" or "sky"; all three render as the page background, and saving converts them to "cream".
    options: [
      { value: "cream", label: "Page background (standard)" },
      { value: "surface", label: "White" },
      { value: "lavender", label: "Light gray band (homepage design)" },
    ],
  },
  {
    type: "text",
    name: "anchor",
    label: "Anchor ID",
    help: "Optional. Lets you link straight to this section, e.g. /about-us/#faculty.",
    maxLength: 40,
  },
] as const satisfies readonly Field[];

/* ---- field sets ---------------------------------------------------------- */

const hero = [
  {
    type: "select",
    name: "variant",
    label: "Layout",
    options: [
      { value: "home", label: "Homepage hero (large, split)" },
      { value: "page", label: "Page header (compact)" },
    ],
  },
  {
    type: "text",
    name: "eyebrow",
    label: "Small label above the heading",
    help: 'On the homepage it sits in a pill with a pulsing dot; separate phrases with " · ".',
    maxLength: 90,
  },
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 90 },
  {
    type: "text",
    name: "headingAccent",
    label: "Second line of the heading (homepage)",
    help: 'Optional. Shown on its own line, with its last word over a yellow underline, e.g. "Coaching that transforms."',
    maxLength: 90,
  },
  { type: "textarea", name: "subheading", label: "Supporting statement", help: EFFECTS, maxLength: 320, rows: 3 },
  link("primaryCta", "Primary button"),
  link("secondaryCta", "Secondary button", 'On the homepage an outlined button beside the main one, e.g. "Get the programme guide" linking to #programme-guide (the form below).'),
  {
    type: "boolean",
    name: "guideForm",
    label: "Show the programme guide form (homepage)",
    help: "An email box that asks for the free programme guide. Requests arrive in Enquiries as \"Programme guide request\" so the team can send it.",
  },
  {
    type: "text",
    name: "guideLabel",
    label: "Guide form label (homepage)",
    help: `${EFFECTS}`,
    maxLength: 90,
  },
  { type: "image", name: "image", label: "Image" },
  {
    type: "image",
    name: "imageTall",
    label: "Tall image for wide screens",
    help: "Optional portrait crop shown beside the heading on laptops and desktops. Leave empty to reuse the main image.",
  },
  {
    type: "list",
    name: "slides",
    label: "More photographs for a slideshow (homepage)",
    help: "Optional. Add one or more and the arched frame becomes a slideshow: it starts with the Image above and slides to the next photograph every few seconds. Visitors can pause it or pick a photograph.",
    itemLabel: "Photograph",
    max: 4,
    fields: [{ type: "image", name: "image", label: "Photograph" }],
  },
  {
    type: "select",
    name: "imageFocus",
    label: "Photo crop (homepage)",
    help: "Which part of the photograph stays in view inside the arched frame.",
    options: [
      { value: "focal", label: "Use the image's focal point" },
      { value: "left", label: "Keep the left side in view" },
      { value: "right", label: "Keep the right side in view" },
    ],
  },
  {
    type: "list",
    name: "badges",
    label: "Badges under the photograph (homepage)",
    help: "Up to three, e.g. the ICF accreditation marks, all shown the same size.",
    itemLabel: "Badge",
    titleField: "name",
    max: 3,
    fields: [
      { type: "image", name: "image", label: "Badge image" },
      { type: "text", name: "name", label: "Name (read aloud by screen readers)", required: true, maxLength: 80 },
    ],
  },
  {
    type: "text",
    name: "credentialValue",
    label: "Dark sticker: big figure (homepage)",
    help: 'Optional sticker on the photograph, e.g. "1 of 4". Only use claims you can evidence.',
    maxLength: 40,
  },
  { type: "text", name: "credentialLabel", label: "Dark sticker: first line", help: 'e.g. "in India".', maxLength: 60 },
  { type: "text", name: "credentialDetail", label: "Dark sticker: second line", help: 'e.g. "accredited at all 3 ICF levels".', maxLength: 60 },
  {
    type: "text",
    name: "stickerText",
    label: "Live online label (homepage)",
    help: 'Optional, e.g. "Live online · join from anywhere". On phones and tablets it sits under a turning globe on the corner of the photograph; on desktop it is a small label with a live dot beside the photograph, over the world map. Leave empty for neither.',
    maxLength: 60,
  },
] as const satisfies readonly Field[];

const richText = [
  { type: "text", name: "heading", label: "Heading", help: EFFECTS, maxLength: 120 },
  { type: "richtext", name: "body", label: "Text", required: true },
] as const satisfies readonly Field[];

const imageText = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "richtext", name: "body", label: "Text" },
  { type: "stringList", name: "bullets", label: "Bullet points", itemLabel: "Point" },
  link("cta", "Button"),
  { type: "image", name: "image", label: "Image" },
  {
    type: "select",
    name: "imageSide",
    label: "Image position on wide screens",
    options: [
      { value: "right", label: "Right" },
      { value: "left", label: "Left" },
    ],
  },
  {
    type: "select",
    name: "imageFit",
    label: "How the picture shows",
    options: [
      { value: "cover", label: "Fill a rounded frame (photographs)" },
      { value: "whole", label: "Show the whole picture (certificates, documents)" },
    ],
  },
] as const satisfies readonly Field[];

const pathCards = [
  {
    type: "select",
    name: "layout",
    label: "Layout",
    help: "The charcoal panel overlaps the bottom of a homepage hero placed directly above it.",
    // The first option is the default for saved pages that predate this field, so it stays first.
    options: [
      { value: "panel", label: "Charcoal panel with icon cards" },
      { value: "images", label: "Image cards" },
      { value: "numbered", label: "Numbered cards (homepage design)" },
      { value: "choices", label: "Dark section of choices, e.g. \"Where are you today?\" (homepage design)" },
    ],
  },
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", help: EFFECTS, maxLength: 300, rows: 2 },
  {
    type: "list",
    name: "items",
    label: "Pathways",
    itemLabel: "Pathway",
    titleField: "title",
    max: 4,
    fields: [
      {
        type: "text",
        name: "tag",
        label: "Small label (numbered cards)",
        help: 'e.g. "For aspiring coaches". Not shown on the choices cards.',
        maxLength: 40,
      },
      { type: "text", name: "title", label: "Title", required: true, maxLength: 60 },
      { type: "textarea", name: "body", label: "Description", help: EFFECTS, maxLength: 240, rows: 3 },
      link("link", "Link", "In the homepage design layouts this is the card's button."),
      link("secondaryLink", "Second link (numbered cards)", 'Optional text link beside the button, e.g. "Fees".'),
      {
        type: "boolean",
        name: "accent",
        label: "Colour this card",
        help: "Numbered cards: a dark button. Choices: butterfly yellow with a dark button.",
      },
      {
        type: "select",
        name: "icon",
        label: "Icon (charcoal panel)",
        options: [
          { value: "cap", label: "Graduation cap" },
          { value: "trend", label: "Rising line" },
          { value: "buildings", label: "Buildings" },
          { value: "compass", label: "Compass" },
          { value: "users", label: "People" },
        ],
      },
      { type: "image", name: "image", label: "Image (image cards)" },
    ],
  },
] as const satisfies readonly Field[];

const featureList = [
  {
    type: "select",
    name: "layout",
    label: "Layout",
    options: [
      { value: "steps", label: "Numbered points beside a photograph" },
      { value: "bento", label: "Picture cards side by side (homepage design)" },
    ],
  },
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 400, rows: 3 },
  {
    type: "stringList",
    name: "sequence",
    label: "Sequence",
    itemLabel: "Word",
    help: "Optional. Numbered layout: chips joined by arrows after the introduction, e.g. Awareness, Choice, Action. Picture cards: up to four words around the loop on a \"Loop\" card, e.g. Learn, Practise, Feedback, Revisit.",
  },
  {
    type: "list",
    name: "items",
    label: "Points",
    itemLabel: "Point",
    titleField: "title",
    max: 8,
    fields: [
      { type: "text", name: "title", label: "Title", required: true, help: "Picture cards accept the effects, e.g. The __iKAN__ framework.", maxLength: 80 },
      {
        type: "textarea",
        name: "body",
        label: "Description",
        help: "**Double asterisks** show letters or words in bold. The card text also takes ==words== for the yellow highlighter.",
        maxLength: 400,
        rows: 3,
      },
      {
        type: "select",
        name: "visual",
        label: "Picture (picture cards)",
        options: [
          { value: "none", label: "None" },
          { value: "loop", label: "Loop: the sequence words around a circle" },
          { value: "letters", label: "Letter tiles" },
          { value: "figure", label: "Big figure on a dark card" },
        ],
      },
      {
        type: "stringList",
        name: "letters",
        label: "Letter tiles",
        itemLabel: "Tile",
        help: 'One per tile, as "Letter: text", e.g. "K: Explore the known and unknown". Wrap a letter in **asterisks** to colour it.',
      },
      { type: "text", name: "figure", label: "Big figure", help: 'e.g. "10". Verified figures only.', maxLength: 8 },
      { type: "text", name: "figureLabel", label: "What the figure measures", maxLength: 80 },
      { type: "stringList", name: "tags", label: "Small labels under the figure", itemLabel: "Label" },
    ],
  },
  { type: "image", name: "image", label: "Image", help: "Optional. Shown beside the list on wide screens." },
  link("cta", "Button"),
] as const satisfies readonly Field[];

const programmeCards = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 400, rows: 3 },
  {
    type: "select",
    name: "source",
    label: "Which programmes to show",
    help: "Programme details come from Programmes in the admin menu.",
    options: [
      { value: "featured", label: "Featured programmes" },
      { value: "certification", label: "ICF credential pathways only" },
      { value: "all", label: "All published programmes" },
    ],
  },
  link("cta", "Button"),
] as const satisfies readonly Field[];

const comparisonTable = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", help: EFFECTS, maxLength: 400, rows: 3 },
  {
    type: "select",
    name: "source",
    label: "Content",
    options: [
      { value: "programmes", label: "Compare ICF credential pathways automatically" },
      { value: "fees", label: "Programmes and fees, with badges and buttons (homepage design)" },
      { value: "custom", label: "Custom table (use the columns and rows below)" },
    ],
  },
  {
    type: "text",
    name: "format",
    label: "Format (programmes and fees)",
    help: 'Shown with a pulsing dot for every programme that has no format of its own in Programmes, e.g. "Live online · English". Leave empty to show each programme\'s language instead.',
    maxLength: 60,
  },
  {
    type: "text",
    name: "buttonLabel",
    label: "Button under each programme (programmes and fees)",
    help: 'e.g. "Reserve my seat". Opens the programme\'s enquiry form. Leave empty for no buttons.',
    maxLength: 24,
  },
  { type: "stringList", name: "columns", label: "Column headings (custom table)", itemLabel: "Column" },
  {
    type: "list",
    name: "rows",
    label: "Rows (custom table)",
    itemLabel: "Row",
    titleField: "label",
    fields: [
      { type: "text", name: "label", label: "Row heading", required: true, maxLength: 80 },
      { type: "stringList", name: "values", label: "Values, one per column", itemLabel: "Value" },
    ],
  },
  { type: "textarea", name: "footnote", label: "Footnote", maxLength: 400, rows: 2 },
] as const satisfies readonly Field[];

const testimonials = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 300, rows: 2 },
  {
    type: "select",
    name: "source",
    label: "Which testimonials to show",
    help: "Only approved testimonials are ever shown.",
    options: [
      { value: "featured", label: "Featured testimonials" },
      { value: "all", label: "All approved testimonials" },
    ],
  },
  {
    type: "select",
    name: "layout",
    label: "Layout",
    help: "The carousel works with either choice above; the other two layouts are for featured testimonials.",
    options: [
      { value: "showcase", label: "One story told large, with the others to choose from" },
      { value: "pair", label: "Two stories side by side, the first on a dark card (homepage design)" },
      { value: "carousel", label: "A moving carousel of story cards (homepage)" },
    ],
  },
  { type: "number", name: "limit", label: "Maximum to show", min: 1, max: 60 },
  link("cta", "Button"),
] as const satisfies readonly Field[];

const profiles = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 500, rows: 3 },
  {
    type: "select",
    name: "source",
    label: "Who to show",
    help: "Profiles come from Faculty in the admin menu.",
    options: [
      { value: "founder", label: "Founder feature" },
      { value: "faculty", label: "Faculty (everyone except the founder)" },
      { value: "all", label: "Founder and faculty" },
    ],
  },
  {
    type: "list",
    name: "facts",
    label: "Founder facts",
    itemLabel: "Fact",
    titleField: "label",
    max: 4,
    fields: [
      { type: "text", name: "value", label: "Figure", required: true, maxLength: 20 },
      { type: "text", name: "label", label: "What it measures", required: true, maxLength: 80 },
    ],
  },
  link("cta", "Button"),
  {
    type: "select",
    name: "layout",
    label: "Founder layout",
    options: [
      { value: "feature", label: "Large portrait beside the story (About page)" },
      { value: "compact", label: "Compact row with a video (homepage design)" },
    ],
  },
  {
    type: "url",
    name: "videoUrl",
    label: "Video (compact layout)",
    library: "video",
    help: "Upload or choose an MP4 video from the media library. Leave empty for none.",
  },
  {
    type: "url",
    name: "videoPoster",
    label: "Picture shown before the video plays",
    library: "image",
    help: "Optional. Without one, the video's opening frame shows.",
  },
  { type: "text", name: "videoLabel", label: "Video caption", help: 'e.g. "Video: who we are".', maxLength: 80 },
] as const satisfies readonly Field[];

const faq = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 300, rows: 2 },
  {
    type: "reference",
    name: "group",
    to: "faqGroup",
    label: "FAQ group",
    help: "Questions come from FAQs in the admin menu.",
  },
  { type: "text", name: "helpHeading", label: "Help card heading", help: 'Optional, e.g. "Still unsure? Talk to us." Leave empty for no help card.', maxLength: 80 },
  { type: "textarea", name: "helpText", label: "Help card text", maxLength: 240, rows: 2 },
  link("cta", "Button", "Shown in the help card when there is one. A WhatsApp button is added beside it automatically."),
] as const satisfies readonly Field[];

const timeline = [
  {
    type: "select",
    name: "layout",
    label: "Layout",
    help: "The loop places the steps on a circle around the last step, which becomes the outcome at the centre. On phones it is a vertical timeline.",
    options: [
      { value: "row", label: "Steps in a row" },
      { value: "loop", label: "A loop around an outcome" },
    ],
  },
  { type: "text", name: "eyebrow", label: "Small label above the heading", maxLength: 60 },
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 400, rows: 3 },
  {
    type: "list",
    name: "steps",
    label: "Steps",
    itemLabel: "Step",
    titleField: "title",
    max: 8,
    fields: [
      {
        type: "text",
        name: "marker",
        label: "Marker",
        help: "Optional letter or short label. Leave empty to number the steps.",
        maxLength: 3,
      },
      { type: "text", name: "title", label: "Title", required: true, maxLength: 60 },
      { type: "textarea", name: "body", label: "Description", maxLength: 320, rows: 3 },
      { type: "textarea", name: "quote", label: "Learner quote (loop only)", help: "Word for word, with the learner's permission.", maxLength: 240, rows: 2 },
      { type: "text", name: "quoteBy", label: "Quote by (loop only)", maxLength: 80 },
    ],
  },
  { type: "text", name: "ctaLead", label: "Line before the button (loop only)", maxLength: 120 },
  link("cta", "Button (loop only)"),
] as const satisfies readonly Field[];

const gallery = [
  { type: "text", name: "heading", label: "Heading", help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 300, rows: 2 },
  {
    type: "select",
    name: "layout",
    label: "Layout",
    options: [
      { value: "masonry", label: "Each photo at its own shape (many photos)" },
      { value: "grid", label: "Even rows, every photo the same shape (a few photos)" },
    ],
  },
  {
    type: "list",
    name: "images",
    label: "Images",
    itemLabel: "Image",
    titleField: "caption",
    max: 40,
    fields: [
      { type: "image", name: "image", label: "Image" },
      { type: "text", name: "caption", label: "Caption", maxLength: 140 },
    ],
  },
] as const satisfies readonly Field[];

const video = [
  { type: "text", name: "heading", label: "Heading", help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 300, rows: 2 },
  {
    type: "list",
    name: "videos",
    label: "Videos",
    itemLabel: "Video",
    titleField: "title",
    max: 12,
    fields: [
      { type: "text", name: "title", label: "Title", required: true, maxLength: 120 },
      { type: "url", name: "url", label: "YouTube link", required: true, placeholder: "https://www.youtube.com/watch?v=..." },
    ],
  },
] as const satisfies readonly Field[];

const cta = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "body", label: "Text", maxLength: 300, rows: 2 },
  link("primaryCta", "Primary button"),
  link("secondaryCta", "Secondary button", 'Use "whatsapp" as the link to open WhatsApp with the number from Site settings.'),
] as const satisfies readonly Field[];

const contactForm = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 400, rows: 3 },
  {
    type: "select",
    name: "formType",
    label: "Form",
    options: [
      { value: "general", label: "General enquiry" },
      { value: "programme", label: "Programme enquiry" },
      { value: "corporate", label: "Corporate enquiry" },
      { value: "mentoring", label: "Mentoring and supervision enquiry" },
      { value: "coaching", label: "Coaching enquiry" },
      { value: "discovery_call", label: "Discovery call request" },
    ],
  },
  { type: "boolean", name: "showDetails", label: "Show phone, email, WhatsApp and address beside the form" },
] as const satisfies readonly Field[];

const newsletter = [
  {
    type: "select",
    name: "layout",
    label: "Form",
    options: [
      { value: "newsletter", label: "Newsletter signup" },
      { value: "guide", label: "Programme guide request, on a light gray panel (homepage design)" },
    ],
  },
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "body", label: "Text", maxLength: 300, rows: 2 },
  {
    type: "text",
    name: "formNote",
    label: "Line under the form (programme guide)",
    help: 'e.g. "We only use your email to send the guide."',
    maxLength: 120,
  },
] as const satisfies readonly Field[];

const community = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", help: EFFECTS, maxLength: 300, rows: 2 },
  {
    type: "stringList",
    name: "places",
    label: "Places",
    itemLabel: "Place",
    help: 'One chip each, with an optional two-letter code first, e.g. "IN India". The first chip is yellow. Only list places your learners really join from.',
  },
  { type: "text", name: "moreLabel", label: "Last chip", help: 'Optional, e.g. "+ more".', maxLength: 30 },
] as const satisfies readonly Field[];

const resourceDownloads = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 300, rows: 2 },
] as const satisfies readonly Field[];

const trustStrip = [
  {
    type: "select",
    name: "layout",
    label: "Layout",
    options: [
      { value: "card", label: "Badges in a white card" },
      { value: "spotlight", label: "Dark spotlight with medals (homepage design)" },
    ],
  },
  { type: "text", name: "eyebrow", label: "Small label above the heading (spotlight)", help: 'e.g. "A rare distinction".', maxLength: 60 },
  { type: "text", name: "heading", label: "Heading", help: `${EFFECTS} Only claims you can evidence.`, maxLength: 160 },
  { type: "textarea", name: "intro", label: "Short text under the heading", help: "Optional. One sentence, and only verified claims.", maxLength: 200, rows: 2 },
  {
    type: "list",
    name: "logos",
    label: "Logos or badges",
    itemLabel: "Logo",
    titleField: "name",
    max: 10,
    fields: [
      { type: "image", name: "image", label: "Logo image" },
      { type: "text", name: "name", label: "Name (read aloud by screen readers)", required: true, maxLength: 80 },
      { type: "text", name: "caption", label: "Caption under the medal (spotlight)", help: 'e.g. "Level 1 · ACC".', maxLength: 40 },
    ],
  },
  {
    type: "list",
    name: "facts",
    label: "Facts",
    itemLabel: "Fact",
    titleField: "label",
    max: 4,
    fields: [
      { type: "text", name: "value", label: "Figure", required: true, maxLength: 20 },
      { type: "text", name: "label", label: "What it measures", required: true, maxLength: 80 },
    ],
  },
] as const satisfies readonly Field[];

const stats = [
  { type: "text", name: "heading", label: "Heading", help: "Optional. Read by screen readers; shown only if you tick the box below.", maxLength: 120 },
  { type: "boolean", name: "showHeading", label: "Show the heading on the page" },
  {
    type: "list",
    name: "items",
    label: "Figures",
    help: "Publish verified figures only. A figure with no number is hidden, so you can prepare one and fill it in once it is confirmed. Up to four filled-in figures are shown, in this order.",
    itemLabel: "Figure",
    titleField: "label",
    max: 6,
    fields: [
      { type: "text", name: "value", label: "Figure", help: "Digits as they should appear, e.g. 4,100 or 2022. Leave empty to hide this figure.", maxLength: 12 },
      { type: "text", name: "prefix", label: "Before the number", help: 'Optional, e.g. "₹".', maxLength: 4 },
      { type: "text", name: "suffix", label: "After the number", help: 'Optional, e.g. "+".', maxLength: 6 },
      { type: "text", name: "label", label: "What it measures", required: true, maxLength: 80 },
      { type: "boolean", name: "countUp", label: "Count up when it comes into view", help: "Leave off for years and similar figures." },
    ],
  },
] as const satisfies readonly Field[];

const blogTeasers = [
  { type: "text", name: "heading", label: "Heading", required: true, help: EFFECTS, maxLength: 120 },
  { type: "textarea", name: "intro", label: "Introduction", maxLength: 300, rows: 2 },
  { type: "number", name: "limit", label: "Number of articles", min: 1, max: 6 },
  link("cta", "Button"),
] as const satisfies readonly Field[];

/* ---- registry ------------------------------------------------------------ */

type Shared = DataOf<typeof shared>;

export type BlockData = {
  hero: DataOf<typeof hero> & Shared;
  rich_text: DataOf<typeof richText> & Shared;
  image_text: DataOf<typeof imageText> & Shared;
  path_cards: DataOf<typeof pathCards> & Shared;
  feature_list: DataOf<typeof featureList> & Shared;
  programme_cards: DataOf<typeof programmeCards> & Shared;
  comparison_table: DataOf<typeof comparisonTable> & Shared;
  testimonials: DataOf<typeof testimonials> & Shared;
  profiles: DataOf<typeof profiles> & Shared;
  faq: DataOf<typeof faq> & Shared;
  timeline: DataOf<typeof timeline> & Shared;
  gallery: DataOf<typeof gallery> & Shared;
  video: DataOf<typeof video> & Shared;
  cta: DataOf<typeof cta> & Shared;
  contact_form: DataOf<typeof contactForm> & Shared;
  newsletter: DataOf<typeof newsletter> & Shared;
  resource_downloads: DataOf<typeof resourceDownloads> & Shared;
  trust_strip: DataOf<typeof trustStrip> & Shared;
  stats: DataOf<typeof stats> & Shared;
  blog_teasers: DataOf<typeof blogTeasers> & Shared;
  community: DataOf<typeof community> & Shared;
};

export type BlockType = keyof BlockData;

export type BlockDefinition = {
  type: BlockType;
  label: string;
  description: string;
  fields: readonly Field[];
};

const define = (type: BlockType, label: string, description: string, fields: readonly Field[]): BlockDefinition => ({
  type,
  label,
  description,
  fields: [...fields, ...shared],
});

export const BLOCKS: readonly BlockDefinition[] = [
  define("hero", "Hero", "Large opening section with heading, buttons and an image.", hero),
  define("rich_text", "Rich text", "Headings, paragraphs, lists and links.", richText),
  define("image_text", "Image and text", "Text beside an image, with optional bullet points.", imageText),
  define("path_cards", "Pathway cards", "Up to four image cards that route visitors to the right place.", pathCards),
  define("feature_list", "Feature list", "A short list of points, with an optional image.", featureList),
  define("programme_cards", "Programme cards", "Cards generated from your programmes.", programmeCards),
  define("comparison_table", "Comparison table", "Compare the ICF pathways, or build a custom table.", comparisonTable),
  define("testimonials", "Testimonials", "Approved student stories.", testimonials),
  define("profiles", "Founder and faculty", "Profiles from the Faculty list.", profiles),
  define("faq", "FAQ accordion", "Expandable questions from an FAQ group.", faq),
  define("timeline", "Timeline", "A sequence of steps, such as the learning journey.", timeline),
  define("gallery", "Gallery", "A grid of photographs with captions.", gallery),
  define("video", "Video", "YouTube videos that load only when played.", video),
  define("cta", "Call to action", "A bold closing section with one or two buttons.", cta),
  define("contact_form", "Contact form", "An enquiry form, optionally with contact details.", contactForm),
  define("newsletter", "Newsletter signup", "Email signup form.", newsletter),
  define("resource_downloads", "Resource downloads", "Published downloadable resources.", resourceDownloads),
  define("trust_strip", "Trust strip", "Accreditation badges, logos and key facts.", trustStrip),
  define("stats", "Statistics strip", "Up to four verified figures that count up as they come into view.", stats),
  define("blog_teasers", "Latest articles", "The most recent blog posts.", blogTeasers),
  define("community", "Global community", "Where learners join from, as chips along a butterfly's flight path.", community),
];

const byType = new Map(BLOCKS.map((b) => [b.type, b]));

export function getBlock(type: string): BlockDefinition | undefined {
  return byType.get(type as BlockType);
}

export function isBlockType(type: string): type is BlockType {
  return byType.has(type as BlockType);
}

export function defaultBlockData(type: BlockType): Record<string, unknown> {
  const block = byType.get(type)!;
  return defaultsFor(block.fields);
}

export type ValidationResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; errors: { path: string; message: string }[] };

/** Validates (and normalises) a block's data. Rich text is passed through `sanitise`. */
export function validateBlockData(
  type: string,
  input: unknown,
  sanitise: (html: string) => string = (html) => html,
): ValidationResult {
  const block = getBlock(type);
  if (!block) return { ok: false, errors: [{ path: "type", message: `Unknown block type "${type}".` }] };
  const parsed = objectSchema(block.fields).safeParse(input ?? {});
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    };
  }
  const data = mapRichText(block.fields, parsed.data, sanitise) as Record<string, unknown>;
  return { ok: true, data };
}

/** Media ids referenced anywhere in a set of sections. Used for "in use" checks. */
export function mediaIdsInSections(sections: { type: string; data: unknown }[]): Set<string> {
  const ids = new Set<string>();
  for (const section of sections) {
    const block = getBlock(section.type);
    if (block) collectMediaIds(block.fields, section.data, ids);
  }
  return ids;
}
