import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { Pagination } from "@/components/pagination";
import { requireMember } from "@/features/auth/member";
import { ProblemGrid } from "@/features/discovery/problem-grid";
import { pageNumber } from "@/features/problems/pagination";
import { listSavedProblems } from "@/features/problems/problem-data";

export const metadata = { title: "Saved problems", robots: { index: false } };

export default async function SavedPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = pageNumber((await searchParams).page);
  const { supabase, userId } = await requireMember("/saved", true);
  const result = await listSavedProblems(supabase, userId, page);
  return (
    <>
      <PageIntro
        title="Saved problems"
        description="Only you can see the problems you’ve saved."
      />
      {result.error ? (
        <p className="notice form-error" role="alert">
          We couldn’t load your saved problems. Refresh to try again.
        </p>
      ) : result.problems.length ? (
        <ProblemGrid problems={result.problems} supabase={supabase} />
      ) : (
        <section className="empty-state">
          <h2>
            {page === 1
              ? "No saved problems yet"
              : "No saved problems on this page"}
          </h2>
          <Link className="button button-outline" href="/explore">
            Explore problems
          </Link>
        </section>
      )}
      {!result.error && (
        <Pagination
          page={page}
          hasNext={result.hasNext && page < 1000}
          getHref={(next) => (next === 1 ? "/saved" : `/saved?page=${next}`)}
        />
      )}
    </>
  );
}
