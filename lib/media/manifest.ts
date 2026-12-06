import fs from "node:fs";
import path from "node:path";
import rawManifestData from "@/creative-assets/manifest.json" with { type: "json" };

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

function checkFileExists(relativePath: string, rootDir: string): boolean {
  try {
    const resolved = path.join(/*turbopackIgnore: true*/ rootDir, relativePath);
    return fs.existsSync(resolved) && fs.statSync(resolved).isFile();
  } catch {
    return false;
  }
}

function hasLocalMediaDirectory(
  kind: "image" | "video",
  rootDir: string
): boolean {
  try {
    const sub = kind === "image" ? "images" : "videos";
    const dirPath = path.join(/*turbopackIgnore: true*/ rootDir, "public", sub);
    return fs.existsSync(dirPath) && fs.readdirSync(dirPath).length > 0;
  } catch {
    return false;
  }
}

function loadRawManifest(): RawManifest {
  return rawManifestData as unknown as RawManifest;
}

function pickPreferredFile(files: string[]): string | undefined {
  return (
    files.find((f) => f.endsWith("-1920.webp")) ??
    files.find((f) => f.endsWith("-1280.webp")) ??
    files.find((f) => f.endsWith("-1024.webp")) ??
    files.find((f) => f.endsWith("-640.webp")) ??
    files.find((f) => f.endsWith(".mp4")) ??
    files[0]
  );
}

function resolveBestExistingFile(
  item: RawManifestItem,
  kind: "image" | "video",
  rootDir: string,
  useLocalDiskCheck: boolean
): { existsOnDisk: boolean; publicUrl: string; existingFiles: string[] } {
  const candidates = new Set<string>();

  if (Array.isArray(item.files) && item.files.length > 0) {
    // Prefer highest resolution webp or mp4 listed first
    const ordered = [...item.files].reverse();
    for (const file of ordered) {
      candidates.add(file);
    }
  }

  if (!useLocalDiskCheck) {
    // In serverless deployments (e.g., Vercel Edge/Lambda), `public/` is served
    // via CDN and omitted from the function filesystem (`process.cwd()`).
    // Fall back to verified `"generated"` entries recorded in creative-assets/manifest.json.
    if (item.status === "generated" && candidates.size > 0) {
      const list = [...candidates];
      const preferred = pickPreferredFile(list);
      if (preferred) {
        return {
          existsOnDisk: true,
          publicUrl: toPublicUrl(preferred),
          existingFiles: list.map(toPublicUrl),
        };
      }
    }

    return {
      existsOnDisk: false,
      publicUrl: toPublicUrl(item.output),
      existingFiles: [],
    };
  }

  candidates.add(item.output);

  if (kind === "image") {
    const base = item.output.replace(/\.webp$/i, "");
    candidates.add(`${base}-1920.webp`);
    candidates.add(`${base}-1280.webp`);
    candidates.add(`${base}-1024.webp`);
    candidates.add(`${base}-640.webp`);
  }

  const existingFiles = [...candidates].filter((rel) =>
    checkFileExists(rel, rootDir)
  );
  const preferred = pickPreferredFile(existingFiles);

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
 * public/videos when locally mounted, or verified manifest entries in serverless
 * runtimes where static `public/` assets are served from CDN.
 */
export function getCreativeAssetAvailability(
  rootDir: string = process.cwd()
): CreativeAssetAvailability {
  const rawManifest = loadRawManifest();
  const images: Record<string, CreativeAssetEntry> = {};
  const videos: Record<string, CreativeAssetEntry> = {};
  const checkImageDisk = hasLocalMediaDirectory("image", rootDir);
  const checkVideoDisk = hasLocalMediaDirectory("video", rootDir);

  let imagesReady = 0;
  for (const item of rawManifest.images) {
    const resolved = resolveBestExistingFile(item, "image", rootDir, checkImageDisk);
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
    const resolved = resolveBestExistingFile(item, "video", rootDir, checkVideoDisk);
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
