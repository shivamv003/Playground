# Database schema

`public.categories` is the initial production catalog. Each row has a UUID, unique slug and display name, and creation timestamp. The migration installs the initial catalog and enables row-level security. Anonymous and authenticated roles can select categories. Writes require a privileged role.

Explore and the post editor read the live catalog from PostgreSQL. Labeled sample problems support local browsing when the database is unconfigured.

Contact shares are stored separately from public profiles. The request, its participants, and current share records determine access.

## Profiles

`public.profiles` uses the Auth user ID as its primary key. It stores a unique lowercase username, display name, headline, bio, skills, and interests. The Auth user table holds email and credential information. Public profile reads never join it.

Creating or editing a profile requires an authenticated role whose user ID matches the row. Username uniqueness and field lengths are enforced in PostgreSQL. Skills and interests are currently bounded lists on the profile. A shared catalog can replace these lists when live discovery needs cross-profile matching.

## Problems and introductions

`public.problems` stores post content, the author and category references, collaboration preferences, and visibility. Public search indexes the title, description, and skills. Owners can edit their posts, close requests, and archive them. A moderator removal is separate from a user archive.

`public.connection_requests` stores the request and its authorized state. Here an accepted request is also the connection, so acceptance and connection creation are one state change. `public.contact_shares` stores each field by connection and owner. Granting access requires an accepted request. Revocation, disconnection, and blocking remove shares.

`public.activity_events` records private request updates. `public.blocks` is private to the user placing the block. `public.reports` is visible to the reporter and moderators. PostgreSQL functions validate state transitions, serialize changes between a pair, and use a private moderation membership table and per-user rate limits.

## Discovery, engagement, and images

Indexed search documents cover problem titles, descriptions, skills, roles, and tags, plus public profile names, headlines, skills, and interests. The recommendation query uses the signed-in member’s profile and returns up to three open problems.

`public.problem_likes` and `public.saved_problems` each enforce one row per member and problem. Only the owner can read their bookmarks. `public.problem_engagement` returns public counts and the caller’s own reaction state. `public.problem_comments` stores public discussion. Author deletion and moderator removal erase the text while preserving a report’s review history. Private post notifications reflect current likes and visible comments.

The `playground-images` Storage bucket is private. Each profile has one avatar path and each post has one cover path. Storage policies allow owners to manage their files. Guests can read profiles’ avatars and published posts’ covers. PostgREST computed fields return the current versions of visible images.
