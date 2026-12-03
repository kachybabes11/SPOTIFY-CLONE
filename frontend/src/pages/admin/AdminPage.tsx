import { Album, LoaderCircle, Music } from 'lucide-react';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/stores/useAuthStore';
import AlbumsTabContent from './components/AlbumsTabContent';
import DashboardStats from './components/DashboardStats';
import Header from './components/Header';
import SongsTabContent from './components/SongsTabContent';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState<'songs' | 'albums'>('songs');
  const { isAdmin, isLoading, error, checkAdminStatus } = useAuthStore();
  if (isLoading) {
    return (
      <div role="status" className="flex min-h-screen items-center justify-center gap-3 bg-[#0b0b0f] text-zinc-200">
        <LoaderCircle className="size-5 animate-spin text-emerald-300" />
        Verifying admin access...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0b0b0f] px-4 text-center text-zinc-200">
        <p role="alert" className="max-w-md text-sm text-rose-200">
          Admin access could not be verified: {error}
        </p>
        <button
          type="button"
          onClick={() => void checkAdminStatus()}
          className="rounded-full border border-white/10 px-4 py-2 text-sm font-medium transition hover:bg-white/[0.06]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0b0f] text-zinc-200">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.2),transparent_35%),linear-gradient(to_bottom,_#111827_0%,_#0b0b0f_40%,_#000_100%)] px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Header />
        <DashboardStats />

        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            if (value === 'songs' || value === 'albums') setActiveTab(value);
          }}
          className="space-y-6"
        >
          <TabsList className="inline-flex h-12 rounded-xl border border-white/10 bg-zinc-900/80 p-1 shadow-lg shadow-black/20">
            <TabsTrigger
              value="songs"
              className="rounded-lg data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-300"
            >
              <Music className="mr-2 size-4" />
              Songs
            </TabsTrigger>
            <TabsTrigger
              value="albums"
              className="rounded-lg data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-300"
            >
              <Album className="mr-2 size-4" />
              Albums
            </TabsTrigger>
          </TabsList>

          <TabsContent value="songs">
            {activeTab === 'songs' && <SongsTabContent />}
          </TabsContent>

          <TabsContent value="albums">
            {activeTab === 'albums' && <AlbumsTabContent />}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPage;
