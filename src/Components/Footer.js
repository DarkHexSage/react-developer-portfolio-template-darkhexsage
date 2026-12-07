import React from "react";
import { personalDetails } from "../Details";

function Footer() {
  return (
    <footer className="max-width mt-24 pb-10">
      <div className="flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-mist sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {personalDetails.name}. Built with React and Tailwind.
        </p>
        <p>
          Based on the template by{" "}
          <a className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white" href="https://pavanmg.in" target="_blank" rel="noreferrer noopener">
            Pavan MG
          </a>
        </p>
      </div>
    </footer>
  );
}
export default Footer;
