/**
 * Placeholder segment that pages with user-generated ids (orders, kits) are pre-rendered with in
 * the static export. Netlify rewrites e.g. /checkout/success/SH-123 to /checkout/success/view/
 * (see public/_redirects) and useLastPathSegment() then reads the real id from the browser URL.
 * Kept out of the "use client" hook file so server pages get the real string value.
 */
export const STATIC_ID_PLACEHOLDER = "view";
