import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { projectDetails, studioConfig } from "../../Details";
import site from "../../data/site.json";
import { prepareImage } from "../../lib/image";
import { checkAccess, fetchRemoteJson, headSha, publishChanges } from "../../lib/github";
import { mergeData } from "./merge";
import { slugify } from "../../lib/projects";
import { store, shortId, same, keyOf, download } from "./shared";
import ProjectsTab from "./ProjectsTab";
import ProfileTab from "./ProfileTab";
import CertsTab from "./CertsTab";
import ExperienceTab from "./ExperienceTab";

const DRAFT_KEY = "portfolio-studio:draft-v2";
const SETTINGS_KEY = "portfolio-studio:settings";
const MANAGED_DIRS = ["/projects/", "/certs/", "/images/"]; // images the studio may delete when unused

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "profile", label: "Profile" },
  { id: "certs", label: "Certifications" },
  { id: "experience", label: "Experience" },
];

const bundled = { projects: projectDetails, site };

function imagesIn(data) {
  return new Set(
    [...data.projects.map((p) => p.image), data.site.personal?.img, ...(data.site.certifications || []).map((c) => c.img)].filter(Boolean)
  );
}

// Which parts of the portfolio changed, for the status bar and commit message.
function changedSections(data, base) {
  const out = [];
  if (!same(data.projects, base.projects)) out.push("projects");
  const s = data.site,
    b = base.site;
  if (!same([s.personal, s.contact, s.social], [b.personal, b.contact, b.social])) out.push("profile");
  if (!same(s.certifications, b.certifications)) out.push("certifications");
  if (!same(s.work, b.work)) out.push("experience");
  return out;
}

