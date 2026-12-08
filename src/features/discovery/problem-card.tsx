import { ArrowUpRight, Sparkles, UsersRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { SampleProblem } from "./sample-problems";
import type { Engagement } from "@/features/engagement/engagement-data";
import { ProblemEngagement } from "@/features/engagement/problem-engagement";
import { imageSource } from "@/features/media/image-path";

export type ProblemCardData = Omit<
  SampleProblem,
  "category" | "context" | "image"
> & {
  category: string;
  image?: string;
  availability?: string;
  authorId?: string;
  authorUsername?: string;
  avatarVersion?: string | null;
  coverVersion?: string | null;
};

export function ProblemCard({
  problem,
  engagement,
  viewerId,
}: {
  problem: ProblemCardData;
  engagement?: Engagement;
  viewerId?: string | null;
}) {
  const href = `/problems/${problem.slug}`;
  const cover = problem.coverVersion
    ? imageSource("covers", problem.slug, problem.coverVersion)
    : problem.image;

  return (
    <article className="problem-card">
      <div className={`card-cover tone-${problem.color}`}>
        {cover ? (
          <Image
            src={cover}
            unoptimized={Boolean(problem.coverVersion)}
            alt=""
            fill
            sizes="(max-width: 530px) 92vw, (max-width: 820px) 46vw, 400px"
          />
        ) : (
          <div className="card-illustration" aria-hidden="true">
            <Sparkles size={42} strokeWidth={1.3} />
          </div>
        )}
        <span className="cover-label">{problem.category}</span>
      </div>
      <div className="card-body">
        <div className="card-author">
          <span className={`avatar tone-${problem.color}`} aria-hidden="true">
            {problem.avatarVersion && problem.authorId ? (
              <Image
                unoptimized
                src={imageSource(
                  "avatars",
                  problem.authorId,
                  problem.avatarVersion,
                )}
                width={32}
                height={32}
                alt=""
              />
            ) : (
              problem.initials
            )}
          </span>
          {problem.authorUsername ? (
            <Link href={`/people/${problem.authorUsername}`}>
              {problem.author}
            </Link>
          ) : (
            <span>{problem.author}</span>
          )}
        </div>
        <h3>
          <Link href={href}>{problem.title}</Link>
        </h3>
        <p className="card-description">{problem.description}</p>
        <ul className="skills" aria-label="Skills needed">
          {problem.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        {engagement && (
          <ProblemEngagement
            engagement={engagement}
            signedIn={Boolean(viewerId)}
          />
        )}
        <div className="card-footer">
          <span>
            <UsersRound size={16} aria-hidden="true" />{" "}
            {problem.availability ??
              (problem.authorId ? "Open to collaborators" : problem.purpose)}
          </span>
          <Link
            href={href}
            className="text-link"
            aria-label={`View problem: ${problem.title}`}
          >
            View problem <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {engagement &&
          !problem.availability &&
          viewerId !== problem.authorId &&
          (!viewerId || engagement.can_interact) && (
            <Link
              className="button button-primary button-small"
              href={`${href}#connect`}
            >
              Connect
            </Link>
          )}
      </div>
    </article>
  );
}
