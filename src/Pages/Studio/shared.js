import React, { useEffect, useRef, useState } from "react";
import { imageFromTransfer } from "../../lib/image";
import { imageSrc } from "../../lib/projects";
import { ImageIcon, ListIcon, GridIcon } from "../../Components/Icons";

export const store = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false; // storage full or blocked: drafts just won't survive a reload
    }
  },
};

export const shortId = () => Math.random().toString(36).slice(2, 7);
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const keyOf = (item) => item.id || item.title || item.name || `${item.Company}-${item.Position}`;

export function moveItem(list, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

// "New" / "Edited" tag for a list item compared with what's published.
export function itemState(baselineList, item) {
  const before = baselineList.find((b) => keyOf(b) === keyOf(item));
  if (!before) return "New";
  return same(before, item) ? "" : "Edited";
}

export function StateChip({ state }) {
  if (!state) return null;
  return <span className={`chip !text-ink ${state === "New" ? "!border-tide/50" : "!border-iris/50"}`}>{state}</span>;
}

export function download(name, blobOrText, type = "application/json") {
  const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function IconBtn({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-full text-mist transition-colors hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent ${
        danger ? "hover:text-rose" : "hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Click / drop / paste image target. While mounted it also catches Ctrl+V / ⌘V
 * anywhere on the page, so each studio tab has exactly one paste target.
 */
export function ImageDrop({ value, onFile, busy, shape = "wide", title = "Paste an image", hint }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  const onFileRef = useRef(onFile);
  onFileRef.current = onFile;

  useEffect(() => {
    const onPaste = (e) => {
      const file = imageFromTransfer(e.clipboardData);
      if (file) {
        e.preventDefault();
        onFileRef.current(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const shapeClass = {
    wide: "aspect-[16/9] rounded-3xl",
    square: "aspect-square rounded-3xl",
    round: "aspect-square rounded-full",
  }[shape];

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = imageFromTransfer(e.dataTransfer);
          if (f) onFile(f);
        }}
        className={`relative grid w-full cursor-pointer place-items-center overflow-hidden border-2 border-dashed transition-colors ${shapeClass} ${
          dragging ? "border-tide bg-tide/10" : "border-white/15 bg-white/[0.03] hover:border-white/30"
        }`}
        aria-label={`${title}. Click to choose a file, drop one here, or paste from the clipboard.`}
      >
        {value ? (
          <>
            <img
              src={imageSrc(value)}
              alt=""
              className={`absolute inset-0 h-full w-full ${shape === "square" ? "object-contain p-6" : "object-cover"}`}
            />
            <span className="glass absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs">
              {busy ? "Preparing…" : "Click, drop or paste to replace"}
            </span>
          </>
        ) : (
          <div className="px-6 text-center text-mist">
            <ImageIcon className="mx-auto text-ink" />
            <p className="mt-3 font-medium text-ink">{busy ? "Preparing image…" : title}</p>
            <p className="mt-1 text-sm">{hint || "or drop an image here, or click to choose a file"}</p>
          </div>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) onFile(e.target.files[0]);
          e.target.value = "";
        }}
      />
    </>
  );
}

// List / grid switch for studio lists. The choice is remembered per list on this device.
export function useViewMode(name, initial = "list") {
  const key = `portfolio-studio:view:${name}`;
  const [mode, setMode] = useState(() => store.get(key) || initial);
  useEffect(() => {
    store.set(key, mode);
  }, [key, mode]);
  return [mode, setMode];
}

export function ViewToggle({ mode, onChange }) {
  const opt = (value, label, Icon) => (
    <button
      type="button"
      onClick={() => onChange(value)}
      aria-pressed={mode === value}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
        mode === value ? "bg-white/15 text-ink" : "text-mist hover:text-ink"
      }`}
    >
      <Icon /> {label}
    </button>
  );
  return (
    <div className="glass-soft inline-flex rounded-full p-1" role="group" aria-label="Layout">
      {opt("list", "List", ListIcon)}
      {opt("grid", "Grid", GridIcon)}
    </div>
  );
}
