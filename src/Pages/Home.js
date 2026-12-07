import React, { useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import Project from "../Components/Project";
import { PinIcon } from "../Components/Icons";
import { imageSrc } from "../lib/projects";
import { personalDetails, workDetails, certifications, projectDetails } from "../Details";

function Home() {
  const { name, role, location, tagline, img } = personalDetails;
  const current = personalDetails.showCurrentRole === false ? null : workDetails[0];
  const scope = useRef(null);

  // One orchestrated entrance for the hero; nothing else on the page animates on its own.
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof gsap.context !== "function") return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from("[data-hero='line']", { y: 28, opacity: 0, duration: 0.9, stagger: 0.12 })
        .from("[data-hero='portrait']", { scale: 0.94, opacity: 0, duration: 1.1 }, 0.15)
        .from("[data-hero='badge']", { y: 12, opacity: 0, duration: 0.6 }, 0.8);
    }, scope);
    return () => ctx.revert();
  }, []);

  return (
    <main>
      <section ref={scope} className="max-width grid items-center gap-12 pt-16 md:grid-cols-[1.25fr_1fr] md:pt-24">
        <div>
          <p data-hero="line" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-mist">
            <span className="text-ink">{role}</span>
            <span className="inline-flex items-center gap-1">
              <PinIcon width={16} height={16} /> {location}
            </span>
          </p>
          <h1 data-hero="line" className="heading mt-5 text-5xl leading-[0.98] sm:text-6xl lg:text-[5.5rem]">
            <span className="name-light">{name}</span>
          </h1>
          <p data-hero="line" className="lede mt-6 text-xl">
            {tagline}
          </p>
          <div data-hero="line" className="mt-9 flex flex-wrap gap-3">
            <Link to="/projects" className="btn-primary">
              See my projects
            </Link>
            <Link to="/contact" className="btn-ghost">
              Get in touch
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          <div data-hero="portrait" className="glass rounded-full p-3">
            <img src={imageSrc(img)} alt={`Portrait of ${name}`} className="aspect-square w-full rounded-full object-cover" />
          </div>
          {current && (
            <div data-hero="badge" className="glass absolute -bottom-2 left-0 rounded-2xl px-4 py-3 sm:-left-6">
              <p className="text-xs text-mist">Currently</p>
              <p className="text-sm font-semibold">
                {current.Position} at {current.Company}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="max-width mt-24" aria-labelledby="certs-heading">
        <div className="glass-soft rounded-3xl px-5 py-5 md:px-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="certs-heading" className="text-sm text-mist">
              {certifications.length} of my certifications
            </h2>
            <Link to="/technologies" className="text-sm text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white">
              View all skills
            </Link>
          </div>
          <ul className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
            {certifications.map((c) => (
              <li key={c.id || c.name} title={c.full}>
                <img src={imageSrc(c.img)} alt={c.full} className="h-14 w-14 object-contain md:h-16 md:w-16" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-width mt-24" aria-labelledby="work-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="work-heading" className="heading text-3xl md:text-4xl">
            Recent projects
          </h2>
          <Link to="/projects" className="text-sm text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white">
            All {projectDetails.length} projects
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projectDetails.slice(0, 3).map((p) => (
            <Project key={p.id || p.title} {...p} compact />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
