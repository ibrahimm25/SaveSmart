import { profileInitials, type Profile } from './ProfileContext';

export function ProfileAvatar({ profile, className }: { profile: Profile; className: string }) {
  return (
    <span
      role="img"
      aria-label={`${profile.username}'s profile picture`}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest font-semibold text-white ${className}`}
    >
      {profile.picture ? (
        <img src={profile.picture} alt="" className="h-full w-full object-cover" />
      ) : (
        profileInitials(profile.username)
      )}
    </span>
  );
}
