/**
 * The old WordPress site (on this domain until 11 December 2026). Its image addresses
 * (/wp-content/uploads/...) may still be linked from search results, social posts and
 * other sites; the ones whose images now live in /public redirect there.
 *
 * Generated from seed/media.ts (each item's sourceUrl); tests/unit/content.test.ts checks
 * the two agree. footer-logo.svg became three files; it goes to the unmodified logo.
 */
const IMAGES: Record<string, string> = {
  "/wp-content/uploads/2026/01/0034.png": "/images/people/sucheta-kulkarni.webp",
  "/wp-content/uploads/2026/01/4.jpeg": "/images/gallery/workshop-cohort-celebrating.jpg",
  "/wp-content/uploads/2026/01/BCABG.jpg": "/images/gallery/bca-community-outdoors.jpg",
  "/wp-content/uploads/2026/01/footer-logo.svg": "/images/brand/bca-logo-on-dark.svg",
  "/wp-content/uploads/2026/01/ICF_AccreditationLogos_FINAL-Level1.png": "/images/icf/icf-level-1-accredited.webp",
  "/wp-content/uploads/2026/01/ICF_AccreditationLogos_FINAL-Level2.png": "/images/icf/icf-level-2-accredited.webp",
  "/wp-content/uploads/2026/01/ICF_AccreditationLogos_FINAL-Level3.png": "/images/icf/icf-level-3-accredited.webp",
  "/wp-content/uploads/2026/01/kanikanew.png": "/images/people/kanika-vijai.webp",
  "/wp-content/uploads/2026/01/vijay001.png": "/images/people/vijay-srinivasan.webp",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.10-PM.jpeg": "/images/gallery/young-professionals-cohort.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.12-PM-2.jpeg": "/images/gallery/workshop-cohort-group-photo.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.13-PM-1.jpeg": "/images/gallery/anup-with-table-group.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.14-PM-2.jpeg": "/images/gallery/corporate-workshop-in-session.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.14-PM.jpeg": "/images/gallery/anup-engaging-audience.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.15-PM-1.jpeg": "/images/gallery/anup-facilitating-workshop.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.15-PM-2.jpeg": "/images/gallery/anup-facilitating-leadership-session.jpg",
  "/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-29-at-3.57.16-PM-1.jpeg": "/images/gallery/leadership-workshop-group.jpg",
  "/wp-content/uploads/2026/02/amazon111.png": "/images/logos/amazon.png",
  "/wp-content/uploads/2026/02/AnjuNAyar.png": "/images/people/anju-nayar.webp",
  "/wp-content/uploads/2026/02/AnupNayar11.png": "/images/people/anup-nayar.webp",
  "/wp-content/uploads/2026/02/AnupNew.png": "/images/people/anup-mittal.webp",
  "/wp-content/uploads/2026/02/axisbank11.png": "/images/logos/axis-bank.png",
  "/wp-content/uploads/2026/02/Cecillia11.png": "/images/people/cecilla-fretias.webp",
  "/wp-content/uploads/2026/02/misk.jpg": "/images/people/misk-khurana.webp",
  "/wp-content/uploads/2026/02/Mrinal11.png": "/images/people/mrinal-bafna.webp",
  "/wp-content/uploads/2026/02/Nandkishore-1.png": "/images/people/nand-kishore.webp",
  "/wp-content/uploads/2026/02/Naved11.png": "/images/people/naved-narayan.webp",
  "/wp-content/uploads/2026/02/Rajendra11.png": "/images/people/rajendra-pratap-singh.webp",
  "/wp-content/uploads/2026/02/SandeepSingh11.png": "/images/people/sandeep-chugh.webp",
  "/wp-content/uploads/2026/02/supriya-1.png": "/images/people/supriya-dhongde.webp",
  "/wp-content/uploads/2026/02/upgrad010.png": "/images/logos/upgrad.png",
  "/wp-content/uploads/2026/02/vi11.png": "/images/logos/vi.png",
};

/** WordPress also served resized copies, e.g. photo-300x300.png; they all go to the one new file. */
export function legacyImageBase(path: string): string {
  return path.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "");
}

/** The new address of an old /wp-content/uploads/... image, or null when it was not carried over. */
export function legacyImage(path: string): string | null {
  return IMAGES[legacyImageBase(path)] ?? null;
}
