import { useAuth, SignOutButton, useUser } from '@clerk/react';
import { LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import SignInOAuthButtons from './SignInOAuthButtons';
import { useAuthStore } from '@/stores/useAuthStore';

const Topbar = () => {
    const {isAdmin} = useAuthStore();
    const { isLoaded, isSignedIn } = useAuth();
    const { user } = useUser();

    return (
        <header className="sticky top-0 z-10 border-b border-white/[0.06] bg-[#090b0a]/85 backdrop-blur-xl">
            <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-4 px-5 sm:px-8 lg:px-10">
                <div className="ml-auto flex shrink-0 items-center gap-3">
                    {isAdmin && (
                        <Link to="/admin" className="hidden items-center gap-2 text-sm text-zinc-300 transition hover:text-emerald-300 sm:flex">
                            <LayoutDashboard className="size-4" />
                            Dashboard
                        </Link>
                    )}
                    {isLoaded && isSignedIn ? (
                        <div className="flex items-center gap-3">
                            {user?.imageUrl && (
                                <img src={user.imageUrl} alt="" className="size-8 rounded-full border border-white/10 object-cover" />
                            )}
                            <SignOutButton>
                                <button type="button" className="hidden text-sm text-zinc-400 transition hover:text-white sm:block">
                                    Sign out
                                </button>
                            </SignOutButton>
                        </div>
                    ) : isLoaded ? (
                        <div className="[&_button]:h-9 [&_button]:rounded-full [&_button]:px-4 [&_button]:text-xs">
                            <SignInOAuthButtons />
                        </div>
                    ) : (
                        <span className="size-8 animate-pulse rounded-full bg-white/[0.06]" />
                    )}
                </div>
            </div>
        </header>
    );
};

export default Topbar;
