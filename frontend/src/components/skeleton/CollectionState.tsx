import { AlertCircle, ArrowRight, Disc3, Music2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import SignInOAuthButtons from '@/components/SignInOAuthButtons';

type CollectionStateProps = {
    state: 'loading' | 'signed-out' | 'error' | 'empty';
    error?: string | null;
    onRetry: () => void;
};

const CollectionState = ({ state, error, onRetry }: CollectionStateProps) => {
    if (state === 'loading') {
        return (
            <div role="status" className="flex min-h-52 items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                <Disc3 className="size-5 animate-spin text-emerald-300" />
                Finding your next favorite...
            </div>
        );
    }

    if (state === 'signed-out') {
        return (
            <div className="rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-emerald-200">
                    <Music2 className="size-5" />
                </div>
                <h2 className="font-medium">Sign in to listen</h2>
                <p className="mt-2 text-sm text-zinc-500">Your music is ready when you are.</p>
                <div className="mt-5 flex justify-center [&_button]:h-10 [&_button]:rounded-full [&_button]:px-5 [&_button]:text-sm">
                    <SignInOAuthButtons />
                </div>
            </div>
        );
    }

    if (state === 'error') {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-6 py-10 text-center">
                <AlertCircle className="size-6 text-red-300" />
                <p className="text-sm text-zinc-300">{error}</p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="rounded-full border border-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/[0.06]"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
            <p className="font-medium">Nothing in the mix just yet</p>
            <p className="mt-2 text-sm text-zinc-500">Check back soon for something new to play.</p>
            <Link to="/discover" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-200 hover:text-emerald-100">
                Explore other collections
                <ArrowRight className="size-4" />
            </Link>
        </div>
    );
};

export default CollectionState;
