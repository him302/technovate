/**
 * EVENTS — PLACEHOLDER LINEUP.
 *
 * Generic event formats used to design the showcase. Replace titles, blurbs
 * and details with the official lineup. `details` is shown in the Explore drawer.
 */
import type { GlyphName } from "@/components/graffiti/Glyph";

export type EventCategory =
  | "Coding"
  | "Hackathon"
  | "Robotics"
  | "Gaming"
  | "Competition"
  | "Workshop"
  | "Exhibition";

export type Tone = "acid" | "orchid" | "violet" | "hazard" | "paper";

export interface FestEvent {
  id: string;
  title: string;
  category: EventCategory;
  blurb: string;
  art: GlyphName;
  tone: Tone;
  details: string;
}

export const eventCategories: EventCategory[] = [
  "Coding",
  "Hackathon",
  "Robotics",
  "Gaming",
  "Competition",
  "Workshop",
  "Exhibition",
];

export const events: FestEvent[] = [
  {
    id: "coding",
    title: "Competitive Coding",
    category: "Coding",
    blurb: "Timed problem sets, a live leaderboard and nowhere to hide. Fastest correct code takes the wall.",
    art: "code",
    tone: "acid",
    details: "Format, rounds, team size and timings will be announced with the official lineup.",
  },
  {
    id: "hackathon",
    title: "The Hackathon",
    category: "Hackathon",
    blurb: "Build something real from nothing. Teams, problem statements, mentors — and very little sleep.",
    art: "bolt",
    tone: "orchid",
    details: "Duration, tracks and problem statements will be announced with the official lineup.",
  },
  {
    id: "robo-combat",
    title: "Robo Combat",
    category: "Robotics",
    blurb: "Bots enter the arena. One leaves in one piece. Build heavy, drive smart.",
    art: "robot",
    tone: "hazard",
    details: "Weight classes, arena rules and safety specs will be announced with the official lineup.",
  },
  {
    id: "robo-race",
    title: "Robo Race",
    category: "Robotics",
    blurb: "A track full of obstacles and a clock that never stops. Line followers and manual bots welcome.",
    art: "wheel",
    tone: "violet",
    details: "Track specifications and bot dimensions will be announced with the official lineup.",
  },
  {
    id: "esports",
    title: "Esports Arena",
    category: "Gaming",
    blurb: "Squad up on the big screen. Brackets, finals under the lights, crowd on its feet.",
    art: "gamepad",
    tone: "orchid",
    details: "Titles, brackets and team formats will be announced with the official lineup.",
  },
  {
    id: "ctf",
    title: "Capture The Flag",
    category: "Competition",
    blurb: "Break in, find the flag, write it up. A security challenge for people who read error messages for fun.",
    art: "flag",
    tone: "acid",
    details: "Challenge categories and team rules will be announced with the official lineup.",
  },
  {
    id: "workshops",
    title: "Hands-On Workshops",
    category: "Workshop",
    blurb: "Sessions where you leave with something built, not just a certificate.",
    art: "wrench",
    tone: "paper",
    details: "Workshop topics and speakers will be announced with the official lineup.",
  },
  {
    id: "expo",
    title: "Project Expo",
    category: "Exhibition",
    blurb: "Put your build on the wall. Show it, demo it, defend it in front of everyone.",
    art: "rocket",
    tone: "violet",
    details: "Submission process and judging criteria will be announced with the official lineup.",
  },
];
