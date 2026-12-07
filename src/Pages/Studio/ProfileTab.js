import React, { useState } from "react";
import { ImageDrop } from "./shared";

function Field({ id, label, value, onChange, placeholder, type = "text", hint }) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input id={id} type={type} className="field" value={value || ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="mt-1.5 text-xs text-mist">{hint}</p>}
    </div>
  );
}

function ProfileTab({ data, updateSite, addImage, preview }) {
  const { personal, contact, social } = data.site;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setPart = (part, key) => (value) => updateSite((s) => ({ ...s, [part]: { ...s[part], [key]: value } }));

  const takePhoto = async (file) => {
    setError("");
    setBusy(true);
    try {
      const path = await addImage(file, { folder: "images", name: "profile", maxWidth: 900 });
      setPart("personal", "img")(path);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <section className="glass self-start rounded-[32px] p-5 md:p-7" aria-labelledby="photo-heading">
        <h2 id="photo-heading" className="heading mb-5 text-2xl">
          Photo
        </h2>
        <ImageDrop value={personal.img && preview(personal.img)} onFile={takePhoto} busy={busy} shape="round" title="Paste a photo" hint="or drop or click. Square photos fit best." />
        {error && (
          <p role="alert" className="mt-4 rounded-2xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm">
            {error}
          </p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-mist">Shown in a circle on the home page. Keep your face near the centre.</p>
      </section>

      <div className="space-y-6">
        <section className="glass rounded-[32px] p-5 md:p-7" aria-labelledby="intro-heading">
          <h2 id="intro-heading" className="heading mb-5 text-2xl">
            Introduction
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="name" label="Name" value={personal.name} onChange={setPart("personal", "name")} />
            <Field id="role" label="Role" value={personal.role} onChange={setPart("personal", "role")} placeholder="Purple Team Security Engineer" />
            <Field id="location" label="Location" value={personal.location} onChange={setPart("personal", "location")} placeholder="Costa Rica" />
            <Field id="tagline" label="Tagline" value={personal.tagline} onChange={setPart("personal", "tagline")} hint="One line under your name on the home page." />
            <div className="md:col-span-2">
              <label className="label" htmlFor="about">
                About
              </label>
              <textarea
                id="about"
                rows={7}
                className="field resize-y leading-relaxed"
                value={personal.about || ""}
                onChange={(e) => setPart("personal", "about")(e.target.value)}
              />
              <p className="mt-1.5 text-xs text-mist">Shown at the top of the About page.</p>
            </div>
            <label className="flex items-center gap-2.5 text-sm md:col-span-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-tide"
                checked={personal.showCurrentRole !== false}
                onChange={(e) => setPart("personal", "showCurrentRole")(e.target.checked)}
              />
              Show my current role on the home page
              <span className="text-mist">(the "Currently" badge next to your photo, taken from the top role under Experience)</span>
            </label>
          </div>
        </section>

        <section className="glass rounded-[32px] p-5 md:p-7" aria-labelledby="links-heading">
          <h2 id="links-heading" className="heading mb-5 text-2xl">
            Contact and links
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="email" type="email" label="Email" value={contact.email} onChange={setPart("contact", "email")} />
            <Field id="linkedin" label="LinkedIn" value={social.linkedin} onChange={setPart("social", "linkedin")} placeholder="https://www.linkedin.com/in/…" />
            <Field id="github" label="GitHub" value={social.github} onChange={setPart("social", "github")} placeholder="https://github.com/…" />
            <Field id="website" label="Website" value={social.website} onChange={setPart("social", "website")} placeholder="https://…" />
          </div>
        </section>
      </div>
    </div>
  );
}

export default ProfileTab;
