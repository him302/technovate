import { ExperienceProvider } from "@/components/cinematic/ExperienceProvider";
import { Hero } from "@/sections/Hero";

/**
 * HOME — the cinematic only: loader → character scene → the Bullet's
 * silencer and exhaust-smoke transition → the landing. Every festival
 * section lives on its own route (/about, /events, …), never here.
 */
export default function Home() {
  return (
    <ExperienceProvider>
      <main id="main">
        <Hero />
      </main>
    </ExperienceProvider>
  );
}
