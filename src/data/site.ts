/**
 * SITE-WIDE CONTENT — edit here, never in components.
 *
 * Anything marked PLACEHOLDER is not official. Do not replace placeholders
 * with guessed values: sponsors, prize money, dates and registration links
 * must come from the organising team.
 */

export const site = {
  /**
   * Home-page music. Put an audio file you have the rights to in /public/audio
   * and set its path here, e.g. "/audio/theme.mp3". Each visit starts it at a
   * random point. Empty → the built-in synthesised boom-bap loop plays instead.
   */
  music: { src: "/audio/theme.mp3" },
  name: "TECHNOVATE",
  edition: "8.0",
  editionNumber: 8,
  year: 2027,
  tagline: "The underground technical fest",
  institute: {
    short: "IIIT Naya Raipur",
    full: "Dr. Shyama Prasad Mukherjee International Institute of Information Technology, Naya Raipur",
    city: "Naya Raipur, Chhattisgarh",
  },

  /** PLACEHOLDER — leave empty until the official registration link exists.
   *  While empty, REGISTER buttons show a "link drops soon" message instead of navigating. */
  registrationUrl: "",

  /** PLACEHOLDER — null renders as an animated "TBA" counter.
   *  Set a number (in rupees) once the official prize pool is announced. */
  prizePool: {
    amount: null as number | null,
    currency: "₹",
  },

  /** PLACEHOLDER — fest dates not yet announced. */
  dates: null as string | null,

  /** PLACEHOLDER contact details. example.com is a reserved, non-functional domain. */
  contact: {
    email: "technovate@example.com",
    sponsorEmail: "sponsorship@example.com",
    phone: "+91 XXXXX XXXXX",
    address: "IIIT Naya Raipur, Atal Nagar, Chhattisgarh",
  },

  /** PLACEHOLDER — add the official handles. Empty url renders as "coming soon". */
  socials: [
    { label: "Instagram", short: "IG", url: "" },
    { label: "LinkedIn", short: "IN", url: "" },
    { label: "YouTube", short: "YT", url: "" },
    { label: "X / Twitter", short: "X", url: "" },
  ],
} as const;

/** Primary navigation — every item is its own route (App Router). */
export const nav = [
  { href: "/", label: "Home", index: "00" },
  { href: "/about", label: "About", index: "01" },
  { href: "/events", label: "Events", index: "02" },
  { href: "/schedule", label: "Schedule", index: "03" },
  { href: "/prizes", label: "Prizes", index: "04" },
  { href: "/sponsors", label: "Sponsors", index: "05" },
  { href: "/gallery", label: "Gallery", index: "06" },
  { href: "/contact", label: "Contact", index: "07" },
] as const;

export type NavHref = (typeof nav)[number]["href"];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
