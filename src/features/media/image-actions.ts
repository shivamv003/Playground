"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AuthState } from "@/features/auth/auth-state";
import { requireMember } from "@/features/auth/member";
import { imageBucket, type ImageKind } from "./image-path";
import { prepareImage, storeImage } from "./image-storage";

export async function changeImage(
  kind: ImageKind,
  id: string,
  operation: "upload" | "remove",
  _previous: AuthState,
  form: FormData,
): Promise<AuthState> {
  if (
    !z.uuid().safeParse(id).success ||
    !["avatars", "covers"].includes(kind) ||
    !["upload", "remove"].includes(operation)
  )
    return { status: "error", message: "This image is unavailable." };
  const editor = kind === "avatars" ? "/profile/edit" : `/problems/${id}/edit`;
  const { supabase, userId } = await requireMember(editor);
  const owner =
    kind === "avatars"
      ? userId === id
      : (
          await supabase
            .from("problems")
            .select("id")
            .eq("id", id)
            .eq("author_id", userId)
            .neq("status", "removed")
            .maybeSingle()
        ).data;
  if (!owner)
    return {
      status: "error",
      message: "You can only manage images on your own profile or post.",
    };
  if (operation === "upload") {
    const file = form.get("image");
    if (!(file instanceof File) || !file.size)
      return { status: "error", message: "Choose an image to upload." };
    const result = await prepareImage(file, kind);
    if (!result.data) return { status: "error", message: result.error };
    const { error } = await storeImage(supabase, kind, id, result.data);
    if (error)
      return {
        status: "error",
        message: "The image couldn’t be saved. Try again.",
      };
  } else {
    const { error } = await supabase.storage
      .from(imageBucket)
      .remove([`${kind}/${id}.webp`]);
    if (error)
      return {
        status: "error",
        message: "The image couldn’t be removed. Try again.",
      };
  }
  for (const path of [
    editor,
    "/profile",
    "/people",
    "/",
    "/explore",
    "/my-posts",
    "/saved",
  ])
    revalidatePath(path);
  revalidatePath("/problems/[slug]", "page");
  revalidatePath("/people/[username]", "page");
  return {
    status: "success",
    message: operation === "upload" ? "Image updated." : "Image removed.",
  };
}
