import { ENV } from "../config/env";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${ENV.API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function apiPostJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${ENV.API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`POST ${path} failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}

export async function apiPostMultipart<T>(
  path: string,
  formData: FormData
): Promise<T> {
  const res = await fetch(`${ENV.API_BASE_URL}${path}`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`UPLOAD ${path} failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}
