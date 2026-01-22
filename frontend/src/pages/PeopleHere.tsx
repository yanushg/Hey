import { Link, useParams } from "react-router-dom";
import { peopleHereByVenue, venues } from "../mock/data";

export default function PeopleHere() {
  const { venueId } = useParams();
  const venue = venues.find((v) => v.id === venueId);
  const people = (venueId && peopleHereByVenue[venueId]) || [];

  return (
    <div className="grid gap-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{venue?.name ?? "Venue"}</h2>
            <p className="mt-1 text-sm text-neutral-600">Showing compatible people here right now (mock).</p>
          </div>
          <button className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800">
            I’m here
          </button>
        </div>

        <div className="mt-6 grid gap-3">
          {people.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 p-6 text-neutral-600">
              No compatible people right now. Try another venue.
            </div>
          ) : (
            people.map((p) => (
              <div key={p.id} className="rounded-2xl border border-neutral-200 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-lg font-semibold">
                      {p.name} <span className="text-neutral-400">•</span> {p.age}
                    </div>
                    <div className="text-sm text-neutral-600">{p.city}</div>
                  </div>
                  <div className="rounded-full bg-neutral-100 px-3 py-1 text-sm">{p.score}% fit</div>
                </div>

                <p className="mt-3 text-sm text-neutral-700">{p.headline}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="rounded-full bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-800">
                    Wave 👋
                  </button>
                  <Link to={`/match/${p.id}`} className="rounded-full bg-neutral-100 px-4 py-2 text-sm hover:bg-neutral-200">
                    Why this match
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="text-sm text-neutral-600">
        <Link to="/venue" className="underline">← Back to venues</Link>
      </div>
    </div>
  );
}
