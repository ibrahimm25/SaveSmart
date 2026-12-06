import { ArrowLeft, Camera, Check, UserRound } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { ProfileAvatar } from './ProfileAvatar';
import { useProfile } from './ProfileContext';

const maxPictureSize = 1024 * 1024;

export function ProfilePage() {
  const { profile, loadError, saveProfile } = useProfile();
  const [username, setUsername] = useState(profile.username);
  const [picture, setPicture] = useState(profile.picture);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setUsername(profile.username);
    setPicture(profile.picture);
  }, [profile]);

  const handlePictureChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setSaved(false);

    if (!file.type.startsWith('image/')) {
      setError('Choose an image file to use as your profile picture.');
      return;
    }
    if (file.size > maxPictureSize) {
      setError('Choose an image smaller than 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError('That image could not be loaded. Please try another one.');
        return;
      }
      setPicture(reader.result);
    };
    reader.onerror = () => setError('That image could not be loaded. Please try another one.');
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const normalizedUsername = username.trim();
    if (!normalizedUsername) {
      setError('Enter a username before saving your profile.');
      return;
    }
    if (normalizedUsername.length > 24) {
      setError('Your username must be 24 characters or fewer.');
      return;
    }

    try {
      saveProfile({ username: normalizedUsername, picture });
      setUsername(normalizedUsername);
      setError(null);
      setSaved(true);
    } catch {
      setError('Your profile could not be saved in this browser. Check your available storage and try again.');
    }
  };

  return (
    <main className="page-width min-h-[calc(100vh-74px)] py-8 md:py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-forest/50 transition hover:text-leaf">
        <ArrowLeft className="h-4 w-4" />Back to discover
      </Link>

      <section className="mx-auto mt-7 max-w-2xl rounded-[24px] border border-forest/[.07] bg-white p-5 shadow-soft sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#e8f4eb] text-leaf">
            <UserRound className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.15em] text-leaf">Your account</p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-[-.04em] text-forest">Your profile</h1>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-forest/55">Choose how you appear in SaveSmart.</p>

        {(loadError || error) && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error ?? loadError}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-5">
          <ProfileAvatar profile={{ username, picture }} className="h-20 w-20 text-xl" />
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-forest/10 px-4 py-2.5 text-xs font-semibold text-forest transition hover:border-leaf/30 hover:text-leaf">
              <Camera className="h-4 w-4" />
              Upload a picture
              <input type="file" accept="image/*" className="sr-only" onChange={handlePictureChange} />
            </label>
            <p className="mt-2 text-[11px] text-forest/45">Image files up to 1 MB</p>
            {picture && (
              <button
                type="button"
                onClick={() => {
                  setPicture(null);
                  setSaved(false);
                }}
                className="mt-1 text-[11px] font-semibold text-forest/50 underline underline-offset-2 hover:text-leaf"
              >
                Remove picture
              </button>
            )}
          </div>
        </div>

        <label htmlFor="profile-username" className="mt-8 block text-xs font-semibold text-forest">
          Username
        </label>
        <input
          id="profile-username"
          value={username}
          maxLength={24}
          onChange={(event) => {
            setUsername(event.target.value);
            setError(null);
            setSaved(false);
          }}
          placeholder="Your username"
          className="mt-2 w-full rounded-xl border border-forest/10 bg-paper px-4 py-3 text-sm text-forest outline-none transition placeholder:text-forest/35 focus:border-leaf/50 focus:ring-2 focus:ring-leaf/10"
        />
        <p className="mt-2 text-[11px] text-forest/45">Up to 24 characters.</p>

        <div className="mt-7 flex items-center justify-between border-t border-forest/[.07] pt-5">
          <span aria-live="polite" className="text-xs font-medium text-leaf">
            {saved && <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5" />Profile saved</span>}
          </span>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-forest px-5 py-3 text-xs font-semibold text-white transition hover:bg-leaf"
          >
            Save profile
          </button>
        </div>
      </section>
    </main>
  );
}
