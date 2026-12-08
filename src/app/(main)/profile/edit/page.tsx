import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { safeReturnPath, withReturnPath } from "@/features/auth/return-path";
import { ImageEditor } from "@/features/media/image-editor";
import { getViewerId } from "@/features/auth/viewer";
import { findOwnProfile } from "@/features/profiles/profile-data";
import { ProfileForm } from "@/features/profiles/profile-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Edit your profile",
  robots: { index: false },
};

export default async function EditProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ image?: string; next?: string }>;
}) {
  const params = await searchParams;
  const next = params.next ? safeReturnPath(params.next) : "/profile";
  const userId = await getViewerId();
  const supabase = await createServerSupabaseClient({ readOnly: true });
  if (!supabase || !userId) redirect(withReturnPath("/login", "/profile/edit"));

  const { data, error } = await findOwnProfile(supabase, userId);
  if (!error && !data) redirect(withReturnPath("/onboarding", "/profile"));

  return (
    <>
      <PageIntro
        title="Edit your profile"
        description="These details are visible on your public profile."
      />
      <section
        className="panel profile-editor"
        aria-label="Edit public profile"
      >
        {error || !data ? (
          <p className="notice form-error" role="alert">
            We couldn’t load your profile. Refresh the page to try again.
          </p>
        ) : (
          <ProfileForm profile={data} next={next} />
        )}
      </section>
      {params.image === "retry" && (
        <p className="notice" role="status">
          Your profile was saved. You can upload the picture again below.
        </p>
      )}
      {data && (
        <ImageEditor kind="avatars" id={userId} version={data.avatar_version} />
      )}
      <Link className="text-link profile-back" href={next}>
        {next === "/profile" ? "Back to your profile" : "Continue"}
      </Link>
    </>
  );
}
