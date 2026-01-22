import { useNavigate } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200">
      <h2 className="text-2xl font-semibold tracking-tight">Login</h2>
      <p className="mt-1 text-sm text-neutral-600">Web MVP uses mock auth for now.</p>

      <div className="mt-6 grid gap-3">
        <input className="rounded-xl border border-neutral-200 px-3 py-2" placeholder="Email" />
        <input className="rounded-xl border border-neutral-200 px-3 py-2" placeholder="Password" type="password" />

        <button
          onClick={() => nav("/preferences")}
          className="mt-2 rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
