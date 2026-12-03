export interface Song {
  _id: string;
  title: string;
  artist: string;
  albumId: string | null;
  audioUrl: string;
  imageUrl: string;
  duration: number;
  isMadeForYou?: boolean;
  playCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Album {
  _id: string;
  title: string;
  artist: string;
  releaseYear: number;
  imageUrl: string;
  songs: Song[] | string[];
  createdAt: Date;
}

export interface Stats {
  totalSongs: number;
  totalAlbums: number;
  totalArtists: number;
  totalUsers: number;
}

export interface ActivityUser {
  _id: string;
  clerkId: string;
  fullName: string;
  imageUrl: string;
  lastInteraction: string;
}

export interface ChatMessage {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export interface ListeningActivity {
  title: string;
  artist: string;
  imageUrl: string;
}