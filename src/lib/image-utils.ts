import type { GalleryEntry, GalleryImageItem } from "./types";

/**
 * Normalizes an image URL, converting Google Drive shareable links into direct CDN URLs.
 * Handles:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID
 */
export function normalizeImageUrl(url: string | undefined | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  // Check for Google Drive file link
  const driveFileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }

  const driveIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveIdMatch && driveIdMatch[1] && trimmed.includes("drive.google.com")) {
    return `https://lh3.googleusercontent.com/d/${driveIdMatch[1]}`;
  }

  // Reject dangerous URI schemes while allowing https, http, relative paths, and data:image/*
  if (
    !/^(https?:\/\/|\/[^/]|data:image\/)/i.test(trimmed) &&
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  ) {
    return "";
  }

  return trimmed;
}

/**
 * Normalizes a gallery item into a consistent GalleryImageItem object.
 */
export function toGalleryItem(entry: GalleryEntry | undefined | null): GalleryImageItem {
  if (!entry) return { url: "" };
  if (typeof entry === "string") {
    return {
      url: normalizeImageUrl(entry),
    };
  }
  return {
    url: normalizeImageUrl(entry.url),
    title: entry.title?.trim() || undefined,
    description: entry.description?.trim() || undefined,
  };
}

/**
 * Normalizes an array of gallery entries into an array of GalleryImageItem objects.
 */
export function normalizeGalleryItems(
  entries: GalleryEntry[] | undefined | null,
): GalleryImageItem[] {
  if (!entries || !Array.isArray(entries)) return [];
  return entries.map(toGalleryItem).filter((item) => Boolean(item.url));
}

/**
 * Validates external or relative URLs to prevent unsafe schemes such as javascript:.
 */
export function sanitizeExternalUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}
