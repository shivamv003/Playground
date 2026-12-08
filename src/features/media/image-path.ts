export const imageBucket = "playground-images";
export const maxUploadBytes = 3 * 1024 * 1024;
export type ImageKind = "avatars" | "covers";

export function imageSource(kind: ImageKind, id: string, version: string) {
  return `/media/${kind}/${id}?v=${encodeURIComponent(version)}`;
}
