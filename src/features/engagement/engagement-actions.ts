"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AuthState } from "@/features/auth/auth-state";
import { requireMember } from "@/features/auth/member";
import { mutationStatus } from "@/lib/supabase/mutation-status";
import type { Reaction } from "./engagement-data";

function refreshEngagement(id: string) {
  for (const path of [
    `/problems/${id}`,
    "/",
    "/explore",
    "/saved",
    "/activity",
    "/my-posts",
  ])
    revalidatePath(path);
  revalidatePath("/people/[username]", "page");
}

export async function setReaction(
  id: string,
  reaction: Reaction,
  enabled: boolean,
): Promise<AuthState> {
  const input = z
    .object({
      id: z.uuid(),
      reaction: z.enum(["like", "save"]),
      enabled: z.boolean(),
    })
    .safeParse({ id, reaction, enabled });
  if (!input.success)
    return { status: "error", message: "This action is unavailable." };
  const { supabase } = await requireMember(`/problems/${id}`);
  const { error } = await supabase.rpc("set_problem_reaction", {
    target_problem: id,
    reaction,
    enabled,
  });
  if (!error) refreshEngagement(id);
  return mutationStatus(
    error,
    "Updated.",
    "Couldn’t update this problem. Try again.",
  );
}

export async function addComment(
  id: string,
  submissionId: string,
  _previous: AuthState,
  form: FormData,
): Promise<AuthState> {
  const input = z
    .object({
      id: z.uuid(),
      submissionId: z.uuid(),
      body: z.string().trim().min(1).max(1000),
    })
    .safeParse({ id, submissionId, body: form.get("body") });
  if (!input.success)
    return {
      status: "error",
      message: "Write a comment of up to 1,000 characters.",
    };
  const { supabase } = await requireMember(`/problems/${id}#comments`);
  const { error } = await supabase.rpc("add_problem_comment", {
    target_problem: id,
    submission_id: submissionId,
    comment_body: input.data.body,
  });
  if (!error) refreshEngagement(id);
  return mutationStatus(
    error,
    "Comment posted.",
    "Couldn’t post your comment. Try again.",
  );
}

export async function deleteComment(
  id: string,
  commentId: string,
): Promise<AuthState> {
  if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(commentId).success)
    return { status: "error", message: "This comment is unavailable." };
  const { supabase } = await requireMember(`/problems/${id}#comments`);
  const { error } = await supabase.rpc("delete_own_comment", {
    target_comment: commentId,
  });
  if (!error) refreshEngagement(id);
  return mutationStatus(
    error,
    "Comment deleted.",
    "Couldn’t delete this comment. Try again.",
  );
}
