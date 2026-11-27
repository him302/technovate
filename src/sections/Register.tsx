"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { site } from "@/data/site";
import { useReveal } from "@/hooks/useReveal";
import { gsap } from "@/lib/scroll";
import { RegisterButton } from "@/components/ui/RegisterButton";
import { CurlyArrow, HandArrow, ScribbleField, Splat, Star, TornEdge } from "@/components/graffiti/Doodles";

/** One job: get people to register. Bare concrete, one huge sprayed CTA. */
export function Register() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 60%", once: true } });
      tl.from(".reg-line", { yPercent: 120, rotate: () => gsap.utils.random(-8, 8), opacity: 0, stagger: 0.12, duration: 0.8, ease: "back.out(1.8)" })
        .from(".reg-splat", { scale: 0, duration: 0.6, stagger: 0.08, ease: "back.out(2)" }, 0.1)
        .from(".reg-cta", { scale: 0.4, rotate: -12, opacity: 0, duration: 0.7, ease: "back.out(2.2)" }, 0.45);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="register" aria-labelledby="register-title" className="tex-concrete tex-grain relative overflow-hidden py-36">
      <TornEdge className="absolute inset-x-0 top-0 z-[2] h-10 w-full" color="#0b0b0d" />
      <ScribbleField seed={88} count={20} opacity={0.4} />
      <Splat className="reg-splat absolute -left-24 top-16 h-80 w-80 opacity-80" color="#5b3fe0" seed={11} />
      <Splat className="reg-splat absolute -right-20 bottom-10 h-96 w-96 opacity-80" color="#d96fe0" seed={5} />
      <Splat className="reg-splat absolute left-[55%] top-6 h-40 w-40 opacity-90" color="#b8f03d" seed={19} />

      <div className="relative z-[3] mx-auto flex max-w-6xl flex-col items-center px-5 text-center sm:px-8">
        <p className="type-label flex items-center gap-3 text-acid">
          <span className="border-2 border-acid px-1.5 py-0.5">07</span>
          <span className="text-dust">{site.name} {site.edition} · {site.year}</span>
        </p>
        <h2 id="register-title" className="type-display mt-6 leading-[0.82]" style={{ fontSize: "clamp(3.6rem, 13vw, 11.5rem)" }}>
          <span className="block overflow-hidden pb-[0.05em]">
            <span className="reg-line inline-block" style={{ textShadow: "6px 6px 0 #5b3fe0, 12px 12px 0 #0b0b0d" }}>
              Join the
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="reg-line inline-block text-acid" style={{ textShadow: "6px 6px 0 #d96fe0, 12px 12px 0 #0b0b0d" }}>
              movement
            </span>
          </span>
        </h2>

        <div className="relative mt-16">
          <CurlyArrow className="absolute -left-36 -top-10 hidden h-20 w-32 rotate-[8deg] text-orchid md:block" />
          <HandArrow className="absolute -right-24 -top-6 hidden h-16 w-16 -scale-x-100 rotate-[30deg] text-acid md:block" />
          <Star className="absolute -right-10 -bottom-10 h-12 w-12" color="#f2c230" />
          <div className="reg-cta">
            <RegisterButton size="xl" />
          </div>
        </div>

        <p data-reveal className="type-marker mt-20 max-w-lg text-xl text-dust">
          Registration details — dates, fees and event sign-ups — will be announced by the organising team.
        </p>
      </div>
    </section>
  );
}
