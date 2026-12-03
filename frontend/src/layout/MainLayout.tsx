import { Outlet } from 'react-router-dom';
import NowPlayingBar from '@/components/NowPlayingBar';
import AudioPlayer from './AudioPlayer';
import { useAuth } from '@clerk/react';
import { useEffect } from 'react';
import LeftSideBar from './components/LeftSideBar';
import ActivitySideBar from './components/ActivitySideBar';
import { useChatStore } from '@/stores/useChatStore';
import { usePlayerStore } from '@/stores/usePlayerStore';

const MainLayout = () => {
    const { userId, isSignedIn } = useAuth();
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const isConnected = useChatStore((state) => state.isConnected);
    const updateListeningActivity = useChatStore((state) => state.updateListeningActivity);

    useEffect(() => {
        if (!isSignedIn || !userId || !isConnected) return;
        updateListeningActivity(
            currentSong && isPlaying
                ? { title: currentSong.title, artist: currentSong.artist, imageUrl: currentSong.imageUrl }
                : null,
        );
    }, [currentSong, isConnected, isPlaying, isSignedIn, updateListeningActivity, userId]);

    return (
      <div className="grid h-dvh grid-cols-1 grid-rows-1 overflow-hidden bg-[#080a09] p-3 text-white md:grid-cols-[248px_minmax(0,1fr)] md:gap-3 xl:grid-cols-[248px_minmax(0,1fr)_260px]">
        <div className="hidden min-h-0 md:block">
          <LeftSideBar />
        </div>
        <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain rounded-2xl border border-white/[0.06] bg-[#0b0e0c]">
          <Outlet />
        </div>
        <AudioPlayer />
        <NowPlayingBar />
        <div className="hidden min-h-0 xl:block">
          <ActivitySideBar />
        </div>
      </div>
    );
};

export default MainLayout;
