import { Card, CardContent } from '@/components/ui/card';
import { axiosInstance } from '@/lib/axios';
import { useAuth, useUser } from '@clerk/react';
import { Loader } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthCallbackPage = () => {
    const { isLoaded, user } = useUser();
    const { getToken } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (!isLoaded) return;
        if (!user) {
            navigate('/', { replace: true });
            return;
        }

        const syncUser = async () => {
            try {
                const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')
                    || user.username
                    || user.primaryEmailAddress?.emailAddress
                    || 'Listener';

                const token = await getToken();
                if (!token) throw new Error('No Clerk session token is available');

                await axiosInstance.post(
                    '/auth/callback',
                    { fullName, imageUrl: user.imageUrl },
                    { headers: { Authorization: `Bearer ${token}` } },
                );
                navigate('/', { replace: true });
            } catch (error) {
                console.error('Error saving user after sign-in:', error);
                setError('We could not save your account. Check your connection and try again.');
            }
        };

        void syncUser();
    }, [getToken, isLoaded, user, navigate, retryCount]);

    return (
        <div className="flex h-screen w-full items-center justify-center bg-black">
            <Card className="w-[90%] max-w-md border-zinc-800 bg-zinc-900">
                <CardContent className="flex flex-col items-center gap-4 pt-6">
                    {error ? (
                        <>
                            <h3 className="text-center text-xl font-bold text-zinc-100">Could not save your account</h3>
                            <p className="text-center text-sm text-zinc-400">{error}</p>
                            <button
                                type="button"
                                className="rounded-md bg-emerald-500 px-4 py-2 font-medium text-black"
                                onClick={() => {
                                    setError(null);
                                    setRetryCount((count) => count + 1);
                                }}
                            >
                                Try again
                            </button>
                        </>
                    ) : (
                        <>
                            <Loader className="size-8 animate-spin text-emerald-500" />
                            <h3 className="text-xl font-bold text-zinc-400">Logging you in</h3>
                            <p className="text-sm text-zinc-400">Saving your account...</p>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default AuthCallbackPage;
