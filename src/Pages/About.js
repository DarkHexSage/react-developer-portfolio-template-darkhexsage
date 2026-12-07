import React from "react";
import Work from "../Components/Work";
import { personalDetails, workDetails } from "../Details";

function About() {
  return (
    <main className="max-width pt-16">
      <section className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <h1 className="page-title">About me</h1>
        <p className="lede md:pt-3">{personalDetails.about}</p>
      </section>

      <section className="mt-20" aria-labelledby="exp-heading">
        <h2 id="exp-heading" className="heading text-3xl md:text-4xl">
          Experience
        </h2>
        <ol className="relative mt-8 space-y-4 before:absolute before:bottom-6 before:left-[7px] before:top-6 before:w-px before:bg-gradient-to-b before:from-tide/70 before:via-iris/50 before:to-rose/40">
          {workDetails.map(({ id, Position, Company, Location, Type, Duration }, i) => (
            <Work
              key={id || `${Company}-${Position}`}
              position={Position}
              company={Company}
              location={Location}
              type={Type}
              duration={Duration}
              current={i === 0}
            />
          ))}
        </ol>
      </section>
    </main>
  );
}

export default About;
