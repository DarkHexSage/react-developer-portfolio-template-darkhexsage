// Minimal GitHub REST client for the studio.
// Publishing writes new images and the JSON data files in ONE commit (Git Data API),
// so Netlify/Vercel only rebuilds once.

const API = "https://api.github.com";

async function gh(token, path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    // GitHub's API responses are cacheable for 60s; a cached read right after a
    // publish would look like someone else changed the files.
    cache: "no-store",
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json()).message || "";
    } catch (e) {}
    if (res.status === 401) throw new Error("GitHub rejected the token. Check that it's pasted correctly and hasn't expired.");
    if (res.status === 403 || res.status === 404)
      throw new Error(
        `GitHub returned ${res.status}${detail ? ` (${detail})` : ""}. Check the repository name and that the token has Contents: read and write on it.`
      );
    throw new Error(`GitHub request failed (${res.status})${detail ? `: ${detail}` : ""}`);
  }
  return res.status === 204 ? null : res.json();
}

function decodeBase64Utf8(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// Latest commit on the branch. Reading files at this exact commit (instead of
// "the branch") avoids GitHub briefly serving the previous version after a push.
export async function headSha({ token, owner, repo, branch }) {
  const ref = await gh(token, `/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
  return ref.object.sha;
}

export async function fetchRemoteJson({ token, owner, repo, branch }, path, sha) {
  const at = sha || branch;
  const data = await gh(token, `/repos/${owner}/${repo}/contents/${path}?ref=${encodeURIComponent(at)}`);
  return JSON.parse(decodeBase64Utf8(data.content));
}

export async function checkAccess({ token, owner, repo }) {
  const data = await gh(token, `/repos/${owner}/${repo}`);
  if (data.permissions && !data.permissions.push) {
    throw new Error("This token can read the repository but can't write to it. Give it Contents: read and write.");
  }
  return data;
}

/**
 * @param {object} o
 * @param {Array<{path:string, base64:string}>} o.addFiles  binary files to add (repo paths)
 * @param {string[]} o.deletePaths  repo paths to remove
 * @param {Array<{path:string, data:any}>} o.jsonFiles  JSON files to write in full
 */
export async function publishChanges({ token, owner, repo, branch, jsonFiles, addFiles, deletePaths, message }) {
  const base = `/repos/${owner}/${repo}`;
  const ref = await gh(token, `${base}/git/ref/heads/${encodeURIComponent(branch)}`);
  const parentSha = ref.object.sha;
  const parent = await gh(token, `${base}/git/commits/${parentSha}`);

  const tree = [];
  for (const f of addFiles) {
    const blob = await gh(token, `${base}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content: f.base64, encoding: "base64" }),
    });
    tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  for (const f of jsonFiles) {
    tree.push({ path: f.path, mode: "100644", type: "blob", content: JSON.stringify(f.data, null, 2) + "\n" });
  }
  for (const p of deletePaths) tree.push({ path: p, mode: "100644", type: "blob", sha: null });

  const newTree = await gh(token, `${base}/git/trees`, {
    method: "POST",
    body: JSON.stringify({ base_tree: parent.tree.sha, tree }),
  });
  const commit = await gh(token, `${base}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message, tree: newTree.sha, parents: [parentSha] }),
  });
  await gh(token, `${base}/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });
  return commit;
}

// Read a public repo's metadata to prefill a project from its GitHub link.
export async function repoInfoFromUrl(url, token) {
  const m = String(url).match(/github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
  if (!m) throw new Error("Paste a link like https://github.com/user/repo first.");
  const [, owner, name] = m;
  const data = await gh(token, `/repos/${owner}/${name.replace(/\.git$/, "")}`);
  let languages = [];
  try {
    languages = Object.keys(await gh(token, `/repos/${owner}/${data.name}/languages`)).slice(0, 4);
  } catch (e) {}
  const prettyTitle = data.name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  const topics = (data.topics || []).map((t) => t.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
  return {
    title: prettyTitle,
    description: data.description || "",
    previewLink: data.homepage || "",
    techstack: Array.from(new Set([...languages, ...topics])).slice(0, 7),
  };
}
