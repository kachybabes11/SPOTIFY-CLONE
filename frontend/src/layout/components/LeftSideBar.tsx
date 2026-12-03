import { Compass, Flame, Home, Library, MessageCircle, Music2, Search, Sparkles, WandSparkles } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

const linkClassName = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
        isActive
            ? 'bg-emerald-300/[0.09] text-emerald-200'
            : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
    }`;

const LeftSideBar = () => {
    return (
        <aside className="flex h-full flex-col rounded-2xl border border-white/[0.06] bg-[#0d100e] px-4 py-5">
            <Link to="/" className="mb-10 flex items-center gap-3 px-2" aria-label="Soundwave home">
                <span className="grid size-10 place-items-center rounded-xl bg-emerald-300 text-zinc-950">
                    <Music2 className="size-5" />
                </span>
                <span className="text-lg font-semibold tracking-tight text-white">soundwave</span>
            </Link>

            <nav aria-label="Essentials">
                <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-600">Menu</p>
                <ul className="space-y-1">
                    <li>
                        <NavLink to="/" end className={linkClassName}>
                            <Home className="size-[18px]" />
                            Home
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/discover" className={linkClassName}>
                            <Compass className="size-[18px]" />
                            Discover
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/search" className={linkClassName}>
                            <Search className="size-[18px]" />
                            Search
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/chat" className={linkClassName}>
                            <MessageCircle className="size-[18px]" />
                            Messages
                        </NavLink>
                    </li>
                </ul>

                <p className="mb-2 mt-8 px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-600">Your sound</p>
                <ul className="space-y-1">
                    <li>
                        <NavLink to="/featured" className={linkClassName}>
                            <Sparkles className="size-[18px]" />
                            Featured
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/trending" className={linkClassName}>
                            <Flame className="size-[18px]" />
                            Trending
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/made-for-you" className={linkClassName}>
                            <WandSparkles className="size-[18px]" />
                            Made for you
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/library" className={linkClassName}>
                            <Library className="size-[18px]" />
                            Your library
                        </NavLink>
                    </li>
                </ul>
            </nav>
        </aside>
    );
};

export default LeftSideBar;
