import type { PlaygroundSupabaseClient } from "@/lib/supabase/server";

export type Reaction = "like" | "save";
export type Engagement = {
  problem_id: string;
  likes: number;
  comments: number;
  liked: boolean;
  saved: boolean;
  can_interact: boolean;
};

export function getEngagement(
  supabase: PlaygroundSupabaseClient,
  ids: string[],
) {
  return supabase
    .rpc("problem_engagement", { targets: ids })
    .overrideTypes<Engagement[], { merge: false }>();
}

type Comment = {
  id: string;
  author_id: string;
  body: string;
  created_at: string;
  author: { username: string; display_name: string };
};

export async function listComments(
  supabase: PlaygroundSupabaseClient,
  id: string,
  page: number,
) {
  const pageSize = 10;
  const offset = (page - 1) * pageSize;
  const { data, error } = await supabase
    .from("problem_comments")
    .select(
      "id,author_id,body,created_at,author:profiles!inner(username,display_name)",
    )
    .eq("problem_id", id)
    .not("body", "is", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + pageSize)
    .overrideTypes<Comment[], { merge: false }>();
  return {
    comments: data?.slice(0, pageSize) ?? [],
    hasNext: Boolean(data && data.length > pageSize),
    error,
  };
}

export function listPostUpdates(supabase: PlaygroundSupabaseClient) {
  return supabase
    .rpc("my_post_updates")
    .overrideTypes<
      {
        problem_id: string;
        title: string;
        kind: "like" | "comment";
        created_at: string;
      }[],
      { merge: false }
    >();
}
