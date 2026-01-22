import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <section className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
      <h1 className="text-4xl font-semibold tracking-tight">
        Say <span className="underline decoration-neutral-300">hey</span>, in real life.
      </h1>
      <p className="mt-3 max-w-2xl text-neutral-600">
        Hey is presence-based dating: you choose when you’re visible, and you only see people who match your age range
        and core lifestyle. No swiping. No pressure.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/preferences" className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800">
          Set my preferences
        </Link>
        <Link to="/venue" className="rounded-2xl bg-neutral-100 px-5 py-3 text-sm font-medium hover:bg-neutral-200">
          See venues
        </Link>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { t: "Privacy-first", d: "Venue-level only. Presence auto-expires." },
          { t: "Values-first", d: "Compatibility is explainable, not magic." },
          { t: "Moment-based", d: "Meet when timing is real—now." },
        ].map((c) => (
          <div key={c.t} className="rounded-2xl border border-neutral-200 p-4">
            <div className="font-medium">{c.t}</div>
            <div className="mt-1 text-sm text-neutral-600">{c.d}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
