import { useAuth } from '@clerk/react';
import { AlertCircle, Headphones, Music2, Radio, Users } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useChatStore } from '@/stores/useChatStore';
import type { ActivityUser } from '@/types';

const ActivitySideBar = () => {
    const { isLoaded, isSignedIn, userId } = useAuth();
    const users = useChatStore((state) => state.users);
    const onlineUsers = useChatStore((state) => state.onlineUsers);
    const userActivities = useChatStore((state) => state.userActivities);
    const isLoading = useChatStore((state) => state.isLoading);
    const hasFetchedActivity = useChatStore((state) => state.hasFetchedActivity);
    const error = useChatStore((state) => state.error);
    const fetchActivityUsers = useChatStore((state) => state.fetchActivityUsers);
    const onlineCircleCount = users.filter((user) => onlineUsers.has(user.clerkId) && user.clerkId !== userId).length;

    useEffect(() => {
        if (isLoaded && isSignedIn) void fetchActivityUsers();
    }, [fetchActivityUsers, isLoaded, isSignedIn]);

    const circle = useMemo(
        () => users
            .filter((person) => onlineUsers.has(person.clerkId) && person.clerkId !== userId)
            .sort((a, b) => a.fullName.localeCompare(b.fullName)),
        [onlineUsers, userId, users],
    );

    if (!isLoaded || (isSignedIn && (isLoading || !hasFetchedActivity))) {
        return (
            <aside role="status" aria-label="Loading listening circle" className="h-full min-h-0 animate-pulse overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0d100e] p-5">
                <div className="border-b border-white/[0.06] pb-5">
                    <div className="h-2.5 w-20 rounded-full bg-white/[0.08]" />
                    <div className="mt-3 h-5 w-36 rounded-md bg-white/[0.08]" />
                </div>
                <div className="space-y-5 pt-6">
                    {[0, 1, 2, 3].map((item) => (
                        <div key={item} className="flex items-center gap-3">
                            <div className="size-10 shrink-0 rounded-full bg-white/[0.07]" />
                            <div className="min-w-0 flex-1 space-y-2">
                                <div className="h-3 w-3/5 rounded-full bg-white/[0.08]" />
                                <div className="h-2.5 w-4/5 rounded-full bg-white/[0.05]" />
                            </div>
                        </div>
                    ))}
                </div>
            </aside>
        );
    }

    return (
        <aside className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0d100e]">
            <header className="flex items-center justify-between border-b border-white/[0.06] px-5 py-5">
                <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-300/75">Your circle</p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight text-white">Listening now</h2>
                </div>
                <span className="grid size-9 place-items-center rounded-xl border border-white/[0.06] bg-white/[0.025] text-zinc-400">
                    <Headphones className="size-4" />
                </span>
            </header>

            <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-2">
                    <span className="relative grid size-2 place-items-center">
                        {onlineCircleCount > 0 && <span className="absolute size-2 animate-ping rounded-full bg-emerald-300/40" />}
                        <span className={`relative size-1.5 rounded-full ${onlineCircleCount > 0 ? 'bg-emerald-300' : 'bg-zinc-600'}`} />
                    </span>
                    <p className="text-xs text-zinc-400">{onlineCircleCount} online</p>
                </div>
                <Radio className="size-3.5 text-zinc-600" />
            </div>

            {!isSignedIn ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                    <Users className="size-6 text-zinc-600" />
                    <p className="mt-3 text-sm font-medium text-zinc-300">Sign in to see friends</p>
                </div>
            ) : error ? (
                <div className="m-4 rounded-xl border border-red-300/10 bg-red-300/[0.04] p-4">
                    <AlertCircle className="size-4 text-red-300" />
                    <p role="alert" className="mt-2 text-xs leading-5 text-zinc-300">{error}</p>
                    <button
                        type="button"
                        onClick={() => void fetchActivityUsers()}
                        className="mt-3 text-xs font-medium text-emerald-200 transition hover:text-emerald-100"
                    >
                        Try again
                    </button>
                </div>
            ) : circle.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                    <span className="grid size-12 place-items-center rounded-2xl border border-white/[0.06] bg-white/[0.025] text-zinc-500">
                        <Music2 className="size-5" />
                    </span>
                    <p className="mt-4 text-sm font-medium text-zinc-400">No one’s around</p>
                </div>
            ) : (
                <ul className="min-h-0 space-y-0.5 overflow-y-auto px-3 pb-4">
                    {circle.map((person: ActivityUser) => {
                        const activity = userActivities.get(person.clerkId);

                        return (
                            <li key={person.clerkId} className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-white/[0.035]">
                                <span className="relative shrink-0">
                                    <img
                                        src={person.imageUrl}
                                        alt=""
                                        className="size-10 rounded-full border border-white/10 object-cover"
                                    />
                                    <span
                                        className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0d100e]"
                                        aria-label="Online"
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-xs font-medium text-zinc-200">{person.fullName}</span>
                                    {activity ? (
                                        <span className="mt-1 flex min-w-0 items-center gap-1.5 text-[10px] text-emerald-200/80">
                                            <Music2 className="size-3 shrink-0" />
                                            <span className="truncate">{activity.title} · {activity.artist}</span>
                                        </span>
                                    ) : (
                                        <span className="mt-1 block text-[10px] text-zinc-600">Not listening</span>
                                    )}
                                </span>
                                {activity?.imageUrl && (
                                    <img
                                        src={activity.imageUrl}
                                        alt=""
                                        className="size-9 shrink-0 rounded-lg border border-white/[0.08] object-cover"
                                    />
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </aside>
    );
};

export default ActivitySideBar;
