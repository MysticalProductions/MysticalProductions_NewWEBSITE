export interface CropViewState {
  zoom: number;
  offset: { x: number; y: number };
  fitMode: "cover" | "contain";
}

interface StoredCropSource {
  originalSrc: string;
  viewState?: CropViewState;
}

const urlToSource = new Map<string, StoredCropSource>();
const fileToSource = new WeakMap<File, StoredCropSource>();
const ownedBlobUrls = new Set<string>();

export function resolveCropSource(url: string | null): {
  src: string | null;
  initialView?: CropViewState;
} {
  if (!url) return { src: null };
  const stored = urlToSource.get(url);
  if (stored) {
    return { src: stored.originalSrc, initialView: stored.viewState };
  }
  return { src: url };
}

export async function ensurePersistentSourceUrl(url: string): Promise<string> {
  if (!url.startsWith("blob:") || ownedBlobUrls.has(url)) {
    return url;
  }
  try {
    const blob = await fetch(url).then((r) => r.blob());
    const clonedUrl = URL.createObjectURL(blob);
    ownedBlobUrls.add(clonedUrl);
    return clonedUrl;
  } catch {
    return url;
  }
}

export function tagCroppedFile(file: File, source: StoredCropSource): void {
  fileToSource.set(file, source);
}

export function linkCroppedUpload(file: File, publicUrl: string): void {
  const source = fileToSource.get(file);
  if (source) {
    urlToSource.set(publicUrl, source);
  }
}
