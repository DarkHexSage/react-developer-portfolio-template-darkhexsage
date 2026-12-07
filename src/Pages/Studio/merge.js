// Re-apply the studio's unpublished edits on top of newer content from GitHub.
// base = what the edits started from, mine = base + edits, remote = latest on GitHub.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const keyOf = (item) => item.id || item.title || item.name || `${item.Company}-${item.Position}`;

function mergeList(base = [], mine = [], remote = []) {
  if (same(base, mine)) return remote; // nothing changed here locally
  if (same(base, remote)) return mine; // nothing changed here remotely

  const baseKeys = new Map(base.map((x) => [keyOf(x), x]));
  const mineKeys = new Set(mine.map(keyOf));

  // Drop what I removed, swap in what I edited.
  let result = remote
    .filter((x) => !(baseKeys.has(keyOf(x)) && !mineKeys.has(keyOf(x))))
    .map((x) => {
      const mineItem = mine.find((m) => keyOf(m) === keyOf(x));
      const baseItem = baseKeys.get(keyOf(x));
      return mineItem && baseItem && !same(mineItem, baseItem) ? mineItem : x;
    });

  // Insert what I added at the same position I put it.
  mine.forEach((item, i) => {
    const k = keyOf(item);
    if (baseKeys.has(k) || result.some((r) => keyOf(r) === k)) return;
    result = [...result.slice(0, i), item, ...result.slice(i)];
  });
  return result;
}

function mergeObject(base = {}, mine = {}, remote = {}) {
  const out = { ...remote };
  Object.keys({ ...base, ...mine }).forEach((k) => {
    if (!same(base[k], mine[k])) out[k] = mine[k];
  });
  return out;
}

export function mergeData(base, mine, remote) {
  const site = {
    ...remote.site,
    personal: mergeObject(base.site.personal, mine.site.personal, remote.site.personal),
    contact: mergeObject(base.site.contact, mine.site.contact, remote.site.contact),
    social: mergeObject(base.site.social, mine.site.social, remote.site.social),
    work: mergeList(base.site.work, mine.site.work, remote.site.work),
    certifications: mergeList(base.site.certifications, mine.site.certifications, remote.site.certifications),
  };
  return { projects: mergeList(base.projects, mine.projects, remote.projects), site };
}
