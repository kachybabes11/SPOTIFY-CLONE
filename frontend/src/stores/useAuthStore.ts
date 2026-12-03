import { axiosInstance } from "@/lib/axios";
import axios from "axios";
import {create} from "zustand";

interface AuthStore {
    isAdmin: boolean;
    isLoading: boolean;
    error: string | null;

    checkAdminStatus: () => Promise<void>;
    reset: () => void;
}

let adminStatusRequestId = 0;

export const useAuthStore = create<AuthStore>((set) => ({
    isAdmin: false,
    isLoading: false,
    error: null,

    checkAdminStatus: async () => {
        const requestId = ++adminStatusRequestId;
        set({ isAdmin: false, isLoading: true, error: null });
        try {
            const response = await axiosInstance.get<{ isAdmin: boolean }>("/admin/check");
            if (requestId === adminStatusRequestId) {
                set({ isAdmin: response.data.isAdmin });
            }
        } catch (error) {
            console.error("Error checking admin status:", error);
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message ?? error.message
                : error instanceof Error
                    ? error.message
                    : "Could not check admin status.";
            if (requestId === adminStatusRequestId) {
                set({ isAdmin: false, error: message });
            }
        } finally {
            if (requestId === adminStatusRequestId) {
                set({ isLoading: false });
            }
        }
    },
    reset: () => {
        adminStatusRequestId += 1;
        set({ isAdmin: false, isLoading: false, error: null });
    }
}));
