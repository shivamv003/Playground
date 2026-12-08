import type { PlaygroundSupabaseClient } from "@/lib/supabase/server";
import { getViewerId } from "@/features/auth/viewer";
import { getEngagement } from "@/features/engagement/engagement-data";
import { ProblemCard, type ProblemCardData } from "./problem-card";

export async function ProblemGrid({
  problems,
  supabase,
}: {
  problems: ProblemCardData[];
  supabase: PlaygroundSupabaseClient | null;
}) {
  const [viewerId, summary] =
    supabase && problems.length
      ? await Promise.all([
          getViewerId(),
          getEngagement(
            supabase,
            problems.map(({ slug }) => slug),
          ),
        ])
      : [null, null];
  const engagement = new Map(
    summary?.data?.map((entry) => [entry.problem_id, entry]),
  );
  return (
    <>
      {summary?.error && (
        <p className="notice form-error" role="alert">
          Likes and saved status couldn’t load. Refresh to try again.
        </p>
      )}
      <div className="problem-grid">
        {problems.map((problem) => (
          <ProblemCard
            key={problem.slug}
            problem={problem}
            engagement={engagement.get(problem.slug)}
            viewerId={viewerId}
          />
        ))}
      </div>
    </>
  );
}
