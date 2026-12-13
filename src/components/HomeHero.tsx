"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SITE_TITLE } from "@/lib/site";
import { routeInfo } from "@/lib/routes";

// Landing hero (11/29/2026): the heading, quick links to learn about
// gluteus tendon tears, and the art switching between the
// torn and the repaired tendon (since 12/13/2026 the illustrations drawn from
// his 3D model, docs/art/). The band is the model's navy in both themes.
// The art changes on its own every few seconds unless the patient prefers
// reduced motion or picks a view.

const STAGES = [
  { id: "torn", label: "Torn", caption: "The torn tendon has pulled away from the bone.", src: "/images/hero-torn.webp" },
  { id: "repaired", label: "Repaired", caption: "The tendon is sewn back onto the bone with anchors and sutures.", src: "/images/hero-repaired.webp" },
] as const;

const LINKS = ["/anatomy", "/videos", "/faq"].map((p) => routeInfo(p));

export function HomeHero() {
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setStage((s) => (s + 1) % STAGES.length), 4500);
    return () => window.clearInterval(t);
  }, [auto]);

  const pick = (i: number) => {
    setAuto(false);
    setStage(i);
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-[#1d2440] text-[#e9edf6]"
      style={{ backgroundImage: "radial-gradient(ellipse 60% 70% at 78% 45%, rgba(143,216,200,0.16), transparent 70%)" }}
    >
      {/* Phones: heading, art, links. Wider screens: heading and links on the left, art on the right. */}
      <div className="mx-auto grid max-w-5xl items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[1.15fr_0.85fr] md:grid-rows-[auto_auto] md:gap-x-10 md:gap-y-6">
        <div className="flex flex-col gap-5 md:self-end">
          <div className="flex flex-col gap-3">
            <h1 id="hero-title" className="m-0 text-[34px] leading-[1.1] font-bold text-white sm:text-5xl">
              Your guide to gluteus tendon surgery
            </h1>
            <p className="m-0 text-lg text-[#cdd4e6]">For {SITE_TITLE} patients, your guide from now until 1 year after surgery.</p>
          </div>

          <a
            href="#setup"
            className="inline-flex min-h-12 items-center self-start rounded-xl bg-[#8fd8c8] px-6 text-lg font-semibold text-[#0b1020] no-underline hover:bg-white"
          >
            Set up my plan
          </a>
        </div>

        <figure className="m-0 flex flex-col items-center gap-3 md:col-start-2 md:row-span-2 md:row-start-1">
          <div className="relative h-[320px] w-full sm:h-[420px] md:h-[540px]">
            {STAGES.map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={s.id}
                src={s.src}
                alt={i === stage ? `Illustration of the hip: ${s.caption}` : ""}
                aria-hidden={i !== stage}
                className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700 motion-reduce:transition-none"
                style={{
                  opacity: i === stage ? 1 : 0,
                  maskImage: "linear-gradient(to bottom, transparent, #000 8%, #000 88%, transparent)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 8%, #000 88%, transparent)",
                }}
              />
            ))}
          </div>
          <div role="group" aria-label="Show the tendon" className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-xl border border-white/20 bg-white/[0.06] p-1">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={i === stage}
                onClick={() => pick(i)}
                className={`min-h-12 rounded-lg text-base font-semibold ${
                  i === stage ? "bg-[#8fd8c8] text-[#0b1020]" : "text-white hover:bg-white/10"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <figcaption aria-live="polite" className="text-center text-base text-[#cdd4e6]">
            {STAGES[stage].caption}
          </figcaption>
          <p className="m-0 text-center text-xs text-[#9aa4c0]">Drawn from Dr. Gombera&apos;s 3D hip model. Bones: HuBMAP Visible Human Male (CC BY 4.0).</p>
        </figure>

        <nav aria-labelledby="learn-title" className="flex flex-col gap-2.5 md:col-start-1 md:row-start-2 md:self-start">
          <h2 id="learn-title" className="m-0 text-lg font-semibold text-white">
            Learn more about gluteus tendon tears
          </h2>
          <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-3">
            {LINKS.map((l) => (
              <li key={l.path}>
                <Link
                  href={l.path}
                  className="group flex h-full min-h-12 flex-col gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-white no-underline transition-colors hover:border-[#8fd8c8] hover:bg-white/10"
                >
                  <span className="flex items-center justify-between gap-2 text-lg font-semibold">
                    {l.title}
                    <span aria-hidden="true" className="text-[#8fd8c8] transition-transform group-hover:translate-x-0.5">
                      &rarr;
                    </span>
                  </span>
                  <span className="text-[15px] leading-snug text-[#cdd4e6]">{l.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

      </div>
    </section>
  );
}
