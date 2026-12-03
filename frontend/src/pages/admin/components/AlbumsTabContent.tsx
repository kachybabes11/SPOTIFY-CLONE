import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { useAuth } from '@clerk/react';
import { Album as AlbumIcon, Disc3, Plus, Trash2, Upload, X } from 'lucide-react';
import { axiosInstance } from '@/lib/axios';
import { useMusicStore } from '@/stores/useMusicStore';
import type { Album } from '@/types';
import DeleteConfirmationDialog from './DeleteConfirmationDialog';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
};

const AlbumsTabContent = () => {
  const { getToken } = useAuth();
  const fetchStats = useMusicStore((state) => state.fetchStats);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [albumToDelete, setAlbumToDelete] = useState<Album | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void axiosInstance.get<Album[]>('/albums')
      .then(({ data }) => {
        if (!cancelled) setAlbums(data);
      })
      .catch((loadError: unknown) => {
        if (cancelled) return;
        setError(getErrorMessage(loadError));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const handleCreateAlbum = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const imageFile = formData.get('imageFile');
    if (!(imageFile instanceof File) || imageFile.size === 0) {
      setSubmitError('Choose a cover image for the album.');
      return;
    }
    if (imageFile.size > MAX_FILE_SIZE) {
      setSubmitError('The cover image must be 10 MB or smaller.');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Your Clerk session has expired. Sign in again, then retry the upload.');
      }
      const { data } = await axiosInstance.post<{ album: Album }>('/albums', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlbums((currentAlbums) => [data.album, ...currentAlbums.filter((album) => album._id !== data.album._id)]);
      setIsCreateOpen(false);
      setSuccessMessage(`“${data.album.title}” was added to your album catalog.`);
      form.reset();
      void fetchStats().catch((statsError: unknown) => {
        console.error('Could not refresh admin stats:', statsError);
      });
    } catch (createError: unknown) {
      setSubmitError(getErrorMessage(createError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!albumToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Your Clerk session has expired. Sign in again, then retry.');
      }
      await axiosInstance.delete(`/albums/${albumToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlbums((currentAlbums) => currentAlbums.filter((album) => album._id !== albumToDelete._id));
      setSuccessMessage(`“${albumToDelete.title}” and its tracks were deleted.`);
      setAlbumToDelete(null);
      void fetchStats().catch((statsError: unknown) => {
        console.error('Could not refresh admin stats:', statsError);
      });
    } catch (deleteFailure: unknown) {
      setDeleteError(getErrorMessage(deleteFailure));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/70 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300 ring-1 ring-violet-400/15">
            <AlbumIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Album catalog</h2>
            <p className="mt-0.5 text-sm text-zinc-400">Manage releases and their tracks</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmitError(null);
            setIsCreateOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-violet-400 px-4 text-sm font-semibold text-zinc-950 shadow-lg shadow-violet-950/30 transition hover:bg-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          <Plus className="h-4 w-4" />
          Create album
        </button>
      </div>

      {successMessage && (
        <p role="status" className="mx-5 mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200 sm:mx-6">
          {successMessage}
        </p>
      )}
      {error && (
        <div role="alert" className="m-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200 sm:mx-6">
          <span>Could not load albums: {error}</span>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setIsLoading(true);
              setError(null);
              setLoadAttempt((attempt) => attempt + 1);
            }}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => <div key={item} className="aspect-square animate-pulse rounded-xl bg-white/[0.04]" />)}
        </div>
      ) : albums.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <Disc3 className="mb-4 h-10 w-10 text-zinc-500" />
          <h3 className="font-semibold text-white">No albums yet</h3>
          <p className="mt-2 text-sm text-zinc-400">Create your first release to start building the album catalog.</p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-violet-400/25 bg-violet-400/10 px-4 text-sm font-medium text-violet-200 transition hover:bg-violet-400/15"
          >
            <Plus className="h-4 w-4" />
            Create first album
          </button>
        </div>
      ) : (
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {albums.map((album) => (
            <article key={album._id} className="group overflow-hidden rounded-xl border border-white/[0.07] bg-zinc-950/40 transition hover:-translate-y-0.5 hover:border-violet-300/20 hover:bg-zinc-950/70">
              <div className="relative aspect-square overflow-hidden bg-zinc-800">
                <img src={album.imageUrl} alt={`${album.title} cover`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                <button
                  type="button"
                  aria-label={`Delete ${album.title}`}
                  title={`Delete ${album.title}`}
                  onClick={() => {
                    setDeleteError(null);
                    setAlbumToDelete(album);
                  }}
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/70 text-white opacity-100 shadow-lg transition hover:border-rose-400/40 hover:bg-rose-500/90 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="truncate font-semibold text-white">{album.title}</h3>
                <p className="mt-1 truncate text-sm text-zinc-400">{album.artist}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                  <span>{album.releaseYear}</span>
                  <span>{album.songs.length} {album.songs.length === 1 ? 'track' : 'tracks'}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) setIsCreateOpen(false);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="create-album-title" className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/60">
            <div className="flex items-start justify-between border-b border-white/10 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">New release</p>
                <h2 id="create-album-title" className="mt-1 text-xl font-semibold text-white">Create an album</h2>
                <p className="mt-1 text-sm text-zinc-400">Add the release details and cover artwork.</p>
              </div>
              <button
                type="button"
                aria-label="Close create album form"
                disabled={isSubmitting}
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAlbum} className="space-y-4 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-zinc-200">
                  Album title
                  <input name="title" required maxLength={120} className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/15" placeholder="Album title" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-zinc-200">
                  Artist
                  <input name="artist" required maxLength={120} className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/15" placeholder="Artist name" />
                </label>
              </div>
              <label className="block space-y-1.5 text-sm font-medium text-zinc-200">
                Release year
                <input name="releaseYear" type="number" required min="1900" max={new Date().getFullYear() + 5} defaultValue={new Date().getFullYear()} className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 text-white outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/15" />
              </label>
              <label className="group flex min-h-28 cursor-pointer flex-col justify-center rounded-xl border border-dashed border-white/15 bg-zinc-950/40 p-4 transition hover:border-violet-400/40 hover:bg-violet-400/[0.03]">
                <span className="flex items-center gap-2 text-sm font-medium text-zinc-200"><Upload className="h-4 w-4 text-violet-300" /> Cover art</span>
                <span className="mt-1 text-xs text-zinc-500">JPG, PNG · up to 10 MB</span>
                <input name="imageFile" type="file" accept="image/*" required className="mt-3 w-full text-xs text-zinc-400 file:mr-2 file:rounded-md file:border-0 file:bg-white/10 file:px-2 file:py-1.5 file:text-xs file:text-zinc-200" />
              </label>
              {submitError && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">{submitError}</p>}
              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                <button type="button" disabled={isSubmitting} onClick={() => setIsCreateOpen(false)} className="h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-zinc-300 transition hover:bg-white/5 disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-violet-400 px-5 text-sm font-semibold text-zinc-950 transition hover:bg-violet-300 disabled:cursor-wait disabled:opacity-60">
                  {isSubmitting ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-900/30 border-t-zinc-900" /> Uploading…</> : <><Plus className="h-4 w-4" /> Create album</>}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {albumToDelete && (
        <DeleteConfirmationDialog
          key={albumToDelete._id}
          itemType="album"
          itemName={albumToDelete.title}
          warning={`This will permanently delete this album and all ${albumToDelete.songs.length} ${albumToDelete.songs.length === 1 ? 'song' : 'songs'} in it.`}
          error={deleteError}
          isDeleting={isDeleting}
          onClose={() => {
            if (!isDeleting) setAlbumToDelete(null);
          }}
          onConfirm={handleDeleteAlbum}
        />
      )}
    </section>
  );
};

export default AlbumsTabContent;
