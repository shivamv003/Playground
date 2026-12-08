import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { Pagination } from "@/components/pagination";
import { pageNumber } from "@/features/problems/pagination";
import { searchPeople } from "@/features/profiles/profile-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Explore people" };

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const page = pageNumber(params.page);
  const supabase = await createServerSupabaseClient({ readOnly: true });
  const result = supabase ? await searchPeople(supabase, query, page) : null;
  function pageHref(next: number) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (next > 1) params.set("page", String(next));
    return params.size ? `/people?${params}` : "/people";
  }
  return (
    <>
      <PageIntro
        title="Explore people"
        description="Find builders by name, skill, or interest."
      />
      <nav className="discovery-tabs" aria-label="Explore">
        <Link href="/explore">Problems</Link>
        <Link href="/people" aria-current="page">
          People
        </Link>
      </nav>
      {supabase && (
        <form
          action="/people"
          className="search-form"
          role="search"
          key={query}
        >
          <label className="sr-only" htmlFor="people-query">
            Search people
          </label>
          <div className="search-field">
            <input
              id="people-query"
              name="q"
              defaultValue={query}
              maxLength={120}
              placeholder="Name, skill, or interest"
            />
          </div>
          <button className="button button-primary" type="submit">
            Search people
          </button>
          {query && (
            <Link href="/people" className="text-link">
              Clear search
            </Link>
          )}
        </form>
      )}
      {result?.error ? (
        <p className="notice form-error" role="alert">
          Couldn’t load people. Refresh to try again.
        </p>
      ) : result?.people.length ? (
        <div className="problem-grid">
          {result.people.map((person) => (
            <article className="panel person-card" key={person.username}>
              <h2>
                <Link href={`/people/${person.username}`}>
                  {person.display_name}
                </Link>
              </h2>
              <p>@{person.username}</p>
              {person.headline && <p>{person.headline}</p>}
              {person.skills.length > 0 && (
                <ul className="skills" aria-label="Skills">
                  {person.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              )}
              {person.availability && (
                <p>Availability · {person.availability}</p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>
            {supabase
              ? "No people found"
              : "Member profiles are available on the connected site"}
          </h2>
          <Link href="/explore" className="button button-outline">
            Explore problems
          </Link>
        </div>
      )}
      {result && !result.error && (
        <Pagination
          page={page}
          hasNext={result.hasNext && page < 1000}
          getHref={pageHref}
        />
      )}
    </>
  );
}
