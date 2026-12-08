import type { PlaygroundSupabaseClient } from "@/lib/supabase/server";
import type { ProfileContent } from "./profile-validation";

const profileFields =
  "id, username, display_name, headline, bio, skills, interests, availability, preferred_collaboration, experience, portfolio_url, avatar_version";

export type ProfileRecord = ProfileContent & {
  id: string;
  avatar_version: string | null;
};

export function findOwnProfile(
  supabase: PlaygroundSupabaseClient,
  userId: string,
) {
  return supabase
    .from("profiles")
    .select(profileFields)
    .eq("id", userId)
    .maybeSingle()
    .overrideTypes<ProfileRecord, { merge: false }>();
}

export function findPublicProfile(
  supabase: PlaygroundSupabaseClient,
  username: string,
) {
  return supabase
    .from("profiles")
    .select(profileFields)
    .eq("username", username)
    .maybeSingle()
    .overrideTypes<ProfileRecord, { merge: false }>();
}

export function saveOwnProfile(
  supabase: PlaygroundSupabaseClient,
  userId: string,
  profile: ProfileContent,
) {
  return supabase
    .from("profiles")
    .upsert({ id: userId, ...profile }, { onConflict: "id" });
}

type DirectoryProfile = Pick<
  ProfileContent,
  "username" | "display_name" | "headline" | "skills" | "availability"
>;

export async function searchPeople(
  supabase: PlaygroundSupabaseClient,
  query: string,
  page: number,
) {
  const pageSize = 12;
  let rows = supabase
    .from("profiles")
    .select("username,display_name,headline,skills,availability");
  if (query)
    rows = rows.textSearch("search_document", query.replace(/^@/, ""), {
      type: "websearch",
      config: "simple",
    });
  const offset = (page - 1) * pageSize;
  const { data, error } = await rows
    .order("display_name")
    .order("username")
    .range(offset, offset + pageSize)
    .overrideTypes<DirectoryProfile[], { merge: false }>();
  return {
    people: data?.slice(0, pageSize) ?? [],
    hasNext: Boolean(data && data.length > pageSize),
    error,
  };
}
