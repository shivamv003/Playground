import Image from "next/image";
import { imageSource } from "@/features/media/image-path";
import type { ProfileRecord } from "./profile-data";

export function ProfileSummary({ profile }: { profile: ProfileRecord }) {
  const {
    display_name: displayName,
    username,
    headline,
    bio,
    skills,
    interests,
  } = profile;

  return (
    <div className="profile-summary">
      <div className="profile-name">
        <span className="profile-avatar tone-peach" aria-hidden="true">
          {profile.avatar_version ? (
            <Image
              unoptimized
              src={imageSource("avatars", profile.id, profile.avatar_version)}
              width={80}
              height={80}
              alt=""
            />
          ) : (
            [...displayName][0].toLocaleUpperCase()
          )}
        </span>
        <div>
          <h1>{displayName}</h1>
          <p>
            @{username}
            {headline && ` · ${headline}`}
          </p>
        </div>
      </div>
      {bio && <p className="profile-bio">{bio}</p>}
      <ProfileTags title="Skills" tags={skills} />
      <ProfileTags title="Interests" tags={interests} />
      {(profile.availability ||
        profile.experience ||
        profile.preferred_collaboration) && (
        <dl className="collaboration-details">
          {[
            ["Availability", profile.availability],
            ["Experience", profile.experience],
            ["Collaboration preferences", profile.preferred_collaboration],
          ]
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      )}
      {profile.portfolio_url && (
        <a
          href={profile.portfolio_url}
          rel="ugc nofollow noreferrer"
          className="text-link"
        >
          Public portfolio
        </a>
      )}
    </div>
  );
}

function ProfileTags({ title, tags }: { title: string; tags: string[] }) {
  if (tags.length === 0) return null;

  return (
    <section className="profile-tags">
      <h2>{title}</h2>
      <ul className="skills">
        {tags.map((tag, index) => (
          <li key={`${tag}-${index}`}>{tag}</li>
        ))}
      </ul>
    </section>
  );
}
