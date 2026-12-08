import { PageIntro } from "@/components/page-intro";

export const metadata = { title: "Community guidelines" };

export default function CommunityPage() {
  return (
    <article className="details">
      <PageIntro
        title="Community guidelines"
        description="Help people decide whether they want to build with you."
      />
      <section className="detail-section">
        <h2>Describe the opportunity honestly</h2>
        <p>
          Explain the problem, what kind of help you want, and any expectations
          around time or compensation. Close requests when you have found your
          collaborators.
        </p>
      </section>
      <section className="detail-section">
        <h2>Respect other builders</h2>
        <p>
          Keep comments relevant and specific. Give people room to decline an
          introduction. Harassment, impersonation, scams, and spam can be
          reported and removed.
        </p>
      </section>
      <section className="detail-section">
        <h2>Ask before sharing someone’s details</h2>
        <p>
          Use private contact sharing after a request is accepted. Get
          permission before passing someone’s information to anyone else.
        </p>
      </section>
      <section className="detail-section">
        <h2>Report a concern</h2>
        <p>
          Open a post or profile and choose <strong>Report or block</strong>.
          Each comment has its own report option. Moderators review reports.
          Blocking someone ends your connections with them and revokes contact
          access.
        </p>
      </section>
    </article>
  );
}
