import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { useAuth } from '@clerk/react';
import { Album as AlbumIcon, Disc3, Music2, Plus, Trash2, Upload, X } from 'lucide-react';
import { axiosInstance } from '@/lib/axios';
import { useMusicStore } from '@/stores/useMusicStore';
import type { Album, Song } from '@/types';
import DeleteConfirmationDialog from './DeleteConfirmationDialog';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
};

const readAudioDuration = (file: File) =>
  new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const cleanup = () => URL.revokeObjectURL(url);

    audio.onloadedmetadata = () => {
      cleanup();
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
        reject(new Error('Could not read the audio duration. Try another audio file.'));
        return;
      }
      resolve(Math.round(audio.duration));
    };
    audio.onerror = () => {
      cleanup();
      reject(new Error('Could not read the audio file. Try another audio file.'));
    };
    audio.src = url;
  });

const requestCatalog = async () => {
  const [songsResponse, albumsResponse] = await Promise.all([
    axiosInstance.get<Song[]>('/songs'),
    axiosInstance.get<Album[]>('/albums'),
  ]);
  return { songs: songsResponse.data, albums: albumsResponse.data };
};

const SongsTabContent = () => {
  const { getToken } = useAuth();
  const fetchStats = useMusicStore((state) => state.fetchStats);
  const [songs, setSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [songToDelete, setSongToDelete] = useState<Song | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void requestCatalog()
      .then(({ songs: catalogSongs, albums: catalogAlbums }) => {
        if (cancelled) return;
        setSongs(catalogSongs);
        setAlbums(catalogAlbums);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const handleCreateSong = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const audioFile = formData.get('audioFile');
    const imageFile = formData.get('imageFile');

    if (!(audioFile instanceof File) || audioFile.size === 0 || !(imageFile instanceof File) || imageFile.size === 0) {
      setSubmitError('Choose both an audio file and cover image.');
      return;
    }
    if (audioFile.size > MAX_FILE_SIZE || imageFile.size > MAX_FILE_SIZE) {
      setSubmitError('Each file must be 10 MB or smaller.');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Your Clerk session has expired. Sign in again, then retry the upload.');
      }
      const duration = await readAudioDuration(audioFile);
      formData.set('duration', String(duration));
      const { data } = await axiosInstance.post<{ song: Song }>('/admin', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSongs((currentSongs) => [data.song, ...currentSongs.filter((song) => song._id !== data.song._id)].slice(0, 20));
      setIsCreateOpen(false);
      setSuccessMessage(`“${data.song.title}” was added to your catalog.`);
      form.reset();
      void fetchStats().catch((error: unknown) => {
        console.error('Could not refresh admin stats:', error);
      });
    } catch (error: unknown) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSong = async () => {
    if (!songToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Your Clerk session has expired. Sign in again, then retry.');
      }
      await axiosInstance.delete(`/admin/${songToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSongs((currentSongs) => currentSongs.filter((song) => song._id !== songToDelete._id));
      setSuccessMessage(`“${songToDelete.title}” was deleted.`);
      setSongToDelete(null);
      void fetchStats().catch((error: unknown) => {
        console.error('Could not refresh admin stats:', error);
      });
    } catch (error: unknown) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/70 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/15">
            <Music2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Song catalog</h2>
            <p className="mt-0.5 text-sm text-zinc-400">Your latest tracks, straight from the catalog</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmitError(null);
            setIsCreateOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          <Plus className="h-4 w-4" />
          Create song
        </button>
      </div>

      {successMessage && (
        <p role="status" className="mx-5 mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200 sm:mx-6">
          {successMessage}
        </p>
      )}
      {loadError && (
        <div role="alert" className="mx-5 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200 sm:mx-6">
          <span>Could not load songs: {loadError}</span>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setIsLoading(true);
              setLoadError(null);
              setLoadAttempt((attempt) => attempt + 1);
            }}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3 p-5 sm:p-6" aria-label="Loading songs">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-[68px] animate-pulse rounded-xl bg-white/[0.04]" />
          ))}
        </div>
      ) : songs.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-zinc-400">
            <Disc3 className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-white">Your catalog is ready for its first track</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-400">Upload a song and its artwork to start building your library.</p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 text-sm font-medium text-emerald-200 transition hover:bg-emerald-400/15"
          >
            <Plus className="h-4 w-4" />
            Create your first song
          </button>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06]">
          <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(100px,0.8fr)_minmax(100px,1fr)_72px_40px] items-center gap-4 px-6 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500 md:grid">
            <span>Track</span>
            <span>Artist</span>
            <span>Album</span>
            <span className="text-right">Duration</span>
            <span aria-label="Actions" />
          </div>
          {songs.map((song) => {
            const album = albums.find((item) => item._id === song.albumId);
            return (
              <div key={song._id} className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-5 py-3.5 transition hover:bg-white/[0.025] md:grid-cols-[minmax(0,1.5fr)_minmax(100px,0.8fr)_minmax(100px,1fr)_72px_40px] md:gap-4 md:px-6">
                <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
                  <img src={song.imageUrl} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{song.title}</p>
                    <p className="truncate text-xs text-zinc-400 md:hidden">{song.artist}</p>
                  </div>
                </div>
                <p className="hidden truncate text-sm text-zinc-300 md:block">{song.artist}</p>
                <p className="col-start-2 row-start-2 truncate text-xs text-zinc-400 md:col-auto md:row-auto md:text-sm md:text-zinc-300">{album?.title ?? 'Single'}</p>
                <span className="col-start-3 row-start-1 whitespace-nowrap text-right text-xs tabular-nums text-zinc-400 md:col-auto md:row-auto md:text-sm md:text-zinc-300">
                  {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  aria-label={`Delete ${song.title}`}
                  title={`Delete ${song.title}`}
                  onClick={() => {
                    setDeleteError(null);
                    setSongToDelete(song);
                  }}
                  className="col-start-3 row-start-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-400/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60 md:col-auto md:row-auto"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
      {!isLoading && songs.length > 0 && (
        <p className="border-t border-white/[0.06] px-5 py-3 text-xs text-zinc-500 sm:px-6">
          Showing the latest {songs.length} {songs.length === 1 ? 'track' : 'tracks'}
        </p>
      )}

      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) setIsCreateOpen(false);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="create-song-title" className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/60">
            <div className="flex items-start justify-between border-b border-white/10 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">New release</p>
                <h2 id="create-song-title" className="mt-1 text-xl font-semibold text-white">Add a song</h2>
                <p className="mt-1 text-sm text-zinc-400">Add track details, audio, and cover artwork.</p>
              </div>
              <button
                type="button"
                aria-label="Close create song form"
                disabled={isSubmitting}
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSong} className="space-y-4 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-zinc-200">
                  Song title
                  <input name="title" required maxLength={120} className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/15" placeholder="Midnight drive" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-zinc-200">
                  Artist
                  <input name="artist" required maxLength={120} className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/15" placeholder="Artist name" />
                </label>
              </div>

              <label className="block space-y-1.5 text-sm font-medium text-zinc-200">
                Album <span className="font-normal text-zinc-500">· optional</span>
                <select name="albumId" defaultValue="" className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-white outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/15">
                  <option value="">Release as a single</option>
                  {albums.map((album) => <option key={album._id} value={album._id}>{album.title} — {album.artist}</option>)}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="group flex min-h-28 cursor-pointer flex-col justify-center rounded-xl border border-dashed border-white/15 bg-zinc-950/40 p-4 transition hover:border-emerald-400/40 hover:bg-emerald-400/[0.03]">
                  <span className="flex items-center gap-2 text-sm font-medium text-zinc-200"><Upload className="h-4 w-4 text-emerald-300" /> Audio file</span>
                  <span className="mt-1 text-xs text-zinc-500">MP3, WAV · up to 10 MB</span>
                  <input name="audioFile" type="file" accept="audio/*" required className="mt-3 w-full text-xs text-zinc-400 file:mr-2 file:rounded-md file:border-0 file:bg-white/10 file:px-2 file:py-1.5 file:text-xs file:text-zinc-200" />
                </label>
                <label className="group flex min-h-28 cursor-pointer flex-col justify-center rounded-xl border border-dashed border-white/15 bg-zinc-950/40 p-4 transition hover:border-violet-400/40 hover:bg-violet-400/[0.03]">
                  <span className="flex items-center gap-2 text-sm font-medium text-zinc-200"><AlbumIcon className="h-4 w-4 text-violet-300" /> Cover art</span>
                  <span className="mt-1 text-xs text-zinc-500">JPG, PNG · up to 10 MB</span>
                  <input name="imageFile" type="file" accept="image/*" required className="mt-3 w-full text-xs text-zinc-400 file:mr-2 file:rounded-md file:border-0 file:bg-white/10 file:px-2 file:py-1.5 file:text-xs file:text-zinc-200" />
                </label>
              </div>

              <label className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-3 text-sm text-zinc-300">
                <input name="isMadeForYou" type="checkbox" value="true" className="h-4 w-4 rounded border-white/20 accent-emerald-400" />
                Feature in “Made for You”
              </label>

              {submitError && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">{submitError}</p>}

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                <button type="button" disabled={isSubmitting} onClick={() => setIsCreateOpen(false)} className="h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-zinc-300 transition hover:bg-white/5 disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-60">
                  {isSubmitting ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-900/30 border-t-zinc-900" /> Uploading…</> : <><Plus className="h-4 w-4" /> Create song</>}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {songToDelete && (
        <DeleteConfirmationDialog
          key={songToDelete._id}
          itemType="song"
          itemName={songToDelete.title}
          warning="This song will be permanently removed from the music catalog."
          error={deleteError}
          isDeleting={isDeleting}
          onClose={() => {
            if (!isDeleting) setSongToDelete(null);
          }}
          onConfirm={handleDeleteSong}
        />
      )}
    </section>
  );
};

export default SongsTabContent;
