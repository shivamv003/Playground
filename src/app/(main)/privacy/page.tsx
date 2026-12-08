import Link from "next/link";
import { PageIntro } from "@/components/page-intro";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="details">
      <PageIntro
        title="Privacy"
        description="Choose what other builders can see about you."
      />
      <section className="detail-section">
        <h2>Your public profile and posts</h2>
        <p>
          Your username, profile fields, published problems, and comments are
          visible to guests. A portfolio link is public when you add it to your
          profile. You can edit your profile, archive your posts, and delete
          your comments.
        </p>
      </section>
      <section className="detail-section">
        <h2>Your account and activity</h2>
        <p>
          Supabase handles sign-in and stores your account email. Playground
          uses a session cookie to keep you signed in. Your saved problems are
          private. People can see a problem’s like count, and its author can see
          recent activity on it.
        </p>
      </section>
      <section className="detail-section">
        <h2>Requests and contact details</h2>
        <p>
          You and the other participant can read your connection request. After
          acceptance, you decide which contact details to share with that
          person. Revoke a detail, disconnect, or block the person to remove
          their future access in Playground. They may already have copied
          information you shared.
        </p>
      </section>
      <section className="detail-section">
        <h2>Reports</h2>
        <p>
          You and Playground moderators can see reports you submit. Describe the
          issue without including passwords or private contact details.
        </p>
        <Link className="text-link" href="/community">
          Community guidelines
        </Link>
      </section>
    </article>
  );
}
