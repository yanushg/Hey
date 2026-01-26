import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type CatalogValueApi = {
  key?: string;
  slug?: string;
  label: string;
};

// --- FE V1 fallback questions (until BE/DB exists) ---
type PrefOption = { id: string; label: string };
type PrefQuestion = { key: string; group: string; question: string; options: PrefOption[] };

const V1_FALLBACK_QUESTIONS: PrefQuestion[] = [
  { key: "start_feeling", group: "energy_pace", question: "When something good starts, you usually feel…", options: [
    { id: "calm", label: "Calm and grounded" },
    { id: "excited_steady", label: "Excited but steady" },
    { id: "fast", label: "Very excited, fast" },
    { id: "cautious", label: "Cautious until proven" },
  ]},
  { key: "early_comfort", group: "energy_pace", question: "In the beginning, you’re more comfortable with…", options: [
    { id: "consistency", label: "Consistency" },
    { id: "spontaneity", label: "Spontaneity" },
    { id: "mix", label: "A mix of both" },
    { id: "adapt", label: "I adapt to the person" },
  ]},
  { key: "drains_you", group: "energy_pace", question: "What drains you faster in dating?", options: [
    { id: "talk_no_action", label: "Too much talking, no action" },
    { id: "expectations_early", label: "Too many expectations early" },
    { id: "distance", label: "Emotional distance" },
    { id: "uncertainty", label: "Uncertainty" },
  ]},
  { key: "pace_preference", group: "energy_pace", question: "Your ideal pace feels like…", options: [
    { id: "slow_intentional", label: "Slow and intentional" },
    { id: "natural", label: "Natural, no labels rush" },
    { id: "fast_if_clicks", label: "Fast if it clicks" },
    { id: "no_plan", label: "I don’t plan pace" },
  ]},

  { key: "bother_instinct", group: "emotional_style", question: "When something bothers you, your instinct is to…", options: [
    { id: "say_quickly", label: "Say it fairly quickly" },
    { id: "think_then_talk", label: "Think first, then talk" },
    { id: "let_pass", label: "Let it pass if it’s small" },
    { id: "depends", label: "Depends on the situation" },
  ]},
  { key: "closest_when", group: "emotional_style", question: "You feel closest to someone when there is…", options: [
    { id: "openness", label: "Emotional openness" },
    { id: "experiences", label: "Shared experiences" },
    { id: "physical", label: "Physical closeness" },
    { id: "humor", label: "Humor and lightness" },
  ]},
  { key: "conversation_appreciate", group: "emotional_style", question: "In conversations, you appreciate people who are…", options: [
    { id: "direct", label: "Direct" },
    { id: "gentle", label: "Gentle" },
    { id: "curious", label: "Curious" },
    { id: "playful", label: "Playful" },
  ]},
  { key: "pull_back_trigger", group: "emotional_style", question: "What makes you pull back?", options: [
    { id: "pressure", label: "Pressure" },
    { id: "mixed_signals", label: "Mixed signals" },
    { id: "intensity", label: "Emotional intensity" },
    { id: "taken_for_granted", label: "Feeling taken for granted" },
  ]},

  { key: "free_time", group: "lifestyle_rhythm", question: "Your free time usually leans toward…", options: [
    { id: "quiet", label: "Quiet & recharge" },
    { id: "social", label: "Social & active" },
    { id: "structured", label: "Structured & productive" },
    { id: "spontaneous", label: "Spontaneous & unplanned" },
  ]},
  { key: "routine_relation", group: "lifestyle_rhythm", question: "Your relationship with routine is…", options: [
    { id: "need_it", label: "I need it" },
    { id: "some", label: "I like some structure" },
    { id: "resist", label: "I resist it" },
    { id: "changes", label: "It changes" },
  ]},
  { key: "relationship_feels_like_you", group: "lifestyle_rhythm", question: "What feels most “you” in a relationship?", options: [
    { id: "stability", label: "Stability" },
    { id: "growth", label: "Growth" },
    { id: "fun", label: "Fun" },
    { id: "support", label: "Support" },
  ]},
  { key: "shared_lifestyle_importance", group: "lifestyle_rhythm", question: "How important is shared lifestyle?", options: [
    { id: "very", label: "Very" },
    { id: "somewhat", label: "Somewhat" },
    { id: "not_important", label: "Not that important" },
    { id: "dont_know", label: "I don’t know yet" },
  ]},

  { key: "missing_is_hard", group: "values_depth", question: "If one of these was missing, it would be hard for you:", options: [
    { id: "kindness", label: "Kindness" },
    { id: "reliability", label: "Reliability" },
    { id: "ambition", label: "Ambition" },
    { id: "emotional_availability", label: "Emotional availability" },
    { id: "family_orientation", label: "Family orientation" },
  ]},
  { key: "long_run_feels", group: "values_depth", question: "In the long run, you’re drawn to relationships that feel…", options: [
    { id: "safe", label: "Safe" },
    { id: "alive", label: "Alive" },
    { id: "deep", label: "Deep" },
    { id: "balanced", label: "Balanced" },
  ]},
  { key: "what_you_want_more_of", group: "values_depth", question: "What do you want more of in a relationship?", options: [
    { id: "calm", label: "Calm" },
    { id: "adventure", label: "Adventure" },
    { id: "support", label: "Support" },
    { id: "growth", label: "Growth" },
    { id: "fun", label: "Fun" },
  ]},
];

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export default function Preferences() {
  const nav = useNavigate();

  // ---------- Local UI state ----------
  const [minAge, setMinAge] = useState(28);
  const [maxAge, setMaxAge] = useState(40);
  const [strictness, setStrictness] = useState<"strict" | "balanced" | "open">("balanced");

  // ---------- Backend catalogs (values) ----------
  const [valuesCatalog, setValuesCatalog] = useState<CatalogValue[]>([]);

  // ---------- Questions source ----------
  // We'll try to fetch, but if it fails / empty, we'll use V1 fallback.
  const [preferenceQuestions, setPreferenceQuestions] = useState<PrefQuestion[]>([]);

  // ---------- Picks ----------
  const [pickedValueKeys, setPickedValueKeys] = useState<string[]>([]);

  // Wizard: one question per page
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});

  // Loading/errors — keep your original behavior, but don’t block UI if prefs fail
  const [loadingValues, setLoadingValues] = useState(true);
  const [valuesError, setValuesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

async function loadValues() {
  setLoadingValues(true);
  setValuesError(null);

  try {
    const res = await fetch(`${API_BASE}/catalog/values`);
    if (!res.ok) throw new Error(`GET /catalog/values failed (${res.status})`);

    const valuesRaw = (await res.json()) as CatalogValueApi[];

    const normalized = valuesRaw
      .map((v) => ({
        key: v.key ?? v.slug ?? "",   // ✅ normalize
        label: v.label,
      }))
      .filter((v) => v.key.length > 0);

    if (cancelled) return;
    setValuesCatalog(normalized);
  } catch (e: any) {
    if (cancelled) return;
    setValuesError(e?.message ?? "Failed to load values");
  } finally {
    if (cancelled) return;
    setLoadingValues(false);
  }
}


    async function loadPrefsOptional() {
      // OPTIONAL: try fetching /catalog/preferences. If it fails, we still have fallback.
      try {
        const res = await fetch(`${API_BASE}/catalog/preferences`);
        if (!res.ok) return;
        const prefsJson = (await res.json()) as any[];

        // Try to map to our FE shape. If schema differs, fallback stays.
        const mapped: PrefQuestion[] = prefsJson
          .map((q: any) => ({
            key: q.key ?? q.question_key,
            group: q.group ?? "other",
            question: q.question ?? q.prompt ?? q.text,
            options: (q.options ?? q.preference_options ?? []).map((o: any) => ({
              id: String(o.id ?? o.value ?? o.key),
              label: o.label ?? o.text ?? String(o.id ?? o.value ?? o.key),
            })),
          }))
          .filter((q: PrefQuestion) => q.key && q.question && q.options?.length);

        if (!cancelled && mapped.length > 0) {
          setPreferenceQuestions(mapped);
        }
      } catch {
        // ignore
      }
    }

    loadValues();
    loadPrefsOptional();

    return () => {
      cancelled = true;
    };
  }, []);

  const valueChips = useMemo(() => valuesCatalog.map((v) => ({ key: v.key, label: v.label })), [valuesCatalog]);

  function toggleValue(key: string) {
    setPickedValueKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key].slice(0, 5)));
  }

  // Use backend questions if we have them; otherwise fallback
  const questions = preferenceQuestions.length > 0 ? preferenceQuestions : V1_FALLBACK_QUESTIONS;

  // ensure qIndex always valid if questions length changes
  const safeIndex = Math.min(qIndex, Math.max(0, questions.length - 1));
  const currentQ = questions[safeIndex];
  const total = questions.length;

  const currentAnswer = answers[currentQ.key] ?? null;
  const canNext = currentAnswer !== null;
  const isLast = safeIndex === total - 1;

  function selectOption(questionKey: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [questionKey]: optionId }));
  }

  function onBackQuestion() {
    setQIndex((i) => Math.max(i - 1, 0));
  }

  function onNextQuestion() {
    if (!canNext) return;
    setQIndex((i) => Math.min(i + 1, total - 1));
  }

  function onContinue() {
    // Later: POST this to backend
    const payload = {
      min_age: minAge,
      max_age: maxAge,
      strictness,
      top_value_keys: pickedValueKeys,
      answers: questions.map((q) => ({
        question_key: q.key,
        option_id: answers[q.key] ?? null,
      })),
    };
    console.log("preferences payload", payload);

    nav("/venue");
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
                type="button"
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

        {loadingValues && (
          <p className="mt-2 text-sm text-neutral-600">Loading values…</p>
        )}

        {valuesError && (
          <p className="mt-2 text-sm text-red-600">
            {valuesError} (you can still continue with the questions)
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {valueChips.map((v) => {
            const selected = pickedValueKeys.includes(v.key);
            return (
              <button
                key={v.key}
                onClick={() => toggleValue(v.key)}
                className={[
                  "rounded-full px-4 py-2 text-sm",
                  selected ? "bg-neutral-900 text-white" : "bg-neutral-100 hover:bg-neutral-200",
                ].join(" ")}
                type="button"
              >
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* NEW: one-question-per-page wizard, using the same design language */}
      <div className="mt-6 rounded-2xl border border-neutral-200 p-5">
        <div className="flex items-center justify-between">
          <div className="font-medium">A few quick questions</div>
          <div className="text-sm text-neutral-600">
            {safeIndex + 1} / {total}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-neutral-200 p-4">
          <div className="text-sm text-neutral-500">{currentQ.group.replaceAll("_", " ")}</div>
          <div className="mt-1 text-lg font-medium">{currentQ.question}</div>

          <div className="mt-4 flex flex-wrap gap-2">
            {currentQ.options.map((opt) => {
              const selected = currentAnswer === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectOption(currentQ.key, opt.id)}
                  className={[
                    "rounded-full px-4 py-2 text-sm",
                    selected ? "bg-neutral-900 text-white" : "bg-neutral-100 hover:bg-neutral-200",
                  ].join(" ")}
                  type="button"
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {!canNext && <p className="mt-3 text-sm text-neutral-600">Pick one to continue.</p>}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={onBackQuestion}
            disabled={safeIndex === 0}
            className="rounded-2xl bg-neutral-100 px-5 py-3 text-sm font-medium hover:bg-neutral-200 disabled:opacity-40"
            type="button"
          >
            Back
          </button>

          {!isLast ? (
            <button
              onClick={onNextQuestion}
              disabled={!canNext}
              className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-40"
              type="button"
            >
              Next
            </button>
          ) : (
            <button
              onClick={onContinue}
              className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800"
              type="button"
            >
              Continue to venue
            </button>
          )}
        </div>
      </div>

      {/* If you want to keep your original Continue button too, remove this section.
          Right now we let the wizard end with Continue. */}
      {/* <div className="mt-6 flex justify-end">
        <button
          onClick={onContinue}
          className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800"
          type="button"
        >
          Continue to venue
        </button>
      </div> */}
    </div>
  );
}
