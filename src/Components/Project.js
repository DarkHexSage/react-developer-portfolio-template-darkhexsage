import React from "react";
import { LinkIcon, GithubIcon } from "./Icons";
import { imageSrc, techList } from "../lib/projects";

function Project({ title, image, description, techstack, previewLink, githubLink, compact = false }) {
  const tags = techList(techstack);
  return (
    <article className="glass group flex flex-col overflow-hidden rounded-[28px] p-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-dusk">
        {image ? (
          <img
            src={imageSrc(image)}
            alt={`Screenshot of ${title}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10" />
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
        <h3 className="heading text-2xl">{title}</h3>
        <p className={`mt-2 text-[15px] leading-relaxed text-mist ${compact ? "line-clamp-3" : ""}`}>{description}</p>
        {tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tech stack">
            {tags.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex gap-2 pt-6">
          {previewLink && (
            <a href={previewLink} target="_blank" rel="noreferrer noopener" className="btn-ghost !px-4 !py-2">
              <LinkIcon width={16} height={16} /> Live preview
            </a>
          )}
          {githubLink && (
            <a href={githubLink} target="_blank" rel="noreferrer noopener" className="btn-ghost !px-4 !py-2">
              <GithubIcon width={16} height={16} /> Source
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default Project;
