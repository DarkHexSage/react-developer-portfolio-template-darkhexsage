import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { logos, socialMediaUrl } from "../Details";
import { GithubIcon, LinkedinIcon, GlobeIcon, MenuIcon, CloseIcon } from "./Icons";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/technologies", label: "Skills" },
  { to: "/projects", label: "Projects" },
  { to: "/contact", label: "Contact" },
];

function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { linkdein, github, twitter } = socialMediaUrl;
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-sm transition-colors ${
      isActive ? "bg-white/10 text-ink" : "text-mist hover:text-ink"
    }`;

  const socials = [
    { href: github, label: "GitHub", Icon: GithubIcon },
    { href: linkdein, label: "LinkedIn", Icon: LinkedinIcon },
    { href: twitter, label: "Website", Icon: GlobeIcon },
  ];

  return (
    <header className="sticky top-0 z-40 pt-4">
      <div className="max-width">
        <div className="glass flex items-center justify-between rounded-full py-2 pl-3 pr-2">
          <NavLink to="/" className="flex items-center gap-2.5" aria-label="Home">
            <img className="h-8 w-8" src={logos.logogradient} alt="" />
            <span className="hidden font-display text-lg sm:inline">Adriano Aguilar</span>
          </NavLink>

          <nav className="hidden md:block" aria-label="Main">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end className={navClass}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-1 md:flex">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="rounded-full p-2 text-mist transition-colors hover:bg-white/10 hover:text-ink"
              >
                <Icon />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            className="rounded-full p-2 text-ink md:hidden"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {isOpen && (
          <nav className="glass mt-2 rounded-3xl p-3 md:hidden" aria-label="Mobile">
            <ul className="flex flex-col">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end
                    className={({ isActive }) =>
                      `block rounded-2xl px-4 py-3 ${isActive ? "bg-white/10 text-ink" : "text-mist"}`
                    }
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex gap-2 border-t border-white/10 px-2 pt-3">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer noopener" aria-label={label} className="rounded-full p-2 text-mist">
                  <Icon />
                </a>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;
