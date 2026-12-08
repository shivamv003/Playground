# Architecture

Next.js App Router owns page rendering and routing. Main and account route groups provide separate shared layouts. Pages are Server Components by default. The navigation and draft form use client-side state for active routes and form previews.

Reusable visual primitives and the shell live in `src/components`. Sample problems, filtering inputs, cards, and draft validation live under `src/features/discovery`. Account forms and actions live under `src/features/auth`. Profile forms, persistence, and validation live under `src/features/profiles`. The server-only Supabase client uses HttpOnly cookies. The Next.js proxy refreshes sessions and passes updated cookies to Server Components. Authenticated pages are rendered per request.

Confirmation and recovery email links open forms. They consume their one-time tokens only when the user submits the form. OAuth uses a code exchange with PKCE. Auth return paths are restricted to known application pages. PostgreSQL ties every profile write to the verified viewer ID, and public profile queries select only display fields.

Server Actions validate mutations and PostgreSQL enforces ownership, rate limits, and connection state changes. The generated Supabase schema types live in `src/lib/supabase/database.types.ts`. Regenerate them after a migration with `supabase gen types typescript --local --schema public`.

Engagement controls request totals and viewer-specific state once per grid. Reactions use explicit desired states, and comment submissions carry a unique ID so a retry cannot duplicate the comment. PostgreSQL indexes handle search and exact skill filters.

The media feature decodes JPEG, PNG, and WebP uploads, strips metadata, and stores a bounded WebP image at a fixed path in a private Supabase Storage bucket. The image route checks storage access on each request. The service worker supplies a static reconnect page when document navigation fails and stores no account data.
