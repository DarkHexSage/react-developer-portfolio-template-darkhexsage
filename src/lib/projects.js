// Helpers shared by the project cards and the studio.

// Images are stored as "/projects/foo.webp" (served from /public), or as a
// data: URL while a new project is still a draft in the studio.
export function imageSrc(image) {
  if (!image) return "";
  if (/^(data:|blob:|https?:)/.test(image)) return image;
  return `${process.env.PUBLIC_URL || ""}${image}`;
}

// Accept both the new array form and the old comma-separated string.
export function techList(techstack) {
  if (Array.isArray(techstack)) return techstack.filter(Boolean);
  if (typeof techstack === "string")
    return techstack
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  return [];
}

export function slugify(text) {
  return (
    String(text || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "project"
  );
}
