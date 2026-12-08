import { randomUUID } from "node:crypto";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Pagination } from "@/components/pagination";
import { withReturnPath } from "@/features/auth/return-path";
import { ReportForm } from "@/features/moderation/safety-actions";
import type { PlaygroundSupabaseClient } from "@/lib/supabase/server";
import { addComment, deleteComment } from "./engagement-actions";
import { listComments } from "./engagement-data";

export async function ProblemComments({
  supabase,
  id,
  page,
  viewerId,
  canInteract,
}: {
  supabase: PlaygroundSupabaseClient;
  id: string;
  page: number;
  viewerId: string | null;
  canInteract: boolean;
}) {
  const path = `/problems/${id}`;
  const result = await listComments(supabase, id, page);
  return (
    <section
      id="comments"
      className="detail-section comments-section"
      aria-labelledby="comments-title"
    >
      <h2 id="comments-title">Comments</h2>
      {canInteract && page > 1 ? (
        <Link className="text-link" href={`${path}#comments`}>
          Add a comment on the latest page
        </Link>
      ) : canInteract ? (
        <ActionForm
          action={addComment.bind(null, id, randomUUID())}
          label="Post comment"
        >
          <div className="form-field">
            <label htmlFor="comment-body">Add a comment</label>
            <textarea
              name="body"
              id="comment-body"
              rows={3}
              required
              maxLength={1000}
              placeholder="Ask a question or share something that could help."
            />
          </div>
        </ActionForm>
      ) : (
        !viewerId && (
          <Link
            className="text-link"
            href={withReturnPath("/login", `${path}#comments`)}
          >
            Log in to comment
          </Link>
        )
      )}
      {result.error ? (
        <p className="notice form-error" role="alert">
          We couldn’t load the comments. Refresh to try again.
        </p>
      ) : result.comments.length ? (
        <ol className="comment-list">
          {result.comments.map((comment) => (
            <li key={comment.id} className="comment">
              <header>
                <Link
                  className="text-link"
                  href={`/people/${comment.author.username}`}
                >
                  {comment.author.display_name}
                </Link>
                <time dateTime={comment.created_at}>
                  {new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                    timeZone: "UTC",
                  }).format(new Date(comment.created_at))}
                </time>
              </header>
              <p className="user-copy">{comment.body}</p>
              {comment.author_id === viewerId ? (
                <ActionForm
                  action={deleteComment.bind(null, id, comment.id)}
                  label="Delete comment"
                />
              ) : (
                viewerId && (
                  <details className="comment-report">
                    <summary>Report this comment</summary>
                    <ReportForm
                      target={{ kind: "comment", id: comment.id }}
                      next={`${path}#comments`}
                    />
                  </details>
                )
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p>{page === 1 ? "No comments yet." : "No comments on this page."}</p>
      )}
      {!result.error && (
        <Pagination
          page={page}
          hasNext={result.hasNext && page < 1000}
          getHref={(next) =>
            `${path}${next > 1 ? `?comments=${next}` : ""}#comments`
          }
        />
      )}
    </section>
  );
}
