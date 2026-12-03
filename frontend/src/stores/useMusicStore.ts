import { axiosInstance } from '@/lib/axios';
import type { Album, Song, Stats } from '@/types';
import { create } from 'zustand';

interface SavedLibrary {
    songs: Song[];
    albums: Album[];
}

interface MusicStore {
    albums: Album[];
    currentAlbum: Album | null;
    currentSong: Song | null;
    madeForYouSongs: Song[];
    featuredSongs: Song[];
    trendingSongs: Song[];
    stats: Stats;
    isStatsLoading: boolean;
    statsError: string | null;
    isAlbumsLoading: boolean;
    isAlbumLoading: boolean;
    isSongLoading: boolean;
    isLibraryLoading: boolean;
    collectionLoading: Record<MusicCollectionKind, boolean>;
    isSavingItem: boolean;
    error: string | null;
    savedSongs: Song[];
    savedAlbums: Album[];
    fetchAlbums: () => Promise<void>;
    fetchAlbumById: (albumId: string) => Promise<void>;
    fetchFeaturedSongs: (token: string) => Promise<void>;
    fetchMadeForYouSongs: (token: string) => Promise<void>;
    fetchTrendingSongs: (token: string) => Promise<void>;
    fetchSongById: (songId: string) => Promise<void>;
    fetchSavedLibrary: () => Promise<void>;
    fetchStats: () => Promise<void>;
    fetchSongs: () => Promise<void>;
    saveSong: (songId: string) => Promise<void>;
    removeSavedSong: (songId: string) => Promise<void>;
    saveAlbum: (albumId: string) => Promise<void>;
    removeSavedAlbum: (albumId: string) => Promise<void>;
}

export type MusicCollectionKind = 'featured' | 'trending' | 'made-for-you';

let statsRequestId = 0;

const applySavedLibrary = (set: (state: Partial<MusicStore>) => void, library: SavedLibrary) => {
    set({ savedSongs: library.songs, savedAlbums: library.albums });
};

const fetchSongCollection = async (
    set: (state: Partial<MusicStore>) => void,
    get: () => MusicStore,
    path: string,
    token: string,
    collection: MusicCollectionKind,
) => {
    set({
        collectionLoading: { ...get().collectionLoading, [collection]: true },
        error: null,
    });
    try {
        const { data } = await axiosInstance.get<Song[]>(path, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data;
    } catch (error: unknown) {
        set({ error: error instanceof Error ? error.message : 'Could not load these songs.' });
        throw error;
    } finally {
        set({
            collectionLoading: { ...get().collectionLoading, [collection]: false },
        });
    }
};

export const useMusicStore = create<MusicStore>((set, get) => ({
    albums: [],
    currentAlbum: null,
    currentSong: null,
    madeForYouSongs: [],
    featuredSongs: [],
    trendingSongs: [],
    stats: {
        totalSongs: 0,
        totalAlbums: 0,
        totalArtists: 0,
        totalUsers: 0,
    },
    isStatsLoading: false,
    statsError: null,
    isAlbumsLoading: false,
    isAlbumLoading: false,
    isSongLoading: false,
    isLibraryLoading: false,
    collectionLoading: {
        featured: false,
        trending: false,
        'made-for-you': false,
    },
    isSavingItem: false,
    error: null,
    savedSongs: [],
    savedAlbums: [],

    fetchSongs: async () => {
        set({ isLibraryLoading: true, error: null });
        try{
            const { data } = await axiosInstance.get<Song[]>('/songs');
            set({ savedSongs: data });
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not load songs.' });
            throw error;
        } finally {
            set({ isLibraryLoading: false });
        }
    },
    fetchAlbums: async () => {
        set({ isAlbumsLoading: true, error: null });
        try {
            const { data } = await axiosInstance.get<Album[]>('/albums');
            set({ albums: data });
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not load albums.' });
            throw error;
        } finally {
            set({ isAlbumsLoading: false });
        }
    },

    fetchAlbumById: async (albumId) => {
        set({ isAlbumLoading: true, currentAlbum: null, error: null });
        try {
            const { data } = await axiosInstance.get<Album>(`/albums/${albumId}`);
            set({ currentAlbum: data });
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not load this album.' });
            throw error;
        } finally {
            set({ isAlbumLoading: false });
        }
    },

    fetchFeaturedSongs: async (token) => {
        const songs = await fetchSongCollection(set, get, '/songs/featured', token, 'featured');
        set({ featuredSongs: songs });
    },

    fetchMadeForYouSongs: async (token) => {
        const songs = await fetchSongCollection(set, get, '/songs/made-for-you', token, 'made-for-you');
        set({ madeForYouSongs: songs });
    },

    fetchTrendingSongs: async (token) => {
        const songs = await fetchSongCollection(set, get, '/songs/trending', token, 'trending');
        set({ trendingSongs: songs });
    },

    fetchSongById: async (songId) => {
        set({ isSongLoading: true, currentSong: null, error: null });
        try {
            const { data } = await axiosInstance.get<Song>(`/songs/${songId}`);
            set({ currentSong: data });
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not load this song.' });
            throw error;
        } finally {
            set({ isSongLoading: false });
        }
    },

    fetchSavedLibrary: async () => {
        set({ isLibraryLoading: true, error: null, savedSongs: [], savedAlbums: [] });
        try {
            const { data } = await axiosInstance.get<SavedLibrary>('/users/library');
            applySavedLibrary(set, data);
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not load your library.' });
            throw error;
        } finally {
            set({ isLibraryLoading: false });
        }
    },
    fetchStats: async () => {
        const requestId = ++statsRequestId;
        set({ isStatsLoading: true, statsError: null });
        try {
            const { data } = await axiosInstance.get<Stats>('/stats');
            if (requestId === statsRequestId) {
                set({ stats: data });
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Could not load stats.';
            if (requestId === statsRequestId) {
                set({ statsError: message });
            }
            throw error;
        } finally {
            if (requestId === statsRequestId) {
                set({ isStatsLoading: false });
            }
        }
    },

    saveSong: async (songId) => {
        set({ isSavingItem: true, error: null });
        try {
            const { data } = await axiosInstance.put<SavedLibrary>(`/users/library/songs/${songId}`);
            applySavedLibrary(set, data);
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not save this song.' });
            throw error;
        } finally {
            set({ isSavingItem: false });
        }
    },

    removeSavedSong: async (songId) => {
        set({ isSavingItem: true, error: null });
        try {
            const { data } = await axiosInstance.delete<SavedLibrary>(`/users/library/songs/${songId}`);
            applySavedLibrary(set, data);
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not remove this song.' });
            throw error;
        } finally {
            set({ isSavingItem: false });
        }
    },

    saveAlbum: async (albumId) => {
        set({ isSavingItem: true, error: null });
        try {
            const { data } = await axiosInstance.put<SavedLibrary>(`/users/library/albums/${albumId}`);
            applySavedLibrary(set, data);
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not save this album.' });
            throw error;
        } finally {
            set({ isSavingItem: false });
        }
    },

    removeSavedAlbum: async (albumId) => {
        set({ isSavingItem: true, error: null });
        try {
            const { data } = await axiosInstance.delete<SavedLibrary>(`/users/library/albums/${albumId}`);
            applySavedLibrary(set, data);
        } catch (error: unknown) {
            set({ error: error instanceof Error ? error.message : 'Could not remove this album.' });
            throw error;
        } finally {
            set({ isSavingItem: false });
        }
    },
}));
