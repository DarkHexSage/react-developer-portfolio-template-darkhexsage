import React, { useRef, useState } from "react";
import { imageSrc, slugify } from "../../lib/projects";
import { UpIcon, DownIcon, LeftIcon, RightIcon, TrashIcon, EditIcon, PlusIcon } from "../../Components/Icons";
import { ImageDrop, IconBtn, StateChip, ViewToggle, itemState, keyOf, moveItem, shortId, useViewMode } from "./shared";

const emptyForm = { id: null, name: "", full: "", img: "" };

function CertsTab({ data, baseline, updateSite, addImage, preview, notify }) {
  const certs = data.site.certifications;
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);
  const [view, setView] = useViewMode("certs", "grid");

  const updateCerts = (fn) => updateSite((s) => ({ ...s, certifications: fn(s.certifications) }));

  const takeBadge = async (file) => {
    setError("");
    setBusy(true);
    try {
      const path = await addImage(file, { folder: "certs", name: form.name || "cert", maxWidth: 500 });
      setForm((f) => ({ ...f, img: path }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setForm(emptyForm);
    setError("");
  };

  const save = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Add a short name, like CKS or OSCP.");
    if (!form.img) return setError("Add the badge image: paste it, drop it, or click the image area.");
    const cert = {
      id: form.id || `${slugify(form.name)}-${shortId()}`,
      name: form.name.trim(),
      full: form.full.trim() || form.name.trim(),
      img: form.img,
    };
    updateCerts((list) => (form.id ? list.map((c) => (keyOf(c) === form.id ? cert : c)) : [...list, cert]));
    reset();
    notify("ok", `${form.id ? "Updated" : "Added"} ${cert.name}. Publish when you're ready.`);
  };

  const edit = (c) => {
    setForm({ ...emptyForm, ...c, id: keyOf(c) });
    setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = (c) => {
    if (!window.confirm(`Remove ${c.name} from your certifications?`)) return;
    updateCerts((list) => list.filter((x) => x !== c));
    if (keyOf(c) === form.id) reset();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form ref={formRef} onSubmit={save} className="glass scroll-mt-28 self-start rounded-[32px] p-5 md:p-7 lg:sticky lg:top-28" noValidate>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="heading text-2xl">{form.id ? `Editing ${form.name}` : "New certification"}</h2>
          {(form.id || form.name || form.img) && (
            <button type="button" onClick={reset} className="text-sm text-mist hover:text-ink">
              {form.id ? "Cancel" : "Clear"}
            </button>
          )}
        </div>
        <ImageDrop value={form.img && preview(form.img)} onFile={takeBadge} busy={busy} shape="square" title="Paste the badge" hint="Transparent PNGs keep their transparency." />
        <div className="mt-6 space-y-5">
          <div>
            <label className="label" htmlFor="cert-name">
              Short name
            </label>
            <input id="cert-name" className="field" placeholder="OSCP" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="label" htmlFor="cert-full">
              Full name
            </label>
            <input
              id="cert-full"
              className="field"
              placeholder="Offensive Security Certified Professional"
              value={form.full}
              onChange={(e) => setForm((f) => ({ ...f, full: e.target.value }))}
            />
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-5 rounded-2xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary mt-6">
          {form.id ? (
            "Save changes"
          ) : (
            <>
              <PlusIcon width={16} height={16} /> Add certification
            </>
          )}
        </button>
      </form>

      <section aria-labelledby="certs-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="certs-heading" className="heading text-3xl">
              Your certifications
            </h2>
            <p className="mt-2 text-sm text-mist">Shown in this order on the home and Skills pages.</p>
          </div>
          <ViewToggle mode={view} onChange={setView} />
        </div>
        {certs.length === 0 ? (
          <p className="glass-soft mt-6 rounded-3xl p-8 text-center text-mist">No certifications yet. Paste a badge to add one.</p>
        ) : view === "grid" ? (
          <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {certs.map((c, i) => (
              <li key={keyOf(c)} className={`${form.id === keyOf(c) ? "glass ring-1 ring-tide/50" : "glass-soft"} relative flex flex-col items-center rounded-3xl px-3 pb-2 pt-5 text-center`}>
                <span className="absolute left-3 top-3 text-xs text-mist" title="Position on the site">
                  {i + 1}
                </span>
                <span className="absolute right-2 top-2">
                  <StateChip state={itemState(baseline.site.certifications, c)} />
                </span>
                <img src={imageSrc(preview(c.img))} alt="" className="h-20 w-20 object-contain" />
                <p className="mt-3 font-semibold">{c.name}</p>
                <p className="mt-0.5 line-clamp-2 min-h-[2rem] text-xs leading-snug text-mist" title={c.full}>
                  {c.full}
                </p>
                <div className="mt-2 flex w-full justify-center border-t border-white/10 pt-1">
                  <IconBtn label={`Move ${c.name} earlier`} onClick={() => updateCerts((l) => moveItem(l, i, -1))} disabled={i === 0}>
                    <LeftIcon />
                  </IconBtn>
                  <IconBtn label={`Move ${c.name} later`} onClick={() => updateCerts((l) => moveItem(l, i, 1))} disabled={i === certs.length - 1}>
                    <RightIcon />
                  </IconBtn>
                  <IconBtn label={`Edit ${c.name}`} onClick={() => edit(c)}>
                    <EditIcon />
                  </IconBtn>
                  <IconBtn label={`Remove ${c.name}`} onClick={() => remove(c)} danger>
                    <TrashIcon />
                  </IconBtn>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <ol className="mt-6 space-y-3">
            {certs.map((c, i) => (
              <li key={keyOf(c)} className={`${form.id === keyOf(c) ? "glass" : "glass-soft"} flex items-center gap-3 rounded-3xl p-3`}>
                <img src={imageSrc(preview(c.img))} alt="" className="h-14 w-14 shrink-0 object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold">
                    {c.name} <StateChip state={itemState(baseline.site.certifications, c)} />
                  </p>
                  <p className="truncate text-sm text-mist" title={c.full}>
                    {c.full}
                  </p>
                </div>
                <div className="flex shrink-0 items-center">
                  <IconBtn label={`Move ${c.name} up`} onClick={() => updateCerts((l) => moveItem(l, i, -1))} disabled={i === 0}>
                    <UpIcon />
                  </IconBtn>
                  <IconBtn label={`Move ${c.name} down`} onClick={() => updateCerts((l) => moveItem(l, i, 1))} disabled={i === certs.length - 1}>
                    <DownIcon />
                  </IconBtn>
                  <IconBtn label={`Edit ${c.name}`} onClick={() => edit(c)}>
                    <EditIcon />
                  </IconBtn>
                  <IconBtn label={`Remove ${c.name}`} onClick={() => remove(c)} danger>
                    <TrashIcon />
                  </IconBtn>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export default CertsTab;
