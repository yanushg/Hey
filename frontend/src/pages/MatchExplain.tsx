import { useParams, Link } from "react-router-dom";
import { peopleHereByVenue } from "../mock/data";

export default function MatchExplain() {
  const { userId } = useParams();
  const all = Object.values(peopleHereByVenue).flat();
  const p = all.find((x) => x.id === userId);

  if (!p) {
    return (
      <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
        <div className="text-neutral-600">Match not found.</div>
        <Link className="underline" to="/venue">Back</Link>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
      <h2 className="text-2xl font-semibold tracking-tight">Why {p.name} is a match</h2>
      <p className="mt-1 text-sm text-neutral-600">Explainable compatibility (mock).</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 p-5">
          <div className="font-medium">Aligned</div>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-neutral-700">
            {p.reasons.ok.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-neutral-200 p-5">
          <div className="font-medium">Potential friction</div>
          {p.reasons.warn.length === 0 ? (
            <div className="mt-3 text-sm text-neutral-700">Nothing notable.</div>
          ) : (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-neutral-700">
              {p.reasons.warn.map((x) => <li key={x}>{x}</li>)}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800">
          Wave 👋
        </button>
        <Link to="/venue" className="rounded-2xl bg-neutral-100 px-5 py-3 text-sm font-medium hover:bg-neutral-200">
          Back
        </Link>
      </div>
    </div>
  );
}
