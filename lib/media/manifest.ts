import fs from "node:fs";
import path from "node:path";

export interface CreativeAssetEntry {
  id: string;
  output: string;
  placement: string;
  aspect?: string;
  priority: number;
  status: "pending" | "generated";
  publicUrl: string;
  files: string[];
  width?: number;
  height?: number;
  blurDataURL?: string;
  existsOnDisk: boolean;
}

export interface CreativeAssetAvailability {
  heroVideoClips: string[];
  heroMobileVideo: string | null;
  heroPoster: string | null;
  heroMobilePoster: string | null;
  images: Record<string, CreativeAssetEntry>;
  videos: Record<string, CreativeAssetEntry>;
  counts: {
    imagesReady: number;
    imagesTotal: number;
    videosReady: number;
    videosTotal: number;
  };
}

interface RawManifestItem {
  id: string;
  output: string;
  placement: string;
  aspect?: string;
  priority: number;
  status: string;
  files?: string[];
  width?: number;
  height?: number;
  blurDataURL?: string;
}

interface RawManifest {
  images: RawManifestItem[];
  videos: RawManifestItem[];
}

const HERO_SCENE_IDS = [
  "video-hero-brand-studio",
  "video-influencer-summit",
  "video-event-highlight",
  "video-hero-creation",
  "video-hero-campus-opening",
] as const;

function toPublicUrl(filePath: string): string {
  return "/" + filePath.replace(/^public[\\/]/, "").replace(/\\/g, "/");
}

function checkFileExists(relativePath: string): boolean {
  try {
    const resolved = path.join(/*turbopackIgnore: true*/ process.cwd(), relativePath);
    return fs.existsSync(resolved) && fs.statSync(resolved).isFile();
  } catch {
    return false;
  }
}

function loadRawManifest(): RawManifest {
  const manifestPath = path.join(
    process.cwd(),
    "creative-assets",
    "manifest.json"
  );
  const raw = fs.readFileSync(manifestPath, "utf-8");
  return JSON.parse(raw) as RawManifest;
}

function resolveBestExistingFile(
  item: RawManifestItem,
  kind: "image" | "video"
): { existsOnDisk: boolean; publicUrl: string; existingFiles: string[] } {
  const candidates = new Set<string>();

  if (Array.isArray(item.files) && item.files.length > 0) {
    // Prefer highest resolution webp or mp4 listed first
    const ordered = [...item.files].reverse();
    for (const file of ordered) {
      candidates.add(file);
    }
  }

  candidates.add(item.output);

  if (kind === "image") {
    const base = item.output.replace(/\.webp$/i, "");
    candidates.add(`${base}-1920.webp`);
    candidates.add(`${base}-1280.webp`);
    candidates.add(`${base}-1024.webp`);
    candidates.add(`${base}-640.webp`);
  }

  const existingFiles = [...candidates].filter((rel) => checkFileExists(rel));
  const preferred =
    existingFiles.find((f) => f.endsWith("-1920.webp")) ??
    existingFiles.find((f) => f.endsWith("-1280.webp")) ??
    existingFiles.find((f) => f.endsWith("-1024.webp")) ??
    existingFiles.find((f) => f.endsWith("-640.webp")) ??
    existingFiles.find((f) => f.endsWith(".mp4")) ??
    existingFiles[0];

  if (preferred) {
    return {
      existsOnDisk: true,
      publicUrl: toPublicUrl(preferred),
      existingFiles: existingFiles.map(toPublicUrl),
    };
  }

  return {
    existsOnDisk: false,
    publicUrl: toPublicUrl(item.output),
    existingFiles: [],
  };
}

/**
 * Inspects creative-assets/manifest.json against actual files in public/images and
 * public/videos so only genuinely existing assets are served by the UI.
 */
export function getCreativeAssetAvailability(): CreativeAssetAvailability {
  const rawManifest = loadRawManifest();
  const images: Record<string, CreativeAssetEntry> = {};
  const videos: Record<string, CreativeAssetEntry> = {};

  let imagesReady = 0;
  for (const item of rawManifest.images) {
    const resolved = resolveBestExistingFile(item, "image");
    if (resolved.existsOnDisk) imagesReady += 1;
    images[item.id] = {
      id: item.id,
      output: item.output,
      placement: item.placement,
      aspect: item.aspect,
      priority: item.priority,
      status: resolved.existsOnDisk ? "generated" : "pending",
      publicUrl: resolved.publicUrl,
      files: resolved.existingFiles,
      width: item.width,
      height: item.height,
      blurDataURL: item.blurDataURL,
      existsOnDisk: resolved.existsOnDisk,
    };
  }

  let videosReady = 0;
  for (const item of rawManifest.videos) {
    const resolved = resolveBestExistingFile(item, "video");
    if (resolved.existsOnDisk) videosReady += 1;
    videos[item.id] = {
      id: item.id,
      output: item.output,
      placement: item.placement,
      priority: item.priority,
      status: resolved.existsOnDisk ? "generated" : "pending",
      publicUrl: resolved.publicUrl,
      files: resolved.existingFiles,
      width: item.width,
      height: item.height,
      existsOnDisk: resolved.existsOnDisk,
    };
  }

  const heroVideoClips = HERO_SCENE_IDS.map((id) => videos[id])
    .filter((entry): entry is CreativeAssetEntry => Boolean(entry?.existsOnDisk))
    .map((entry) => entry.publicUrl);

  const heroMobileVideo = videos["video-hero-mobile"]?.existsOnDisk
    ? videos["video-hero-mobile"].publicUrl
    : null;
  const heroPoster =
    (images["hero-creator-agency"]?.existsOnDisk
      ? images["hero-creator-agency"].publicUrl
      : null) ??
    (images["creative-team"]?.existsOnDisk
      ? images["creative-team"].publicUrl
      : null) ??
    (images["hero-campus"]?.existsOnDisk ? images["hero-campus"].publicUrl : null);
  const heroMobilePoster = images["hero-mobile"]?.existsOnDisk
    ? images["hero-mobile"].publicUrl
    : null;

  return {
    heroVideoClips,
    heroMobileVideo,
    heroPoster,
    heroMobilePoster,
    images,
    videos,
    counts: {
      imagesReady,
      imagesTotal: rawManifest.images.length,
      videosReady,
      videosTotal: rawManifest.videos.length,
    },
  };
}
