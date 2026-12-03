import { axiosInstance } from '@/lib/axios';
import { useChatStore } from '@/stores/useChatStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAuth } from '@clerk/react';
import { Loader } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

const updateApiToken = (token: string | null) => {
    if (token) axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    else delete axiosInstance.defaults.headers.common['Authorization'];
};

const AuthProvider = ({ children }: { children: ReactNode }) => {
    const { getToken, isLoaded, isSignedIn, userId } = useAuth();
    const [loading, setLoading] = useState(true);
    const checkAdminStatus = useAuthStore((state) => state.checkAdminStatus);
    const resetAuth = useAuthStore((state) => state.reset);
    const initSocket = useChatStore((state) => state.initSocket);
    const disconnectSocket = useChatStore((state) => state.disconnectSocket);

    useEffect(() => {
        if (!isLoaded) return;

        let cancelled = false;

        const initAuth = async () => {
            setLoading(true);
            try {
                const token = isSignedIn ? await getToken() : null;
                if (cancelled) return;
                updateApiToken(token);
                if (token) {
                    await checkAdminStatus();
                } else {
                    resetAuth();
                }
            } catch (error) {
                console.error('Error initializing authentication:', error);
                if (!cancelled) {
                    updateApiToken(null);
                    resetAuth();
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        void initAuth();
        return () => {
            cancelled = true;
        };
    }, [checkAdminStatus, getToken, isLoaded, isSignedIn, resetAuth, userId]);

    useEffect(() => {
        if (!isLoaded) return;
        if (!isSignedIn || !userId) {
            disconnectSocket();
            return;
        }

        initSocket(userId);
        return disconnectSocket;
    }, [disconnectSocket, initSocket, isLoaded, isSignedIn, userId]);

    if (loading) {
        return <div className="h-screen w-full flex items-center justify-center">
            <Loader className="h-12 w-12 animate-spin text-emerald-400" />
            </div>;
    }
    return <>{children}</>;
}

export default AuthProvider;
