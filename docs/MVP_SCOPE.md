# MVP scope

## Foundation delivered

- Responsive shell and navigation, Home, Explore, Create, Activity, Profile, Login, and Signup.
- Labeled sample problems, category and keyword discovery, shareable detail URLs, and a non-persistent draft preview.
- Supabase server configuration, a public category catalog migration, and browser tests for the foundation.

## Accounts and profiles delivered

- Email signup and confirmation, login, logout, password reset, cookie sessions, and protected profile editing.
- Onboarding with username, display name, skills, and interests. Profiles have a public URL and account email stays private.
- Google sign-in is available when the provider is configured.

## Launch features delivered

- Live public discovery, keyword and category search, pagination, publishing, editing, and archiving.
- Request history and activity, accept and decline decisions, cancellation, and disconnection.
- Explicit contact sharing, revocation, blocking, reports, moderation, and database permission tests.

Hosted projects require configuration, deployment, and acceptance checks. Follow the [launch runbook](LAUNCH.md).

## Discovery and engagement

- Like and unlike public problems, comment, delete your own comments, and report inappropriate comments. Moderators can remove reported comments.
- Save problems privately and revisit them from your profile. Authors see recent likes and comments in Activity.
- Find people by name, skill, or interest. Browse a person's published problems or filter opportunities by required skill, collaboration purpose, work arrangement, experience, and open requests.
- Receive basic skill and interest matches for open posts. Upload optional profile and cover images using Supabase Storage.
- Choose a light, dark, or system appearance. Install Playground on a home screen and get a reconnect page when offline.

Native mobile apps, semantic matching, and outbound activity notifications are later milestones in the product brief.
