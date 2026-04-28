// Base URL da API. Pode ser alterada pelo usuário na interface (salva em localStorage).
const DEFAULT_API_URL = "http://127.0.0.1:5000";

export function getApiUrl(): string {
  if (typeof window === "undefined") return DEFAULT_API_URL;
  return localStorage.getItem("api_url") || DEFAULT_API_URL;
}

export function setApiUrl(url: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("api_url", url.replace(/\/$/, ""));
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${getApiUrl()}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg =
      (data && (data.message || data.error)) || `Erro ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}
