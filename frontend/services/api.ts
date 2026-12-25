import type {
  SavedCapsuleSummary,
  TimeCapsuleRequest,
  TimeCapsuleResponse,
} from "@/types/capsule";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function generateTimeCapsule(
  payload: TimeCapsuleRequest
): Promise<TimeCapsuleResponse> {
  const res = await fetch(`${API_BASE_URL}/api/capsules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<TimeCapsuleResponse>(res);
}

export async function fetchCapsuleBySlug(
  slug: string
): Promise<TimeCapsuleResponse> {
  const res = await fetch(`${API_BASE_URL}/api/capsules/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  return handleResponse<TimeCapsuleResponse>(res);
}

export async function fetchRecentCapsules(
  limit = 6
): Promise<SavedCapsuleSummary[]> {
  const res = await fetch(`${API_BASE_URL}/api/capsules/recent?limit=${limit}`, {
    cache: "no-store",
  });
  return handleResponse<SavedCapsuleSummary[]>(res);
}
