import { Link } from "react-router-dom";
import { venues } from "../mock/data";

export default function Venue() {
  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
      <h2 className="text-2xl font-semibold tracking-tight">Choose a venue</h2>
      <p className="mt-1 text-sm text-neutral-600">Web MVP uses manual venues for now.</p>

      <div className="mt-6 grid gap-3">
        {venues.map((v) => (
          <Link
            key={v.id}
            to={`/venue/${v.id}/people`}
            className="flex items-center justify-between rounded-2xl border border-neutral-200 p-5 hover:bg-neutral-50"
          >
            <div>
              <div className="font-medium">{v.name}</div>
              <div className="text-sm text-neutral-600">{v.area}</div>
            </div>
            <div className="text-sm text-neutral-500">Open →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
