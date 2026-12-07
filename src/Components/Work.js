import React from "react";
import { PinIcon } from "./Icons";

// One stop on the career timeline. `current` gets the lit node.
function Work({ position, company, location, type, duration, current }) {
  return (
    <li className="relative pl-10">
      <span
        className={`absolute left-[7px] top-6 h-3 w-3 -translate-x-1/2 rounded-full ring-4 ring-abyss ${
          current ? "bg-tide shadow-[0_0_16px_4px_rgba(76,201,240,0.6)]" : "bg-white/40"
        }`}
        aria-hidden
      />
      <div className={`${current ? "glass" : "glass-soft"} rounded-2xl px-5 py-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-lg font-semibold text-ink">{position}</h3>
          <p className="text-sm text-mist">{duration}</p>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-mist">
          <span className="text-ink/90">{company}</span>
          <span className="inline-flex items-center gap-1">
            <PinIcon width={14} height={14} /> {location}
          </span>
          {type && <span className="chip">{type}</span>}
        </div>
      </div>
    </li>
  );
}

export default Work;
