import React from "react";
import { certifications, techStack } from "../Details";
import { imageSrc } from "../lib/projects";

function Technologies() {
  return (
    <main className="max-width pt-16">
      <section>
        <h1 className="page-title">Skills & certifications</h1>
        <p className="lede mt-5">
          Certifications earned across Kubernetes, Red Hat, cloud and offensive security, and the tools I use day to day.
        </p>
      </section>

      <section className="mt-14" aria-labelledby="cert-heading">
        <h2 id="cert-heading" className="heading text-3xl">
          Certifications
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {certifications.map((c) => (
            <li key={c.id || c.name} className="glass flex flex-col items-center rounded-3xl px-4 pb-5 pt-6 text-center">
              <img src={imageSrc(c.img)} alt="" className="h-24 w-24 object-contain md:h-28 md:w-28" />
              <p className="mt-4 font-semibold">{c.name}</p>
              <p className="mt-1 text-xs leading-snug text-mist">{c.full}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 space-y-10" aria-labelledby="stack-heading">
        <h2 id="stack-heading" className="heading text-3xl">
          Tech stack
        </h2>
        {techStack.map((g) => (
          <div key={g.group} className="grid gap-4 md:grid-cols-[220px_1fr]">
            <h3 className="pt-3 text-mist">{g.group}</h3>
            <ul className="flex flex-wrap gap-3">
              {g.items.map((t) => (
                <li key={t.name} className="glass-soft flex items-center gap-3 rounded-2xl py-2 pl-2 pr-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/90">
                    <img src={t.img} alt="" className="h-7 w-7 object-contain" />
                  </span>
                  <span className="text-sm font-medium">{t.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}

export default Technologies;
