import React, { useState } from "react";
import { contactDetails, socialMediaUrl } from "../Details";
import { MailIcon, CopyIcon, CheckIcon, LinkedinIcon, GithubIcon } from "../Components/Icons";

function Contact() {
  const { email } = contactDetails;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <main className="max-width pt-16">
      <section className="glass mx-auto max-w-3xl rounded-[36px] px-6 py-12 text-center md:px-14 md:py-16">
        <h1 className="page-title">Let's talk</h1>
        <p className="lede mx-auto mt-5">
          Have a role, a security review or a project in mind? Email me or reach out on LinkedIn and I'll get back to you.
        </p>

        <a href={`mailto:${email}`} className="heading name-light mt-10 inline-block break-all text-2xl md:text-4xl">
          {email}
        </a>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`mailto:${email}`} className="btn-primary">
            <MailIcon width={16} height={16} /> Send an email
          </a>
          <button type="button" onClick={copy} className="btn-ghost" aria-live="polite">
            {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}
            {copied ? "Copied" : "Copy address"}
          </button>
        </div>

        <div className="mt-10 flex justify-center gap-3 border-t border-white/10 pt-8">
          <a href={socialMediaUrl.linkdein} target="_blank" rel="noreferrer noopener" className="btn-ghost">
            <LinkedinIcon width={16} height={16} /> LinkedIn
          </a>
          <a href={socialMediaUrl.github} target="_blank" rel="noreferrer noopener" className="btn-ghost">
            <GithubIcon width={16} height={16} /> GitHub
          </a>
        </div>
      </section>
    </main>
  );
}

export default Contact;
