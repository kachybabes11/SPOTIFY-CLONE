import { axiosInstance } from '@/lib/axios';
import type { ActivityUser, ChatMessage, ListeningActivity } from '@/types';
import axios from 'axios';
import { io, type Socket } from 'socket.io-client';
import { create } from 'zustand';

type ChatContact = Omit<ActivityUser, 'lastInteraction'> & { lastInteraction?: string };

interface ChatStore {
    users: ActivityUser[];
    chatUsers: ChatContact[];
    messages: ChatMessage[];
    isLoading: boolean;
    isLoadingChatUsers: boolean;
    isLoadingMessages: boolean;
    hasFetchedActivity: boolean;
    selectedUser: string | null;
    socket: Socket;
    isConnected: boolean;
    userActivities: Map<string, ListeningActivity | null>;
    onlineUsers: Set<string>;
    error: string | null;
    chatUsersError: string | null;
    messageError: string | null;
    socketError: string | null;

    fetchActivityUsers: () => Promise<void>;
    fetchChatUsers: () => Promise<void>;
    initSocket: (userId: string) => void;
    disconnectSocket: () => void;
    setSelectedUser: (userId: string | null) => void;
    sendMessage: (recipientId: string, senderId: string, content: string) => boolean;
    fetchMessages: (friendId: string) => Promise<void>;
    updateListeningActivity: (activity: ListeningActivity | null) => void;
}

const socketUrl = import.meta.env.VITE_API_BASE_URL
    ? new URL(import.meta.env.VITE_API_BASE_URL).origin
    : 'http://localhost:3000';

const socket = io(socketUrl, {
    autoConnect: false,
    withCredentials: true,
});

const getErrorMessage = (error: unknown, fallback: string) =>
    axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? error.message
        : error instanceof Error
            ? error.message
            : fallback;

export const useChatStore = create<ChatStore>((set, get) => ({
    users: [],
    chatUsers: [],
    messages: [],
    hasFetchedActivity: false,
    isLoading: false,
    isLoadingChatUsers: false,
    isLoadingMessages: false,
    selectedUser: null,
    socket,
    isConnected: false,
    userActivities: new Map(),
    onlineUsers: new Set(),
    error: null,
    chatUsersError: null,
    messageError: null,
    socketError: null,

    fetchActivityUsers: async () => {
        set({ isLoading: true, hasFetchedActivity: false, error: null });
        try {
            const response = await axiosInstance.get<ActivityUser[]>('/users/activity');
            set({ users: response.data });
        } catch (error) {
            console.error('Error fetching friends activity:', error);
            set({ error: getErrorMessage(error, 'Friends activity could not be loaded.') });
        } finally {
            set({ isLoading: false, hasFetchedActivity: true });
        }
    },

    fetchChatUsers: async () => {
        set({ isLoadingChatUsers: true, chatUsersError: null });
        try {
            const response = await axiosInstance.get<ChatContact[]>('/users');
            set({ chatUsers: response.data });
        } catch (error) {
            console.error('Error fetching chat contacts:', error);
            set({ chatUsersError: getErrorMessage(error, 'Listeners could not be loaded.') });
        } finally {
            set({ isLoadingChatUsers: false });
        }
    },

    initSocket: (userId) => {
        if (socket.auth && typeof socket.auth === 'object' && 'userId' in socket.auth
            && socket.auth.userId === userId && (socket.connected || socket.active)) {
            return;
        }

        socket.disconnect();
        socket.removeAllListeners();
        socket.auth = { userId };

        socket.on('connect', () => {
            set({ isConnected: false, socketError: null });
            socket.emit('user_connected', userId);
        });

        socket.on('disconnect', () => {
            set({
                isConnected: false,
                onlineUsers: new Set(),
                userActivities: new Map(),
            });
        });

        socket.on('connect_error', (error: Error) => {
            set({ isConnected: false, socketError: error.message });
        });

        socket.on('presence_ready', () => {
            set({ isConnected: true, socketError: null });
        });

        socket.on('presence_error', (message: string) => {
            set({ isConnected: false, socketError: message });
        });

        socket.on('users_online', (users: string[]) => {
            set({ onlineUsers: new Set(users) });
        });

        socket.on('user_activities', (activities: { userId: string; activity: ListeningActivity | null }[]) => {
            set({ userActivities: new Map(activities.map(({ userId: id, activity }) => [id, activity])) });
        });

        socket.on('user_connected', (connectedUserId: string) => {
            set((state) => ({
                onlineUsers: new Set([...state.onlineUsers, connectedUserId]),
            }));
        });

        socket.on('user_disconnected', (disconnectedUserId: string) => {
            set((state) => {
                const onlineUsers = new Set(state.onlineUsers);
                onlineUsers.delete(disconnectedUserId);
                return { onlineUsers };
            });
        });

        const appendMessage = (message: ChatMessage) => {
            set((state) => {
                const contactId = message.senderId === userId ? message.receiverId : message.senderId;
                const contact = state.chatUsers.find((user) => user.clerkId === contactId)
                    ?? state.users.find((user) => user.clerkId === contactId);
                const users = contact
                    ? [
                        { ...contact, lastInteraction: message.createdAt },
                        ...state.users.filter((user) => user.clerkId !== contactId),
                    ]
                    : state.users;
                const isCurrentConversation = contactId === state.selectedUser;
                const isDuplicate = state.messages.some((existing) => existing._id === message._id);

                return {
                    users,
                    ...(isCurrentConversation && !isDuplicate
                        ? { messages: [...state.messages, message], messageError: null }
                        : {}),
                };
            });
        };

        socket.on('receive_message', appendMessage);
        socket.on('message_sent', appendMessage);

        socket.on('message_error', (message: string) => {
            set({ messageError: message });
        });

        socket.on('activity_updated', ({ userId: updatedUserId, activity }: { userId: string; activity: ListeningActivity | null }) => {
            set((state) => {
                const userActivities = new Map(state.userActivities);
                userActivities.set(updatedUserId, activity);
                return { userActivities };
            });
        });

        set({ socket, socketError: null });
        socket.connect();
    },

    disconnectSocket: () => {
        socket.disconnect();
        set({
            isConnected: false,
            onlineUsers: new Set(),
            userActivities: new Map(),
        });
    },

    setSelectedUser: (userId) => {
        if (get().selectedUser === userId) return;
        set({ selectedUser: userId, messages: [], messageError: null });
    },

    fetchMessages: async (friendId) => {
        set({ isLoadingMessages: true, messageError: null });
        try {
            const response = await axiosInstance.get<ChatMessage[]>(`/users/messages/${encodeURIComponent(friendId)}`);
            if (get().selectedUser === friendId) set({ messages: response.data });
        } catch (error) {
            console.error('Error fetching messages:', error);
            if (get().selectedUser === friendId) {
                set({ messageError: getErrorMessage(error, 'Messages could not be loaded.') });
            }
        } finally {
            if (get().selectedUser === friendId) set({ isLoadingMessages: false });
        }
    },

    sendMessage: (recipientId, senderId, content) => {
        if (!content.trim() || !socket.connected) {
            if (!socket.connected) set({ socketError: 'Cannot send a message while disconnected.' });
            return false;
        }

        socket.emit('send_message', { recipientId, senderId, content: content.trim() });
        set({ socketError: null, messageError: null });
        return true;
    },

    updateListeningActivity: (activity) => {
        const { isConnected } = get();
        const auth = socket.auth;
        if (!isConnected || !auth || typeof auth !== 'object' || !('userId' in auth)) return;
        socket.emit('update_activity', { userId: auth.userId, activity });
    },
}));
