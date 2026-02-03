const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export function setToken(token: string) {
  localStorage.setItem("access_token", token);
}

async function parseFastApiError(res: Response): Promise<string> {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const data = await res.json().catch(() => null);

    if (data?.detail && typeof data.detail === "string") return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return String(data.detail[0].msg);

    return `Request failed (${res.status})`;
  }
  const text = await res.text().catch(() => "");
  return text ? text.slice(0, 200) : `Request failed (${res.status})`;
}

export async function signup(email: string, password: string, phone_number?: string) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, phone_number }),
  });

  if (!res.ok) throw new Error(await parseFastApiError(res));
  return res.json() as Promise<{ access_token: string; token_type: string }>;
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) throw new Error(await parseFastApiError(res));
  return res.json() as Promise<{ access_token: string; token_type: string }>;
}
