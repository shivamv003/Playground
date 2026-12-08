import { Bookmark, Heart, MessageCircle } from "lucide-react";
import Link from "next/link";
import { withReturnPath } from "@/features/auth/return-path";
import type { Engagement } from "./engagement-data";
import { ReactionButton } from "./reaction-button";

export function ProblemEngagement({
  engagement,
  signedIn,
}: {
  engagement: Engagement;
  signedIn: boolean;
}) {
  const path = `/problems/${engagement.problem_id}`;
  const login = withReturnPath("/login", path);
  return (
    <div className="engagement-bar">
      {engagement.can_interact || engagement.liked ? (
        <ReactionButton
          id={engagement.problem_id}
          kind="like"
          selected={engagement.liked}
          count={engagement.likes}
        />
      ) : signedIn ? (
        <span className="social-button">
          <Heart size={16} aria-hidden="true" />
          {engagement.likes} likes
        </span>
      ) : (
        <Link
          className="social-button"
          aria-label={`Log in to like this problem, ${engagement.likes} likes`}
          href={login}
        >
          <Heart size={16} aria-hidden="true" />
          {engagement.likes}
        </Link>
      )}
      <Link
        className="social-button"
        href={`${path}#comments`}
        aria-label={`View comments, ${engagement.comments} total`}
      >
        <MessageCircle size={16} aria-hidden="true" />
        {engagement.comments}
      </Link>
      {engagement.can_interact || engagement.saved ? (
        <ReactionButton
          id={engagement.problem_id}
          kind="save"
          selected={engagement.saved}
        />
      ) : (
        !signedIn && (
          <Link
            className="social-button"
            aria-label="Log in to save this problem"
            href={login}
          >
            <Bookmark size={16} aria-hidden="true" />
            Save
          </Link>
        )
      )}
    </div>
  );
}
