import "server-only";
import sharp from "sharp";
import type { PlaygroundSupabaseClient } from "@/lib/supabase/server";
import { imageBucket, maxUploadBytes, type ImageKind } from "./image-path";

type PreparedImage =
  { data: Buffer; error?: never } | { error: string; data?: never };

export function optionalImage(form: FormData, kind: ImageKind) {
  const file = form.get("image");
  return file instanceof File && file.size ? prepareImage(file, kind) : null;
}

export async function prepareImage(
  file: File,
  kind: ImageKind,
): Promise<PreparedImage> {
  if (file.size > maxUploadBytes)
    return { error: "Choose an image smaller than 3 MB." };
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 36_000_000,
      failOn: "warning",
    });
    const { format, pages } = await image.metadata();
    if (
      !format ||
      !["jpeg", "png", "webp"].includes(format) ||
      (pages ?? 1) > 1
    )
      return { error: "Choose a still JPEG, PNG, or WebP image." };
    const size = kind === "avatars" ? 320 : 1200;
    // Re-encoding strips location metadata. Every stored file has the same safe output format.
    const data = await image
      .rotate()
      .resize(size, size, {
        fit: kind === "avatars" ? "cover" : "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 78 })
      .toBuffer();
    if (data.length > 1024 * 1024)
      return { error: "Choose a smaller image and try again." };
    return { data };
  } catch {
    return {
      error:
        "We couldn’t read that image. Choose a JPEG, PNG, or WebP under 3 MB.",
    };
  }
}

export function storeImage(
  supabase: PlaygroundSupabaseClient,
  kind: ImageKind,
  id: string,
  data: Buffer,
) {
  return supabase.storage.from(imageBucket).upload(`${kind}/${id}.webp`, data, {
    upsert: true,
    contentType: "image/webp",
    cacheControl: "0",
  });
}
