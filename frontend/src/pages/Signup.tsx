import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import loginBg from "../assets/login-bg.png";
import { signup as apiSignup, setToken } from "../api/auth";

type Step = "account" | "values" | "photos" | "location" | "done";

type CatalogValueApi = {
  // BE might return slug or key — we support both
  slug?: string;
  key?: string;
  label: string;
};

type CatalogValue = {
  key: string; // FE-normalized stable key (slug)
  label: string;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

const FALLBACK_VALUES: CatalogValue[] = [
  { key: "kindness", label: "Kindness" },
  { key: "family_minded", label: "Family-minded" },
  { key: "healthy_lifestyle", label: "Healthy lifestyle" },
  { key: "emotional_openness", label: "Emotional openness" },
  { key: "ambition_growth", label: "Ambition & growth" },
];

function normalizeValues(api: CatalogValueApi[]): CatalogValue[] {
  return (api ?? [])
    .map((v) => ({ key: String(v.slug ?? v.key ?? "").trim(), label: v.label }))
    .filter((v) => v.key.length > 0 && typeof v.label === "string" && v.label.length > 0);
}

export default function SignupWizard() {
  const nav = useNavigate();

  const [step, setStep] = useState<Step>("account");

  // Step 1: Account (FE collects full name, BE gets email+password for now)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Step 2: Values
  const [valuesCatalog, setValuesCatalog] = useState<CatalogValue[]>([]);
  const [pickedValueKeys, setPickedValueKeys] = useState<string[]>([]);

  // Step 3: Photos (local preview)
  const [photos, setPhotos] = useState<string[]>([]); // object URLs

  // Step 4: Location (local)
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // UI
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Load values from BE
  useEffect(() => {
    let cancelled = false;

    async function loadValues() {
      try {
        const res = await fetch(`${API_BASE}/catalog/values`);
        if (!res.ok) return;

        const json = (await res.json()) as CatalogValueApi[];
        const normalized = normalizeValues(json);

        if (!cancelled && normalized.length) {
          setValuesCatalog(normalized);
        }
      } catch {
        // ignore; fallback values will be used
      }
    }

    loadValues();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayValues = useMemo(() => {
    return valuesCatalog.length ? valuesCatalog : FALLBACK_VALUES;
  }, [valuesCatalog]);

  const progress = useMemo(() => {
    const order: Step[] = ["account", "values", "photos", "location", "done"];
    return { order, idx: order.indexOf(step) };
  }, [step]);

  function saveLocalOnboarding() {
    localStorage.setItem("onboarding.full_name", fullName.trim());
    localStorage.setItem("onboarding.values", JSON.stringify(pickedValueKeys));
    localStorage.setItem("onboarding.photos", JSON.stringify(photos));
    localStorage.setItem("onboarding.location_enabled", locationEnabled ? "true" : "false");
  }

  function toggleValue(key: string) {
    // key is always a real string now
    setPickedValueKeys((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      return [...prev, key].slice(0, 5);
    });
  }

  function onPickPhotos(files: FileList | null) {
    if (!files) return;
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      urls.push(URL.createObjectURL(f));
    }
    setPhotos((prev) => [...prev, ...urls].slice(0, 6));
  }

  async function enableLocation() {
    setLocationError(null);
    try {
      if (!navigator.geolocation) {
        setLocationError("Location is not supported on this device.");
        return;
      }

      await new Promise<void>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            localStorage.setItem(
              "onboarding.location",
              JSON.stringify({
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                ts: Date.now(),
              })
            );
            resolve();
          },
          () => reject(),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });

      setLocationEnabled(true);
      localStorage.setItem("onboarding.location_enabled", "true");
    } catch {
      setLocationEnabled(false);
      localStorage.setItem("onboarding.location_enabled", "false");
      setLocationError("Couldn’t access location. You can enable it later.");
    }
  }

  function StepDots() {
    return (
      <div className="mt-6 flex items-center justify-center gap-2">
        {progress.order.map((_, i) => (
          <div
            key={i}
            className={[
              "h-2 w-2 rounded-full",
              i <= progress.idx ? "bg-sky-700/70" : "bg-slate-200",
            ].join(" ")}
          />
        ))}
      </div>
    );
  }

  function nextFromAccount() {
    setErr(null);
    if (!fullName.trim()) return setErr("Please enter your full name.");
    if (!email.trim()) return setErr("Please enter your email.");
    if (!password || password.length < 8) return setErr("Password must be at least 8 characters.");

    saveLocalOnboarding();
    setStep("values");
  }

  function nextFromValues() {
    setErr(null);
    if (pickedValueKeys.length < 1) return setErr("Pick at least 1 value (up to 5).");

    saveLocalOnboarding();
    setStep("photos");
  }

  function nextFromPhotos() {
    setErr(null);
    if (photos.length < 1) return setErr("Upload at least 1 photo.");

    saveLocalOnboarding();
    setStep("location");
  }

  async function finishSignup() {
    setErr(null);
    setLoading(true);
    try {
      // BE stays the same: we only send email/password (name/photos/values stored locally for now)
      const res = await apiSignup(email.trim(), password, undefined);
      setToken(res.access_token);

      saveLocalOnboarding();
      localStorage.setItem("onboarding.completed", "true");

      setStep("done");
      nav("/home", { replace: true });
    } catch (e: any) {
  const msg = String(e?.message ?? "").toLowerCase();

  // ✅ Email already exists → redirect to login
  if (
    msg.includes("email already") ||
    msg.includes("already registered") ||
    msg.includes("email exists")
  ) {
    nav("/login", {
      replace: true,
      state: {
        email,
        banner: "Looks like you already have an account. Please sign in.",
      },
    });
    return;
  }

  //
  setErr(e?.message || "Couldn’t create account. Please try again.");
}
 finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundImage: `url(${loginBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="min-h-screen w-full bg-black/20 backdrop-blur-md">
        <div className="grid min-h-screen place-items-center px-6 py-12">
          <div className="relative w-full max-w-xl rounded-3xl bg-white/95 px-10 py-9 hey-soft-shadow">
            <button
              className="absolute right-6 top-6 rounded-full px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100"
              aria-label="Close"
              type="button"
              onClick={() => nav("/", { replace: true })}
            >
              ×
            </button>

            <h1 className="hey-logo text-center text-3xl font-extrabold text-sky-800/60">
              Welcome to Hey <span className="align-middle">👋</span>
            </h1>

            <p className="mt-2 text-center text-sm text-slate-500">
              {step === "account" && "Create your account to get started."}
              {step === "values" && "Pick the values that matter most (up to 5)."}
              {step === "photos" && "Add photos so people can recognize you."}
              {step === "location" && "Enable location to see real matches nearby."}
            </p>

            <StepDots />

            <div className="mt-7 grid gap-4">
              {/* STEP: account */}
              {step === "account" && (
                <>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                    placeholder="Choose password (min 8 chars)"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />

                  <button
                    className="hey-gradient mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
                    type="button"
                    onClick={nextFromAccount}
                  >
                    Continue
                  </button>

                  <button
                    className="text-center text-sm font-medium text-sky-700 hover:underline"
                    type="button"
                    onClick={() => nav("/login")}
                  >
                    Already have an account? Sign in
                  </button>
                </>
              )}

              {/* STEP: values */}
              {step === "values" && (
                <>
                  <div className="flex flex-wrap gap-2">
                    {displayValues.map((v) => {
                      const selected = pickedValueKeys.includes(v.key);
                      return (
                        <button
                          key={v.key}
                          type="button"
                          onClick={() => toggleValue(v.key)}
                          className={[
                            "rounded-full px-4 py-2 text-sm",
                            selected
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-700",
                          ].join(" ")}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      className="text-sm font-medium text-sky-700 hover:underline"
                      onClick={() => setStep("account")}
                    >
                      Back
                    </button>

                    <button
                      className="hey-gradient rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
                      type="button"
                      onClick={nextFromValues}
                    >
                      Next
                    </button>
                  </div>
                </>
              )}

              {/* STEP: photos */}
              {step === "photos" && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    {photos.map((src, i) => (
                      <div key={i} className="relative overflow-hidden rounded-2xl border border-slate-200">
                        <img src={src} className="h-28 w-full object-cover" alt={`photo-${i + 1}`} />
                        <button
                          type="button"
                          className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-xs text-slate-700 hover:bg-white"
                          onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                        >
                          ✕
                        </button>
                      </div>
                    ))}

                    {photos.length < 6 && (
                      <label className="grid h-28 cursor-pointer place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-sm text-slate-500 hover:bg-slate-50">
                        + Add
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => onPickPhotos(e.target.files)}
                        />
                      </label>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      className="text-sm font-medium text-sky-700 hover:underline"
                      onClick={() => setStep("values")}
                    >
                      Back
                    </button>

                    <button
                      className="hey-gradient rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
                      type="button"
                      onClick={nextFromPhotos}
                    >
                      Next
                    </button>
                  </div>
                </>
              )}

              {/* STEP: location */}
              {step === "location" && (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
                    We’ll use your location to show you who’s actually nearby — and suggest places to meet.
                  </div>

                  {locationError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {locationError}
                    </div>
                  )}

                  <button
                    className="hey-gradient mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
                    type="button"
                    onClick={enableLocation}
                  >
                    {locationEnabled ? "Location enabled ✓" : "Enable location"}
                  </button>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      className="text-sm font-medium text-sky-700 hover:underline"
                      onClick={() => setStep("photos")}
                    >
                      Back
                    </button>

                    <button
                      className={[
                        "hey-gradient rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95",
                        loading ? "opacity-70 cursor-not-allowed" : "",
                      ].join(" ")}
                      type="button"
                      onClick={finishSignup}
                      disabled={loading}
                    >
                      {loading ? "Finishing…" : "Finish"}
                    </button>
                  </div>
                </>
              )}

              {err && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {err}
                </div>
              )}

              <div className="mt-2 border-t border-slate-200 pt-4 text-center text-md text-slate-600">
                No endless texting — be visible, meet in real life.
              </div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-white/60">
            Hey • presence-based dating
          </div>
        </div>
      </div>
    </div>
  );
}
