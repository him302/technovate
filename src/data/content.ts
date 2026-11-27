/**
 * SCHEDULE, SPONSORS, GALLERY — ALL PLACEHOLDER.
 *
 * Dates, timings, venues and sponsors are not official. The UI labels them
 * TBA / PROVISIONAL. Replace values here when the organising team confirms them.
 */
import type { GlyphName } from "@/components/graffiti/Glyph";
import type { Tone } from "./events";

/* ---------------- SCHEDULE ---------------- */

export interface ScheduleItem {
  time: string;
  title: string;
  venue: string;
  tag: string;
  tone: Tone;
}

export interface ScheduleDay {
  label: string;
  /** null renders as DATE TBA */
  date: string | null;
  theme: string;
  items: ScheduleItem[];
}

export const schedule: ScheduleDay[] = [
  {
    label: "Day 01",
    date: null,
    theme: "Ignition",
    items: [
      { time: "09:30", title: "Opening Ceremony", venue: "Venue TBA", tag: "Main Stage", tone: "orchid" },
      { time: "11:00", title: "Hackathon Kick-off", venue: "Venue TBA", tag: "Hackathon", tone: "acid" },
      { time: "13:30", title: "Hands-On Workshop I", venue: "Venue TBA", tag: "Workshop", tone: "paper" },
      { time: "16:00", title: "Robo Race — Heats", venue: "Venue TBA", tag: "Robotics", tone: "violet" },
      { time: "19:00", title: "Esports — Group Stage", venue: "Venue TBA", tag: "Gaming", tone: "orchid" },
    ],
  },
  {
    label: "Day 02",
    date: null,
    theme: "Full Throttle",
    items: [
      { time: "10:00", title: "Competitive Coding", venue: "Venue TBA", tag: "Coding", tone: "acid" },
      { time: "12:00", title: "Capture The Flag", venue: "Venue TBA", tag: "Competition", tone: "acid" },
      { time: "14:30", title: "Robo Combat — Qualifiers", venue: "Venue TBA", tag: "Robotics", tone: "hazard" },
      { time: "16:30", title: "Hands-On Workshop II", venue: "Venue TBA", tag: "Workshop", tone: "paper" },
      { time: "20:00", title: "Night Session", venue: "Venue TBA", tag: "Main Stage", tone: "violet" },
    ],
  },
  {
    label: "Day 03",
    date: null,
    theme: "Finals",
    items: [
      { time: "10:00", title: "Project Expo", venue: "Venue TBA", tag: "Exhibition", tone: "violet" },
      { time: "12:30", title: "Hackathon Demos", venue: "Venue TBA", tag: "Hackathon", tone: "acid" },
      { time: "15:00", title: "Robo Combat — Finals", venue: "Venue TBA", tag: "Robotics", tone: "hazard" },
      { time: "17:00", title: "Esports — Grand Final", venue: "Venue TBA", tag: "Gaming", tone: "orchid" },
      { time: "19:30", title: "Closing & Prize Distribution", venue: "Venue TBA", tag: "Main Stage", tone: "orchid" },
    ],
  },
];

/* ---------------- SPONSORS ---------------- */

export interface SponsorTier {
  tier: string;
  slots: number;
  size: "xl" | "lg" | "md" | "sm";
  tone: Tone;
}

/** PLACEHOLDER — slot counts are layout placeholders, not commitments. */
export const sponsorTiers: SponsorTier[] = [
  { tier: "Title Sponsor", slots: 1, size: "xl", tone: "acid" },
  { tier: "Powered By", slots: 2, size: "lg", tone: "orchid" },
  { tier: "Associate Sponsors", slots: 4, size: "md", tone: "violet" },
  { tier: "Community Partners", slots: 6, size: "sm", tone: "paper" },
];

/* ---------------- GALLERY ---------------- */

export interface GalleryItem {
  id: string;
  caption: string;
  art: GlyphName;
  tone: Tone;
  /** optional real photo path under /public; when absent, illustrated art is shown */
  src?: string;
}

export const gallery: GalleryItem[] = [
  { id: "g1", caption: "Opening night", art: "crowd", tone: "orchid" },
  { id: "g2", caption: "Hack hours", art: "code", tone: "acid" },
  { id: "g3", caption: "Arena", art: "robot", tone: "hazard" },
  { id: "g4", caption: "Main stage", art: "mic", tone: "violet" },
  { id: "g5", caption: "The finals", art: "trophy", tone: "acid" },
  { id: "g6", caption: "Squad goals", art: "gamepad", tone: "orchid" },
  { id: "g7", caption: "Build day", art: "wrench", tone: "paper" },
  { id: "g8", caption: "Launch", art: "rocket", tone: "violet" },
];
