import { Sparkles, TrendingUp, WandSparkles } from 'lucide-react';
import { useMusicStore } from '@/stores/useMusicStore';

export type CollectionKind = 'featured' | 'trending' | 'made-for-you';

export const collectionDetails = {
    featured: {
        eyebrow: 'Hand-picked for the moment',
        title: 'Featured',
        description: 'A few standout tracks to set the tone for whatever comes next.',
        songsKey: 'featuredSongs',
        icon: Sparkles,
        accent: 'from-emerald-300/20 via-emerald-300/[0.04] to-transparent',
        tag: 'In the spotlight',
    },
    trending: {
        eyebrow: 'What everyone is playing',
        title: 'Trending',
        description: 'The tracks finding their way into repeat right now.',
        songsKey: 'trendingSongs',
        icon: TrendingUp,
        accent: 'from-orange-300/20 via-rose-300/[0.04] to-transparent',
        tag: 'On repeat',
    },
    'made-for-you': {
        eyebrow: 'Picked with you in mind',
        title: 'Made for you',
        description: 'A personal-feeling mix of tracks waiting for your next listening session.',
        songsKey: 'madeForYouSongs',
        icon: WandSparkles,
        accent: 'from-violet-300/20 via-fuchsia-300/[0.04] to-transparent',
        tag: 'Your mix',
    },
} as const;

export const getCollectionFetcher = (kind: CollectionKind) => (state: ReturnType<typeof useMusicStore.getState>) => {
    switch (kind) {
        case 'featured':
            return state.fetchFeaturedSongs;
        case 'trending':
            return state.fetchTrendingSongs;
        case 'made-for-you':
            return state.fetchMadeForYouSongs;
    }
};
