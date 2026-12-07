import React from "react";
import { UpIcon, DownIcon, TrashIcon, PlusIcon } from "../../Components/Icons";
import { IconBtn, StateChip, itemState, keyOf, moveItem, shortId } from "./shared";

const FIELDS = [
  { key: "Position", label: "Position", placeholder: "Senior Security Engineer", span: true },
  { key: "Company", label: "Company", placeholder: "Acquia" },
  { key: "Duration", label: "Dates", placeholder: "Jan 2025 - Current" },
  { key: "Location", label: "Location", placeholder: "Costa Rica" },
  { key: "Type", label: "Type", placeholder: "Full Time" },
];

function ExperienceTab({ data, baseline, updateSite, notify }) {
  const work = data.site.work;
  const updateWork = (fn) => updateSite((s) => ({ ...s, work: fn(s.work) }));

  const setField = (id, key, value) => updateWork((list) => list.map((w) => (keyOf(w) === id ? { ...w, [key]: value } : w)));

  const add = () => {
    updateWork((list) => [
      { id: `role-${shortId()}`, Position: "", Company: "", Location: work[0]?.Location || "", Type: "Full Time", Duration: "" },
      ...list,
    ]);
    notify("ok", "Added a new role at the top. Fill it in, then publish.");
    setTimeout(() => document.getElementById("work-0-Position")?.focus(), 50);
  };

  const remove = (w) => {
    if (!window.confirm(`Remove ${w.Position || "this role"}${w.Company ? ` at ${w.Company}` : ""}?`)) return;
    updateWork((list) => list.filter((x) => x !== w));
  };

  return (
    <section aria-labelledby="exp-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="exp-heading" className="heading text-3xl">
            Experience
          </h2>
          <p className="mt-2 text-sm text-mist">Most recent first. The top role is highlighted on the About page and shown as "Currently" on the home page.</p>
        </div>
        <button type="button" onClick={add} className="btn-primary">
          <PlusIcon width={16} height={16} /> Add role
        </button>
      </div>

      <ol className="mt-6 space-y-4">
        {work.map((w, i) => {
          const id = keyOf(w) || `row-${i}`;
          return (
            <li key={id} className={`${i === 0 ? "glass" : "glass-soft"} rounded-3xl p-4 md:p-5`}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm text-mist">
                  {i === 0 ? "Current role" : `Role ${i + 1}`} <StateChip state={itemState(baseline.site.work, w)} />
                </p>
                <div className="flex items-center">
                  <IconBtn label="Move up" onClick={() => updateWork((l) => moveItem(l, i, -1))} disabled={i === 0}>
                    <UpIcon />
                  </IconBtn>
                  <IconBtn label="Move down" onClick={() => updateWork((l) => moveItem(l, i, 1))} disabled={i === work.length - 1}>
                    <DownIcon />
                  </IconBtn>
                  <IconBtn label={`Remove ${w.Position || "role"}`} onClick={() => remove(w)} danger>
                    <TrashIcon />
                  </IconBtn>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {FIELDS.map((f) => (
                  <div key={f.key} className={f.span ? "sm:col-span-2 lg:col-span-4" : ""}>
                    <label className="label" htmlFor={`work-${i}-${f.key}`}>
                      {f.label}
                    </label>
                    <input
                      id={`work-${i}-${f.key}`}
                      className="field"
                      placeholder={f.placeholder}
                      value={w[f.key] || ""}
                      onChange={(e) => setField(keyOf(w), f.key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default ExperienceTab;
