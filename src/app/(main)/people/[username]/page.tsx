import { notFound } from "next/navigation";
import { Pagination } from "@/components/pagination";
import { ProblemGrid } from "@/features/discovery/problem-grid";
import { listProblems } from "@/features/problems/problem-data";
import { pageNumber } from "@/features/problems/pagination";
import { getViewerId } from "@/features/auth/viewer";
import { findOwnBlock } from "@/features/connections/connection-data";
import { SafetyActions } from "@/features/moderation/safety-actions";
import { findPublicProfile } from "@/features/profiles/profile-data";
import { ProfileSummary } from "@/features/profiles/profile-summary";
import { usernamePattern } from "@/features/profiles/profile-validation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Playground profile" };

export default async function PublicProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { username } = await params;
  const supabase = await createServerSupabaseClient({ readOnly: true });
  if (!supabase || !usernamePattern.test(username)) notFound();

  const { data, error } = await findPublicProfile(supabase, username);
  if (error) {
    return (
      <p className="notice form-error" role="alert">
        We couldn’t load this profile. Refresh the page to try again.
      </p>
    );
  }
  if (!data) notFound();

  const viewerId = await getViewerId();
  const page = pageNumber((await searchParams).page);
  const [posts, block] = await Promise.all([
    listProblems(supabase, { ownerId: data.id, page, pageSize: 6 }),
    viewerId && viewerId !== data.id ? findOwnBlock(supabase, data.id) : null,
  ]);

  return (
    <>
      <article className="panel profile-overview">
        <ProfileSummary profile={data} />
        {block && !block.error && (
          <SafetyActions
            target={{ kind: "profile", id: data.id }}
            authorId={data.id}
            blocked={Boolean(block.data)}
            next={`/people/${username}`}
          />
        )}
      </article>
      <section className="feed-section" aria-labelledby="public-posts">
        <div className="section-heading">
          <h2 id="public-posts">Published problems</h2>
        </div>
        {posts.error ? (
          <p className="notice form-error" role="alert">
            Couldn’t load these problems. Refresh to try again.
          </p>
        ) : posts.problems.length ? (
          <ProblemGrid problems={posts.problems} supabase={supabase} />
        ) : (
          <p className="panel">No published problems on this page.</p>
        )}
        {!posts.error && (
          <Pagination
            page={page}
            hasNext={posts.hasNext && page < 1000}
            getHref={(next) =>
              `/people/${username}${next > 1 ? `?page=${next}` : ""}`
            }
          />
        )}
      </section>
    </>
  );
}
