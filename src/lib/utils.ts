import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { API_BASE, api } from "./api";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Ensure an attachment URL is absolute and uses https.
// Prefers a provided cloud URL (fileurl) and falls back to filePath combined with API_BASE.
export function resolveAttachmentUrl(
  fileUrl?: string | null,
  filePath?: string | null
): string | null {
  // First check if we have a Cloudinary URL (usually starts with https://res.cloudinary.com)
  const cloudUrl = fileUrl && String(fileUrl).trim();
  if (
    cloudUrl &&
    (cloudUrl.startsWith("https://") || cloudUrl.startsWith("http://"))
  ) {
    // If it's already a full URL (likely Cloudinary), use it directly
    // Upgrade http to https if needed
    return cloudUrl.startsWith("http://")
      ? cloudUrl.replace(/^http:\/\//, "https://")
      : cloudUrl;
  }

  // Fall back to filePath only if no cloud URL is available
  const localPath = filePath && String(filePath).trim();
  if (!localPath) return null;

  let url = localPath;
  // If it's a protocol-relative URL
  if (url.startsWith("//")) {
    url = `https:${url}`;
  }
  // If it's a relative path, prefix with API base origin
  if (url.startsWith("/")) {
    try {
      const base = new URL(API_BASE);
      url = `${base.origin}${url}`;
    } catch {
      // If API_BASE is malformed, best-effort return as-is
      url = url;
    }
  }
  // If it's plain http, upgrade to https
  if (url.startsWith("http://")) {
    url = url.replace(/^http:\/\//, "https://");
  }
  return url;
}

export async function downloadBlobUrl(url: string, filename?: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download: ${res.status}`);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename || url.split("/").pop() || "download";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objectUrl);
}

// Try multiple endpoints to fetch the current user's profile.
// This helps when backends expose different routes (e.g., /profile, /me, /users/me).
async function fetchProfileWithFallback(token: string, candidates: string[]) {
  let lastErr: unknown = undefined;
  for (const path of candidates) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const data = await api<any>(path, { method: "GET" }, token);
      return data;
    } catch (err: any) {
      lastErr = err;
      const msg = String(err?.message || "");
      // Only fall back on 404; propagate other errors (401, 500, etc.)
      if (!msg.includes("HTTP 404")) {
        throw err;
      }
      // else continue to next candidate
    }
  }
  // If we exhausted all candidates, throw the last error
  throw lastErr ?? new Error("Profile endpoint not found");
}

// Public helpers used by pages to obtain profiles with graceful fallbacks
export async function getStudentProfile(token: string) {
  // Student profile primary route is /profile per backend note.
  const candidates = [
    "/profile",
    "/student/profile",
    "/student/me",
    "/students/me",
    "/me",
    "/auth/me",
    "/users/me",
  ];
  return fetchProfileWithFallback(token, candidates);
}

// Admin profile helper removed: backend does not expose an admin profile endpoint.
