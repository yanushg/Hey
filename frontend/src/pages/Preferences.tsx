import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Preferences() {
  const nav = useNavigate();
  const [minAge, setMinAge] = useState(28);
  const [maxAge, setMaxAge] = useState(40);
  const [strictness, setStrictness] = useState<"strict" | "balanced" | "open">("balanced");

  const values = ["Family-minded", "Health lifestyle", "Emotional openness", "Ambition", "Kindness"];
  const [picked, setPicked] = useState<string[]>(["Family-minded", "Health lifestyle"]);

  function toggle(v: string) {
    setPicked((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v].slice(0, 5)));
  }

  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
      <h2 className="text-2xl font-semibold tracking-tight">Your preferences</h2>
      <p className="mt-1 text-sm text-neutral-600">These control who you see when you’re “here”.</p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 p-5">
          <div className="font-medium">Age range</div>
          <div className="mt-3 grid gap-3 text-sm">
            <label className="grid gap-1">
              Min age: <span className="font-medium">{minAge}</span>
              <input type="range" min={18} max={99} value={minAge} onChange={(e) => setMinAge(Number(e.target.value))} />
            </label>
            <label className="grid gap-1">
              Max age: <span className="font-medium">{maxAge}</span>
              <input type="range" min={18} max={99} value={maxAge} onChange={(e) => setMaxAge(Number(e.target.value))} />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 p-5">
          <div className="font-medium">Strictness</div>
          <div className="mt-3 flex gap-2">
            {(["strict", "balanced", "open"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStrictness(s)}
                className={[
                  "rounded-full px-4 py-2 text-sm",
                  strictness === s ? "bg-neutral-900 text-white" : "bg-neutral-100 hover:bg-neutral-200",
                ].join(" ")}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-neutral-600">Strict shows fewer, higher-fit matches.</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-neutral-200 p-5">
        <div className="font-medium">Core values (pick up to 5)</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {values.map((v) => {
            const on = picked.includes(v);
            return (
              <button
                key={v}
                onClick={() => toggle(v)}
                className={[
                  "rounded-full px-4 py-2 text-sm",
                  on ? "bg-neutral-900 text-white" : "bg-neutral-100 hover:bg-neutral-200",
                ].join(" ")}
              >
                {v}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={() => nav("/venue")}
          className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Continue to venue
        </button>
      </div>
    </div>
  );
}
