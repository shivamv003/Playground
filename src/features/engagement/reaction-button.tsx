"use client";

import { Bookmark, Heart } from "lucide-react";
import { useActionState, useOptimistic } from "react";
import type { AuthState } from "@/features/auth/auth-state";
import { idleAuthState } from "@/features/auth/auth-state";
import { setReaction } from "./engagement-actions";
import type { Reaction } from "./engagement-data";

export function ReactionButton({
  id,
  kind,
  selected,
  count,
}: {
  id: string;
  kind: Reaction;
  selected: boolean;
  count?: number;
}) {
  const [active, setActive] = useOptimistic(selected);
  const [state, submit, pending] = useActionState(
    async (): Promise<AuthState> => {
      setActive(!selected);
      return setReaction(id, kind, !selected);
    },
    idleAuthState,
  );
  const like = kind === "like";
  const Icon = like ? Heart : Bookmark;
  const label = like
    ? active
      ? "Unlike problem"
      : "Like problem"
    : active
      ? "Remove from saved"
      : "Save problem";
  const displayedCount = (count ?? 0) + Number(active) - Number(selected);
  return (
    <form action={submit} className="reaction-form">
      <button
        className="social-button"
        type="submit"
        aria-label={label}
        aria-pressed={active}
        disabled={pending}
      >
        <Icon
          size={16}
          aria-hidden="true"
          fill={active ? "currentColor" : "none"}
        />
        {like ? displayedCount : active ? "Saved" : "Save"}
      </button>
      {state.status === "error" && (
        <span className="reaction-error" role="alert">
          {state.message}
        </span>
      )}
    </form>
  );
}