function Studio() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "projects";

  // Only restore a saved draft if it holds unpublished work; otherwise start from the deployed content.
  const draft = useMemo(() => {
    const d = store.get(DRAFT_KEY);
    return d && !same(d.data, d.baseline) ? d : null;
  }, []);
  const savedSettings = useMemo(() => store.get(SETTINGS_KEY), []);

  const [baseline, setBaseline] = useState(draft?.baseline || bundled);
  const [data, setData] = useState(draft?.data || bundled);
  const [pending, setPending] = useState(draft?.pending || {}); // "/certs/x.webp" -> { base64, dataUrl }
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState(null); // { kind: "ok" | "error", text, link? }
  const [settings, setSettings] = useState({
    owner: studioConfig.owner,
    repo: studioConfig.repo,
    branch: studioConfig.branch,
    token: "",
    remember: false,
    ...(savedSettings || {}),
  });

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    document.title = "Studio";
    return () => meta.remove();
  }, []);

  useEffect(() => {
    store.set(DRAFT_KEY, { baseline, data, pending });
  }, [baseline, data, pending]);

  useEffect(() => {
    store.set(SETTINGS_KEY, settings.remember ? settings : { ...settings, token: "" });
  }, [settings]);

  const sections = changedSections(data, baseline);
  const dirty = sections.length > 0;

  // ---------- helpers handed to the tabs ----------
  const updateProjects = useCallback((fn) => setData((d) => ({ ...d, projects: fn(d.projects) })), []);
  const updateSite = useCallback((fn) => setData((d) => ({ ...d, site: fn(d.site) })), []);
  const preview = useCallback((path) => pending[path]?.dataUrl || path, [pending]);
  const notify = useCallback((kind, text) => setNotice(text ? { kind, text } : null), []);

  const addImage = useCallback(async (file, { folder, name, maxWidth }) => {
    const img = await prepareImage(file, { maxWidth });
    const path = `/${folder}/${slugify(name || folder)}-${shortId()}.${img.ext}`;
    setPending((p) => ({ ...p, [path]: { base64: img.base64, dataUrl: img.dataUrl } }));
    return path;
  }, []);

  // ---------- GitHub ----------
  const repoArgs = {
    token: settings.token.trim(),
    owner: settings.owner.trim(),
    repo: settings.repo.trim(),
    branch: settings.branch.trim(),
  };

  const fetchRemote = async () => {
    const sha = await headSha(repoArgs);
    const [projects, siteJson] = await Promise.all([
      fetchRemoteJson(repoArgs, studioConfig.projectsPath, sha),
      fetchRemoteJson(repoArgs, studioConfig.sitePath, sha),
    ]);
    return { projects, site: siteJson };
  };

  const loadFromGitHub = async () => {
    if (dirty && !window.confirm("Loading from GitHub replaces your unpublished changes. Continue?")) return;
    setBusy("load");
    setNotice(null);
    try {
      const remote = await fetchRemote();
      setBaseline(remote);
      setData(remote);
      setPending({});
      setNotice({ kind: "ok", text: `Loaded the latest content from ${repoArgs.owner}/${repoArgs.repo}.` });
    } catch (e) {
      setNotice({ kind: "error", text: e.message });
    } finally {
      setBusy("");
    }
  };

  // With a remembered token and no draft, start from what's actually on GitHub
  // (the deployed bundle can lag a minute behind a fresh publish).
  const autoLoaded = useRef(false);
  useEffect(() => {
    if (autoLoaded.current || draft || !settings.token) return;
    autoLoaded.current = true;
    fetchRemote()
      .then((remote) => {
        setBaseline(remote);
        setData(remote);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toRepoPath = (publicPath) => `${studioConfig.publicDir}${publicPath}`;

  const publish = async () => {
    if (!repoArgs.token) {
      setNotice({ kind: "error", text: "Paste a GitHub token under Publishing to publish, or use Download files instead." });
      return;
    }
    setBusy("publish");
    setNotice(null);
    try {
      await checkAccess(repoArgs);
      const remote = await fetchRemote();
      // GitHub has newer content than what these edits started from (another
      // publish, a commit from your computer, or a site build that wasn't live yet).
      // Re-apply the edits on top of it instead of overwriting it.
      let base = baseline;
      let next = data;
      let merged = false;
      if (!same(remote, baseline)) {
        next = mergeData(baseline, data, remote);
        base = remote;
        merged = true;
        setBaseline(remote);
        setData(next);
        if (same(next, remote)) {
          setNotice({ kind: "ok", text: "Your changes are already on GitHub. Nothing new to publish." });
          return;
        }
      }
      const sections = changedSections(next, base);
      const used = imagesIn(next);
      const addFiles = Object.entries(pending)
        .filter(([path]) => used.has(path))
        .map(([path, img]) => ({ path: toRepoPath(path), base64: img.base64 }));
      const deletePaths = Array.from(imagesIn(base))
        .filter((img) => MANAGED_DIRS.some((d) => img.startsWith(d)) && !used.has(img))
        .map(toRepoPath);

      const jsonFiles = [];
      if (!same(next.projects, base.projects)) jsonFiles.push({ path: studioConfig.projectsPath, data: next.projects });
      if (!same(next.site, base.site)) jsonFiles.push({ path: studioConfig.sitePath, data: next.site });

      const beforeIds = new Set(base.projects.map(keyOf));
      const added = next.projects.filter((p) => !beforeIds.has(keyOf(p)));
      const onlyAddedOne = sections.length === 1 && sections[0] === "projects" && added.length === 1 && next.projects.length === base.projects.length + 1;
      const message = onlyAddedOne ? `Add project: ${added[0].title}` : `Update portfolio ${sections.join(", ")}`;

      const commit = await publishChanges({ ...repoArgs, jsonFiles, addFiles, deletePaths, message });
      setBaseline(next);
      setData(next);
      setPending({});
      setNotice({
        kind: "ok",
        text: `${merged ? "Published, combined with newer changes that were already on GitHub. " : "Published. "}Your host will rebuild the site, which usually takes a minute or two.`,
        link: commit.html_url,
      });
    } catch (e) {
      setNotice({ kind: "error", text: e.message });
    } finally {
      setBusy("");
    }
  };

  const downloadFiles = () => {
    if (!same(data.projects, baseline.projects)) download("projects.json", JSON.stringify(data.projects, null, 2) + "\n");
    if (!same(data.site, baseline.site)) setTimeout(() => download("site.json", JSON.stringify(data.site, null, 2) + "\n"), 250);
    const used = imagesIn(data);
    const files = Object.entries(pending).filter(([path]) => used.has(path));
    files.forEach(([path, img], i) =>
      setTimeout(() => {
        fetch(img.dataUrl)
          .then((r) => r.blob())
          .then((b) => download(path.split("/").filter(Boolean).join("__"), b));
      }, 500 + 300 * i)
    );
    setNotice({
      kind: "ok",
      text:
        "Downloaded. JSON files go in src/data/. Image names start with their folder (certs__x.webp goes to public/certs/x.webp). Then commit.",
    });
  };

  const discard = () => {
    if (!window.confirm("Discard all unpublished changes?")) return;
    setData(baseline);
    setPending({});
    setNotice(null);
  };

  const tabProps = { data, baseline, updateProjects, updateSite, addImage, preview, notify, token: repoArgs.token };

  return (
    <main className="max-width pt-16 pb-32">
      <section>
        <h1 className="page-title">Studio</h1>
        <p className="lede mt-5">
          Edit everything on your portfolio: projects, your photo and bio, certifications and experience. Paste images with Ctrl+V
          or ⌘V, then publish once when you're done.
        </p>
      </section>

      <nav className="glass-soft mt-10 inline-flex flex-wrap gap-1 rounded-full p-1.5" aria-label="Studio sections">
        {TABS.map((t) => {
          const changed = sections.includes(t.id === "certs" ? "certifications" : t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setParams(t.id === "projects" ? {} : { tab: t.id }, { replace: true })}
              aria-current={tab === t.id ? "page" : undefined}
              className={`relative rounded-full px-4 py-2 text-sm transition-colors ${tab === t.id ? "bg-white/15 text-ink" : "text-mist hover:text-ink"}`}
            >
              {t.label}
              {changed && <span className="ml-2 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-tide" aria-label="has unpublished changes" />}
            </button>
          );
        })}
      </nav>

      <div className="mt-8">
        {tab === "projects" && <ProjectsTab {...tabProps} />}
        {tab === "profile" && <ProfileTab {...tabProps} />}
        {tab === "certs" && <CertsTab {...tabProps} />}
        {tab === "experience" && <ExperienceTab {...tabProps} />}
      </div>

      {/* ---------- publishing settings ---------- */}
      <section className="mt-20" aria-labelledby="publish-heading">
        <h2 id="publish-heading" className="heading text-3xl">
          Publishing
        </h2>
        <div className="glass-soft mt-6 grid gap-6 rounded-3xl p-5 md:grid-cols-[1fr_1.2fr] md:p-7">
          <div className="space-y-3 text-sm leading-relaxed text-mist">
            <p>
              Publish commits your images and content straight to GitHub in one commit. Netlify (or Vercel) sees the commit and redeploys
              the site.
            </p>
            <p>
              It needs a{" "}
              <a
                className="text-ink underline decoration-white/30 underline-offset-4"
                href="https://github.com/settings/personal-access-tokens/new"
                target="_blank"
                rel="noreferrer noopener"
              >
                fine-grained token
              </a>{" "}
              limited to this one repository with <span className="text-ink">Contents: read and write</span>. The token stays in this browser
              and is only sent to api.github.com.
            </p>
            <p>No token? Use Download files and commit them yourself.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="owner">
                Owner
              </label>
              <input id="owner" className="field" value={settings.owner} onChange={(e) => setSettings((s) => ({ ...s, owner: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="branch">
                Branch
              </label>
              <input id="branch" className="field" value={settings.branch} onChange={(e) => setSettings((s) => ({ ...s, branch: e.target.value }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="repo">
                Repository
              </label>
              <input id="repo" className="field" value={settings.repo} onChange={(e) => setSettings((s) => ({ ...s, repo: e.target.value }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="token">
                GitHub token
              </label>
              <input
                id="token"
                type="password"
                autoComplete="off"
                spellCheck={false}
                className="field font-mono"
                placeholder="github_pat_…"
                value={settings.token}
                onChange={(e) => setSettings((s) => ({ ...s, token: e.target.value }))}
              />
              <label className="mt-2 flex items-center gap-2 text-sm text-mist">
                <input
                  type="checkbox"
                  checked={settings.remember}
                  onChange={(e) => setSettings((s) => ({ ...s, remember: e.target.checked }))}
                  className="h-4 w-4 accent-tide"
                />
                Remember the token on this device
              </label>
            </div>
            <div className="sm:col-span-2">
              <button type="button" onClick={loadFromGitHub} disabled={!!busy} className="btn-ghost disabled:opacity-40">
                {busy === "load" ? "Loading…" : "Load from GitHub"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- sticky action bar ---------- */}
      {(dirty || notice) && (
        <div className="fixed inset-x-0 bottom-4 z-40 px-4">
          <div className="glass mx-auto flex max-w-4xl flex-wrap items-center gap-3 rounded-3xl px-4 py-3 md:rounded-full md:pl-6">
            <p className={`min-w-0 flex-1 text-sm ${notice?.kind === "error" ? "text-rose" : "text-ink"}`} role="status">
              {notice ? (
                <>
                  {notice.text}{" "}
                  {notice.link && (
                    <a className="underline underline-offset-4" href={notice.link} target="_blank" rel="noreferrer noopener">
                      View commit
                    </a>
                  )}
                </>
              ) : (
                `Unpublished changes to ${sections.join(", ")}`
              )}
            </p>
            {dirty ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={discard} disabled={!!busy} className="btn !px-3 text-mist hover:text-ink">
                  Discard
                </button>
                <button type="button" onClick={downloadFiles} disabled={!!busy} className="btn-ghost">
                  Download files
                </button>
                <button type="button" onClick={publish} disabled={!!busy} className="btn-primary disabled:opacity-60">
                  {busy === "publish" ? "Publishing…" : "Publish"}
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setNotice(null)} className="btn !px-3 text-mist hover:text-ink">
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Studio;
