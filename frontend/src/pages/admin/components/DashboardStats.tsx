import { useEffect } from 'react';
import { Library, ListMusic, Users2 } from 'lucide-react';
import { useMusicStore } from '@/stores/useMusicStore';
import StatsCard from './StatsCard';

const DashboardStats = () => {
  const { fetchStats, isStatsLoading, stats, statsError } = useMusicStore();

  useEffect(() => {
    void fetchStats().catch((error: unknown) => {
      console.error('Could not load admin stats:', error);
    });
  }, [fetchStats]);

  const statsData = [
    {
      label: 'Total Songs',
      icon: ListMusic,
      value: stats.totalSongs.toString(),
      bgColor: 'bg-blue-500/10 ring-1 ring-blue-500/20',
      iconColor: 'text-blue-400',
    },
    {
      label: 'Total Artists',
      icon: Users2,
      value: stats.totalArtists.toString(),
      bgColor: 'bg-emerald-500/10 ring-1 ring-emerald-500/20',
      iconColor: 'text-emerald-400',
    },
    {
      label: 'Total Albums',
      icon: Library,
      value: stats.totalAlbums.toString(),
      bgColor: 'bg-violet-500/10 ring-1 ring-violet-500/20',
      iconColor: 'text-violet-400',
    },
    {
      label: 'Registered Users',
      icon: Users2,
      value: stats.totalUsers.toLocaleString(),
      bgColor: 'bg-amber-500/10 ring-1 ring-amber-500/20',
      iconColor: 'text-amber-400',
    },
  ];

  return (
    <section aria-label="Catalog statistics" className="mb-8">
      {statsError && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
          <span>Could not load dashboard statistics: {statsError}</span>
          <button
            type="button"
            onClick={() => void fetchStats().catch((error: unknown) => console.error('Could not load admin stats:', error))}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statsData.map((stat) => (
          <StatsCard
            key={stat.label}
            icon={stat.icon}
            label={stat.label}
            value={isStatsLoading || statsError ? '—' : stat.value}
            bgColor={stat.bgColor}
            iconColor={stat.iconColor}
          />
        ))}
      </div>
    </section>
  );
};

export default DashboardStats;