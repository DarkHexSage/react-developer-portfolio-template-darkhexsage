import React, { useRef, useState } from "react";
import Project from "../../Components/Project";
import { repoInfoFromUrl } from "../../lib/github";
import { imageSrc, slugify, techList } from "../../lib/projects";
import { UpIcon, DownIcon, LeftIcon, RightIcon, TrashIcon, EditIcon, PlusIcon, GithubIcon } from "../../Components/Icons";
import { ImageDrop, IconBtn, StateChip, ViewToggle, itemState, keyOf, moveItem, shortId, useViewMode } from "./shared";

const emptyForm = { id: null, title: "", description: "", techstack: [], techInput: "", previewLink: "", githubLink: "", image: "" };

function ProjectsTab({ data, baseline, updateProjects, addImage, preview, notify, token }) {
  const projects = data.projects;
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState("");
  const formRef = useRef(null);
  const [view, setView] = useViewMode("projects", "grid");

  const takeImage = async (file) => {
    setFormError("");
    setBusy("image");
    try {
      const path = await addImage(file, { folder: "projects", name: form.title || "project", maxWidth: 1600 });
      setForm((f) => ({ ...f, image: path }));
    } catch (e) {
      setFormError(e.message);
    } finally {
      setBusy("");
    }
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const addTech = (raw) => {
    const parts = techList(raw);
    if (!parts.length) return;
    setForm((f) => ({ ...f, techstack: Array.from(new Set([...f.techstack, ...parts])), techInput: "" }));
  };

  const onTechKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTech(form.techInput);
    } else if (e.key === "Backspace" && !form.techInput && form.techstack.length) {
      setForm((f) => ({ ...f, techstack: f.techstack.slice(0, -1) }));
    }
  };

  const autofill = async () => {
    setFormError("");
    setBusy("autofill");
    try {
      const info = await repoInfoFromUrl(form.githubLink, token);
      setForm((f) => ({
        ...f,
        title: f.title || info.title,
        description: f.description || info.description,
        previewLink: f.previewLink || info.previewLink,
        techstack: f.techstack.length ? f.techstack : info.techstack,
      }));
    } catch (e) {
      setFormError(e.message);
    } finally {
      setBusy("");
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setFormError("");
  };

  const save = (e) => {
    e.preventDefault();
    const techstack = Array.from(new Set([...form.techstack, ...techList(form.techInput)]));
    if (!form.title.trim()) return setFormError("Add a title so visitors know what this is.");
    if (!form.image) return setFormError("Add a cover image: paste a screenshot, drop a file, or click the image area.");
    const project = {
      id: form.id || `${slugify(form.title)}-${shortId()}`,
      title: form.title.trim(),
      image: form.image,
      description: form.description.trim(),
      techstack,
      previewLink: form.previewLink.trim(),
      githubLink: form.githubLink.trim(),
    };
    updateProjects((list) => (form.id ? list.map((p) => (keyOf(p) === form.id ? project : p)) : [project, ...list]));
    resetForm();
    notify("ok", `${form.id ? "Updated" : "Added"} "${project.title}". Publish when you're ready.`);
  };

  const edit = (p) => {
    setForm({ ...emptyForm, ...p, id: keyOf(p), techstack: techList(p.techstack), techInput: "" });
    setFormError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = (p) => {
    if (!window.confirm(`Remove "${p.title}" from your portfolio? It stays on GitHub until you publish.`)) return;
    updateProjects((list) => list.filter((x) => x !== p));
    if (keyOf(p) === form.id) resetForm();
  };

  const previewProps = {
    title: form.title || "Project title",
    image: form.image ? preview(form.image) : "",
    description: form.description || "A short description of what the project does and why it matters.",
    techstack: [...form.techstack, ...techList(form.techInput)],
    previewLink: form.previewLink,
    githubLink: form.githubLink,
  };

  return (
    <>
      <section ref={formRef} className="grid scroll-mt-28 gap-6 lg:grid-cols-[1.35fr_1fr]">
        <form onSubmit={save} className="glass rounded-[32px] p-5 md:p-7" noValidate>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="heading text-2xl">{form.id ? `Editing "${form.title}"` : "New project"}</h2>
            {(form.id || form.title || form.image) && (
              <button type="button" onClick={resetForm} className="text-sm text-mist hover:text-ink">
                {form.id ? "Cancel editing" : "Clear"}
              </button>
            )}
          </div>

          <ImageDrop value={form.image && preview(form.image)} onFile={takeImage} busy={busy === "image"} title="Paste a screenshot" />

          <div className="mt-6 grid gap-5">
            <div>
              <label className="label" htmlFor="githubLink">
                GitHub link
              </label>
              <div className="flex gap-2">
                <input id="githubLink" className="field" placeholder="https://github.com/DarkHexSage/my-tool" value={form.githubLink} onChange={set("githubLink")} />
                <button
                  type="button"
                  onClick={autofill}
                  disabled={!form.githubLink || busy === "autofill"}
                  className="btn-ghost shrink-0 disabled:opacity-40"
                  title="Fill empty fields from the repository's name, description, homepage and languages"
                >
                  <GithubIcon width={16} height={16} /> {busy === "autofill" ? "Reading…" : "Autofill"}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-mist">Paste the repo link and press Autofill to fill the empty fields below.</p>
            </div>

            <div>
              <label className="label" htmlFor="title">
                Title
              </label>
              <input id="title" className="field" placeholder="Container Security Scanner" value={form.title} onChange={set("title")} />
            </div>

            <div>
              <label className="label" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                className="field resize-y"
                placeholder="What it does, how it's built, where it runs."
                value={form.description}
                onChange={set("description")}
              />
            </div>

            <div>
              <label className="label" htmlFor="tech">
                Tech stack
              </label>
              <div className="field flex flex-wrap items-center gap-1.5 !py-2">
                {form.techstack.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setForm((f) => ({ ...f, techstack: f.techstack.filter((x) => x !== t) }))}
                    className="chip !text-ink hover:border-rose/50"
                    aria-label={`Remove ${t}`}
                  >
                    {t} <span className="ml-1 text-mist">×</span>
                  </button>
                ))}
                <input
                  id="tech"
                  className="min-w-[8rem] flex-1 bg-transparent py-0.5 outline-none placeholder:text-mist/60"
                  placeholder={form.techstack.length ? "Add more" : "Docker, Python, Trivy"}
                  value={form.techInput}
                  onChange={(e) => (e.target.value.includes(",") ? addTech(e.target.value) : set("techInput")(e))}
                  onKeyDown={onTechKey}
                  onBlur={() => addTech(form.techInput)}
                />
              </div>
              <p className="mt-1.5 text-xs text-mist">Press Enter or type a comma after each one.</p>
            </div>

            <div>
              <label className="label" htmlFor="previewLink">
                Live preview link
              </label>
              <input id="previewLink" className="field" placeholder="https://scanner.ittqc.com" value={form.previewLink} onChange={set("previewLink")} />
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-5 rounded-2xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm">
              {formError}
            </p>
          )}

          <button type="submit" className="btn-primary mt-6">
            {form.id ? (
              "Save changes"
            ) : (
              <>
                <PlusIcon width={16} height={16} /> Add project
              </>
            )}
          </button>
        </form>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-3 text-sm text-mist">Preview</p>
          <div className={form.title || form.image ? "" : "opacity-60"}>
            <Project {...previewProps} />
          </div>
        </aside>
      </section>

      <section className="mt-16" aria-labelledby="list-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="list-heading" className="heading text-3xl">
              Your projects
            </h2>
            <p className="mt-2 text-sm text-mist">Shown on the site in this order. The first three appear on the home page.</p>
          </div>
          <ViewToggle mode={view} onChange={setView} />
        </div>
        {projects.length === 0 ? (
          <p className="glass-soft mt-6 rounded-3xl p-8 text-center text-mist">No projects yet. Paste a screenshot above to add your first one.</p>
        ) : view === "grid" ? (
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <li key={keyOf(p)} className={`${form.id === keyOf(p) ? "glass ring-1 ring-tide/50" : "glass-soft"} flex flex-col overflow-hidden rounded-3xl p-2`}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-dusk">
                  <img src={imageSrc(preview(p.image))} alt="" className="h-full w-full object-cover" />
                  <span className="glass absolute left-2 top-2 grid h-7 min-w-[1.75rem] place-items-center rounded-full px-2 text-xs font-semibold" title="Position on the site">
                    {i + 1}
                  </span>
                  <span className="absolute right-2 top-2">
                    <StateChip state={itemState(baseline.projects, p)} />
                  </span>
                </div>
                <div className="flex-1 px-2 pt-3">
                  <p className="font-semibold">{p.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-mist">{techList(p.techstack).join(", ")}</p>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-white/10 px-1 pt-1">
                  <div className="flex">
                    <IconBtn label={`Move ${p.title} earlier`} onClick={() => updateProjects((l) => moveItem(l, i, -1))} disabled={i === 0}>
                      <LeftIcon />
                    </IconBtn>
                    <IconBtn label={`Move ${p.title} later`} onClick={() => updateProjects((l) => moveItem(l, i, 1))} disabled={i === projects.length - 1}>
                      <RightIcon />
                    </IconBtn>
                  </div>
                  <div className="flex">
                    <IconBtn label={`Edit ${p.title}`} onClick={() => edit(p)}>
                      <EditIcon />
                    </IconBtn>
                    <IconBtn label={`Remove ${p.title}`} onClick={() => remove(p)} danger>
                      <TrashIcon />
                    </IconBtn>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <ol className="mt-6 space-y-3">
            {projects.map((p, i) => (
              <li key={keyOf(p)} className={`${form.id === keyOf(p) ? "glass" : "glass-soft"} flex items-center gap-4 rounded-3xl p-2.5 pr-3`}>
                <img src={imageSrc(preview(p.image))} alt="" className="h-16 w-24 shrink-0 rounded-2xl object-cover sm:h-20 sm:w-32" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate font-semibold">
                    {p.title} <StateChip state={itemState(baseline.projects, p)} />
                  </p>
                  <p className="mt-0.5 truncate text-sm text-mist">{techList(p.techstack).join(", ")}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <IconBtn label={`Move ${p.title} up`} onClick={() => updateProjects((l) => moveItem(l, i, -1))} disabled={i === 0}>
                    <UpIcon />
                  </IconBtn>
                  <IconBtn label={`Move ${p.title} down`} onClick={() => updateProjects((l) => moveItem(l, i, 1))} disabled={i === projects.length - 1}>
                    <DownIcon />
                  </IconBtn>
                  <IconBtn label={`Edit ${p.title}`} onClick={() => edit(p)}>
                    <EditIcon />
                  </IconBtn>
                  <IconBtn label={`Remove ${p.title}`} onClick={() => remove(p)} danger>
                    <TrashIcon />
                  </IconBtn>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}

export default ProjectsTab;
