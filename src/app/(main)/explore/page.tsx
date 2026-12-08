import { Search } from "lucide-react";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { Pagination } from "@/components/pagination";
import { ProblemGrid } from "@/features/discovery/problem-grid";
import {
  featuredCategories,
  sampleProblems,
} from "@/features/discovery/sample-problems";
import { pageNumber } from "@/features/problems/pagination";
import { listCategories, listProblems } from "@/features/problems/problem-data";
import {
  collaborationModes,
  experienceLevels,
  purposes,
} from "@/features/problems/problem-validation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Explore" };

type ExploreParams = Record<string, string | string[] | undefined>;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<ExploreParams>;
}) {
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const requestedCategory =
    typeof params.category === "string" ? params.category : "";
  const page = pageNumber(params.page);
  const acceptingOnly = params.open === "1";
  const supabase = await createServerSupabaseClient({ readOnly: true });
  const skill =
    supabase && typeof params.skill === "string"
      ? params.skill.trim().slice(0, 80)
      : "";
  const purpose = supabase
    ? purposes.find((value) => value === params.purpose)
    : undefined;
  const mode = supabase
    ? collaborationModes.find((value) => value === params.mode)
    : undefined;
  const experience = supabase
    ? experienceLevels.find((value) => value === params.experience)
    : undefined;
  const extraFilters = Boolean(skill || purpose || mode || experience);
  const catalog = supabase ? await listCategories(supabase) : null;
  const categories = catalog
    ? (catalog.data ?? [])
    : featuredCategories.map(({ name, slug }) => ({ name, slug, id: slug }));
  const category =
    categories.find(
      ({ name, slug }) =>
        name === requestedCategory || slug === requestedCategory,
    ) ??
    categories.find(
      ({ slug }) =>
        requestedCategory === "Software" && slug === "software-development",
    );
  const live =
    supabase && !catalog?.error
      ? await listProblems(supabase, {
          query,
          categoryId: category?.id,
          page,
          acceptingOnly,
          skill,
          purpose,
          mode,
          experience,
        })
      : null;
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results =
    live?.problems ??
    sampleProblems.filter((problem) => {
      const text = [
        problem.title,
        problem.description,
        problem.category,
        ...problem.skills,
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!category || category.name === problem.category) &&
        terms.every((term) => text.includes(term))
      );
    });

  function searchHref(nextPage: number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (category) next.set("category", category.slug);
    if (acceptingOnly) next.set("open", "1");
    if (skill) next.set("skill", skill);
    if (purpose) next.set("purpose", purpose);
    if (mode) next.set("mode", mode);
    if (experience) next.set("experience", experience);
    if (nextPage > 1) next.set("page", String(nextPage));
    return next.size ? `/explore?${next}` : "/explore";
  }
  const filtered = Boolean(query || category || acceptingOnly || extraFilters);

  return (
    <>
      <PageIntro
        title="Explore problems"
        description="Find a problem that sparks your curiosity or calls for your skills."
      />
      {supabase && (
        <nav className="discovery-tabs" aria-label="Explore">
          <Link href="/explore" aria-current="page">
            Problems
          </Link>
          <Link href="/people">People</Link>
        </nav>
      )}
      <form
        action="/explore"
        className="search-form discovery-search"
        aria-label="Search problems"
        role="search"
        key={searchHref(page)}
      >
        <label htmlFor="search" className="sr-only">
          Search by problem or skill
        </label>
        <label htmlFor="category" className="sr-only">
          Category
        </label>
        <div className="search-field">
          <Search size={19} aria-hidden="true" />
          <input
            id="search"
            name="q"
            placeholder="Search by problem or skill"
            maxLength={120}
            defaultValue={query}
          />
        </div>
        <select
          id="category"
          name="category"
          defaultValue={category?.slug ?? ""}
        >
          <option value="">All categories</option>
          {categories.map(({ name, slug }) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
        {supabase && (
          <label className="filter-checkbox">
            <input
              type="checkbox"
              name="open"
              value="1"
              defaultChecked={acceptingOnly}
            />{" "}
            Accepting collaborators
          </label>
        )}
        <button className="button button-primary" type="submit">
          Search
        </button>
        {supabase && (
          <details
            className="advanced-filters"
            open={extraFilters || undefined}
          >
            <summary>More filters</summary>
            <div className="filter-fields">
              <div className="form-field">
                <label htmlFor="skill">Required skill</label>
                <input
                  id="skill"
                  name="skill"
                  maxLength={80}
                  defaultValue={skill}
                  placeholder="e.g. Design"
                />
              </div>
              {[
                {
                  name: "purpose",
                  label: "Purpose",
                  choices: purposes,
                  value: purpose,
                },
                {
                  name: "mode",
                  label: "Work arrangement",
                  choices: collaborationModes,
                  value: mode,
                },
                {
                  name: "experience",
                  label: "Experience",
                  choices: experienceLevels,
                  value: experience,
                },
              ].map((filter) => (
                <div key={filter.name} className="form-field">
                  <label htmlFor={filter.name}>{filter.label}</label>
                  <select
                    id={filter.name}
                    name={filter.name}
                    defaultValue={filter.value ?? ""}
                  >
                    <option value="">All</option>
                    {filter.choices.map((choice) => (
                      <option key={choice}>{choice}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </details>
        )}
      </form>
      <section aria-labelledby="results-title">
        <div className="section-heading">
          <h2 id="results-title">
            {category?.name ?? "Results"}{" "}
            {!supabase && <span className="sample-label">Sample problems</span>}
          </h2>
          {filtered && (
            <Link href="/explore" className="text-link">
              Clear filters
            </Link>
          )}
        </div>
        {catalog?.error || live?.error ? (
          <p className="notice form-error" role="alert">
            We couldn’t load the results. Refresh the page to try again.
          </p>
        ) : results.length ? (
          <ProblemGrid problems={results} supabase={supabase} />
        ) : (
          <div className="empty-state">
            <Search size={28} aria-hidden="true" />
            <h3>No problems found</h3>
            <p>
              {filtered
                ? "Try a different keyword or browse all categories."
                : "New problems will appear here when builders publish them."}
            </p>
            {filtered ? (
              <Link href="/explore" className="button button-outline">
                Clear search
              </Link>
            ) : (
              <Link href="/create" className="button button-primary">
                Post a problem
              </Link>
            )}
          </div>
        )}
        {live && !live.error && (
          <Pagination
            page={page}
            hasNext={live.hasNext && page < 1000}
            getHref={searchHref}
          />
        )}
      </section>
    </>
  );
}
