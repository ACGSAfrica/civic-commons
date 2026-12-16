import React from "react";

const STATS = [
  { v: "5", l: "Foundational governance pillars" },
  { v: "4", l: "Pilot countries, starting in Ghana" },
  { v: "Free", l: "Cost to learn, certificate included" },
];

const PARTNERS = [
  { name: "Africa Center for Governance Studies", logo: "/media/partners/acgs.png", h: "h-14 md:h-[4.5rem]" },
  {
    name: "National Commission for Civic Education",
    logo: "/media/partners/ncce.png",
    h: "h-14 md:h-[4.5rem]",
  },
  { name: "GHEITI", logo: "/media/partners/gheiti.png", h: "h-9 md:h-10" },
  { name: "Ghana Community Radio Network", logo: "/media/partners/gcrn.svg", h: "h-10 md:h-11" },
  { name: "Local Government Service", logo: "/media/partners/lgs.png", h: "h-14 md:h-[4.5rem]" },
];

export default function Impact() {
  return (
    <section id="impact" className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h2 className="section-heading text-ink">
            Civic knowledge is a public good, <span className="text-leaf">built with communities.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-steel">
            Stewarded by the Africa Center for Governance Studies, our content is co-created with civil
            society and made for communities with limited literacy or disabilities: readable text first, with
            audio in local languages.
          </p>
        </div>

        <div>
          <dl className="grid grid-cols-3 gap-4 py-10 text-center">
            {STATS.map((s) => (
              <div key={s.l} className="flex flex-col-reverse items-center justify-end gap-4">
                <dt className="text-xs text-quiet md:text-sm">{s.l}</dt>
                <dd className="text-4xl font-normal tabular-nums tracking-tight text-ink sm:text-5xl md:text-7xl">
                  {s.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

// Trust strip that sits under the hero, like a course marketplace's "trusted by" row.
export function PartnerStrip() {
  return (
    <section id="partners" aria-label="Partners" className="bg-surface px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-base text-steel md:text-lg">
          Co-created with civil society, community radio, and local assemblies across Ghana
        </p>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8 md:justify-between">
          {PARTNERS.map((p) => (
            <li key={p.name}>
              <img
                src={p.logo}
                alt={p.name}
                className={`${p.h} w-auto object-contain opacity-80 mix-blend-multiply contrast-125 grayscale transition duration-300 hover:opacity-100 hover:contrast-100 hover:grayscale-0`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
