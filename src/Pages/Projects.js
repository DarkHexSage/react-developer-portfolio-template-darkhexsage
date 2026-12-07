import React, { useMemo, useState } from "react";
import Project from "../Components/Project";
import { projectDetails } from "../Details";
import { techList } from "../lib/projects";

function Projects() {
  const [filter, setFilter] = useState("All");

  // Offer the most common technologies as filters.
  const filters = useMemo(() => {
    const counts = {};
    projectDetails.forEach((p) => techList(p.techstack).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    return ["All", ...Object.keys(counts).filter((t) => counts[t] > 1).sort((a, b) => counts[b] - counts[a]).slice(0, 8)];
  }, []);

  const shown = filter === "All" ? projectDetails : projectDetails.filter((p) => techList(p.techstack).includes(filter));

  return (
    <main className="max-width pt-16">
      <section>
        <h1 className="page-title">Projects</h1>
        <p className="lede mt-5">Security tooling, scanners and full-stack apps I've built and deployed. Each one runs live.</p>
      </section>

      {filters.length > 2 && (
        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects by technology">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                filter === f ? "border-white/30 bg-white/15 text-ink" : "border-white/10 bg-white/5 text-mist hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <Project key={p.id || p.title} {...p} />
        ))}
      </div>
    </main>
  );
}

export default Projects;
