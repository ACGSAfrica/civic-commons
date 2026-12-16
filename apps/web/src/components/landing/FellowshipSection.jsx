import React from "react";
import { cn } from "@/lib/utils";

// Cohort 1 dates from the ACGS proposal. Week marks count from teaching starting on 1 March.
const START = Date.UTC(2026, 11, 15);
const END = Date.UTC(2027, 3, 30);
const MILESTONES = [
  { at: Date.UTC(2026, 11, 15), date: "15 Dec 2026", label: "Applications open" },
  { at: Date.UTC(2027, 1, 1), date: "Feb 2027", label: "Pilot with fellows" },
  { at: Date.UTC(2027, 2, 1), date: "1 Mar 2027", label: "Teaching begins, week 1" },
  { at: Date.UTC(2027, 2, 22), week: "Week 4", label: "Concept" },
  { at: Date.UTC(2027, 3, 5), week: "Week 6", label: "Evidence review" },
  { at: Date.UTC(2027, 3, 19), week: "Week 8", label: "Final output" },
  { at: Date.UTC(2027, 3, 26), date: "26–30 Apr 2027", label: "Close-out in Obuasi and Tarkwa", end: true },
];
const pct = (at) => `${((at - START) / (END - START)) * 100}%`;

export default function FellowshipSection() {
  return (
    <section id="fellowship" aria-labelledby="fellowship-heading" className="px-5 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-leaf">
              Y-PEG Fellowship · Power to the Community
            </p>
            <h2 id="fellowship-heading" className="section-heading mt-3 text-ink">
              Dec 2026 to Apr 2027
            </h2>
            <p className="mt-4 max-w-xl text-lg text-steel">
              An eight-week fellowship for young people working on mining accountability and public finance.
              The first cohort is in Ghana.
            </p>
          </div>
        </div>

        {/* Phones and tablets: a vertical list. Wide screens: a ruler with every mark placed to scale. */}
        <div className="relative mt-10 lg:mt-12 lg:h-64 lg:border-t lg:border-line">
          <div aria-hidden className="absolute inset-x-0 top-[4.5rem] hidden h-px bg-ink lg:block" />
          <div
            aria-hidden
            className="absolute inset-x-0 top-[3.75rem] hidden h-3 bg-[repeating-linear-gradient(90deg,hsl(var(--line))_0_1px,transparent_1px_20px)] lg:block"
          />
          <ol className="space-y-5 border-l border-line pl-6 lg:space-y-0 lg:border-0 lg:pl-0">
            {MILESTONES.map((m) =>
              m.week ? (
                <li
                  key={m.week}
                  style={{ left: pct(m.at) }}
                  className="w-fit rounded-xs bg-surface-green px-3 py-2 text-[13px] leading-snug text-ink lg:absolute lg:top-0 lg:h-[4.5rem] lg:w-[5.5rem] lg:-translate-x-1/2 lg:px-2"
                >
                  <span className="font-medium">{m.week}</span>
                  <br />
                  {m.label}
                </li>
              ) : (
                <li
                  key={m.date}
                  style={m.end ? undefined : { left: pct(m.at) }}
                  className={cn(
                    "lg:absolute lg:top-[5.5rem] lg:w-44",
                    m.end && "lg:right-0 lg:w-60 lg:text-right",
                  )}
                >
                  <span aria-hidden className={cn("hidden h-6 w-px bg-pine lg:block", m.end && "ml-auto")} />
                  <span className="block text-xl font-medium tracking-tight text-ink">{m.date}</span>
                  <span className="mt-1 block text-[15px] text-steel">{m.label}</span>
                </li>
              ),
            )}
          </ol>
          <p className="mt-8 text-[15px] text-steel lg:absolute lg:bottom-0 lg:left-0 lg:mt-0">
            Courses are free to everyone, whether or not you join the fellowship.
          </p>
        </div>
      </div>
    </section>
  );
}
