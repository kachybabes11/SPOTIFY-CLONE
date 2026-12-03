import { useAuth } from '@clerk/react';
import {
    ArrowDown,
    ArrowUpRight,
    Headphones,
    LoaderCircle,
    MessageCircle,
    Radio,
    Search,
    Send,
    Sparkles,
    Wifi,
    WifiOff,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useChatStore } from '@/stores/useChatStore';
import type { ActivityUser, ChatMessage } from '@/types';

type ChatContact = Omit<ActivityUser, 'lastInteraction'> & { lastInteraction?: string };

const formatMessageTime = (date: string) =>
    new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(date));

const formatLastSeen = (date: string) => {
    const timestamp = new Date(date).getTime();
    if (!Number.isFinite(timestamp)) return 'Ready to connect';
    const days = Math.floor((Date.now() - timestamp) / 86_400_000);
    if (days < 1) return 'Chatted today';
    if (days === 1) return 'Chatted yesterday';
    return `Chatted ${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(timestamp)}`;
};

const ChatPage = () => {
    const { isLoaded, isSignedIn, userId } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [draft, setDraft] = useState('');
    const [contactSearch, setContactSearch] = useState('');
    const messageEndRef = useRef<HTMLDivElement>(null);

    const users = useChatStore((state) => state.users);
    const chatUsers = useChatStore((state) => state.chatUsers);
    const messages = useChatStore((state) => state.messages);
    const selectedUser = useChatStore((state) => state.selectedUser);
    const onlineUsers = useChatStore((state) => state.onlineUsers);
    const isConnected = useChatStore((state) => state.isConnected);
    const isLoadingMessages = useChatStore((state) => state.isLoadingMessages);
    const isLoadingChatUsers = useChatStore((state) => state.isLoadingChatUsers);
    const chatUsersError = useChatStore((state) => state.chatUsersError);
    const socketError = useChatStore((state) => state.socketError);
    const messageError = useChatStore((state) => state.messageError);
    const fetchActivityUsers = useChatStore((state) => state.fetchActivityUsers);
    const fetchChatUsers = useChatStore((state) => state.fetchChatUsers);
    const fetchMessages = useChatStore((state) => state.fetchMessages);
    const setSelectedUser = useChatStore((state) => state.setSelectedUser);
    const sendMessage = useChatStore((state) => state.sendMessage);

    const contacts = useMemo(() => {
        const recentById = new Map(users.map((user) => [user.clerkId, user]));
        return chatUsers
            .map((user) => ({ ...user, lastInteraction: recentById.get(user.clerkId)?.lastInteraction }))
            .filter((user) => user.fullName.toLowerCase().includes(contactSearch.trim().toLowerCase()))
            .sort((a, b) => {
                const onlineDifference = Number(onlineUsers.has(b.clerkId)) - Number(onlineUsers.has(a.clerkId));
                if (onlineDifference) return onlineDifference;
                return (b.lastInteraction ?? '').localeCompare(a.lastInteraction ?? '') || a.fullName.localeCompare(b.fullName);
            });
    }, [chatUsers, contactSearch, onlineUsers, users]);

    const activeContact = selectedUser
        ? chatUsers.find((contact) => contact.clerkId === selectedUser)
            ?? users.find((contact) => contact.clerkId === selectedUser)
        : undefined;
    const isActiveContactOnline = Boolean(activeContact && onlineUsers.has(activeContact.clerkId));
    const onlineContactCount = onlineUsers.size - Number(Boolean(userId && onlineUsers.has(userId)));

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;
        void fetchActivityUsers();
        void fetchChatUsers();
    }, [fetchActivityUsers, fetchChatUsers, isLoaded, isSignedIn]);

    useEffect(() => {
        const userIdFromUrl = searchParams.get('userId');
        setSelectedUser(userIdFromUrl);
        if (userIdFromUrl) void fetchMessages(userIdFromUrl);
    }, [fetchMessages, searchParams, setSelectedUser]);

    useEffect(() => {
        messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [messages]);

    const openConversation = (contact: ChatContact) => {
        setSearchParams({ userId: contact.clerkId });
        setDraft('');
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const content = draft.trim();
        if (!content || !selectedUser || !userId) return;
        if (sendMessage(selectedUser, userId, content)) setDraft('');
    };

    if (!isLoaded) {
        return (
            <div className="grid h-full min-h-[36rem] place-items-center">
                <LoaderCircle className="size-7 animate-spin text-emerald-300" />
            </div>
        );
    }

    if (!isSignedIn) {
        return (
            <main className="relative grid h-full min-h-[36rem] place-items-center overflow-hidden px-6 text-center">
                <div className="pointer-events-none absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-emerald-400/[0.07] blur-3xl" />
                <section className="relative max-w-md">
                    <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-emerald-200/15 bg-emerald-300/[0.08] text-emerald-200">
                        <MessageCircle className="size-7" />
                    </span>
                    <p className="mt-7 text-xs font-medium uppercase tracking-[0.22em] text-emerald-200/70">Soundwave messages</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Good music is better together.</h1>
                    <p className="mt-3 text-sm leading-6 text-zinc-400">Sign in to find your people and start a conversation.</p>
                    <Link to="/" className="mt-7 inline-flex items-center gap-2 rounded-full bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-200">
                        Explore Soundwave <ArrowUpRight className="size-4" />
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className="flex h-full min-h-[38rem] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_75%_0%,rgba(16,185,129,0.07),transparent_38%)]">
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-5 sm:px-8 sm:py-7">
                <div>
                    <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-200/65">
                        <span className="size-1.5 rounded-full bg-emerald-300" />
                        Your listening circle
                    </p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Messages</h1>
                    <p className="mt-1 text-sm text-zinc-500">Share a track. Catch up. Stay in tune.</p>
                </div>
                <div className={`hidden items-center gap-2 rounded-full border px-3 py-2 text-xs sm:flex ${isConnected ? 'border-emerald-300/15 bg-emerald-300/[0.06] text-emerald-200' : 'border-white/[0.08] bg-white/[0.025] text-zinc-500'}`}>
                    {isConnected ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
                    {isConnected ? 'Connected' : 'Reconnecting'}
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
                <aside className="flex shrink-0 flex-col border-b border-white/[0.06] md:w-[17rem] md:border-b-0 md:border-r lg:w-[19rem]">
                    <div className="flex items-center justify-between px-5 pb-3 pt-4 sm:px-6">
                        <div>
                            <h2 className="text-sm font-semibold text-white">Your people</h2>
                            <p className="mt-0.5 text-xs text-zinc-500">
                                {chatUsers.length} {chatUsers.length === 1 ? 'listener' : 'listeners'}
                            </p>
                        </div>
                        <span className="flex items-center gap-1.5 rounded-full border border-emerald-300/10 bg-emerald-300/[0.05] px-2.5 py-1 text-[10px] text-emerald-200">
                            <Radio className="size-3" />
                            {onlineContactCount} online
                        </span>
                    </div>
                    <label className="mx-4 mb-3 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 focus-within:border-emerald-300/25 md:mx-5">
                        <Search className="size-4 shrink-0 text-zinc-600" />
                        <input
                            value={contactSearch}
                            onChange={(event) => setContactSearch(event.target.value)}
                            placeholder="Find a listener"
                            aria-label="Find a listener"
                            className="min-w-0 flex-1 bg-transparent text-xs text-zinc-200 outline-none placeholder:text-zinc-600"
                        />
                    </label>

                    <div className="flex min-h-0 gap-2 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto md:px-3 md:pb-4">
                        {isLoadingChatUsers && contacts.length === 0 ? (
                            <div className="flex w-full items-center justify-center py-8 text-zinc-500">
                                <LoaderCircle className="size-5 animate-spin" />
                            </div>
                        ) : chatUsersError ? (
                            <div role="alert" className="w-full rounded-xl border border-red-300/10 bg-red-300/[0.04] p-3 text-left">
                                <p className="text-xs leading-5 text-red-100">{chatUsersError}</p>
                                <button type="button" onClick={() => void fetchChatUsers()} className="mt-2 text-xs font-medium text-emerald-200 hover:text-emerald-100">
                                    Try again
                                </button>
                            </div>
                        ) : contacts.length ? contacts.map((contact) => {
                            const isOnline = onlineUsers.has(contact.clerkId);
                            const isSelected = selectedUser === contact.clerkId;
                            return (
                                <button
                                    key={contact.clerkId}
                                    type="button"
                                    onClick={() => openConversation(contact)}
                                    aria-current={isSelected ? 'true' : undefined}
                                    className={`group flex w-[15rem] shrink-0 items-center gap-3 rounded-2xl border p-3 text-left transition md:w-full ${
                                        isSelected
                                            ? 'border-emerald-300/15 bg-emerald-300/[0.08]'
                                            : 'border-transparent hover:border-white/[0.06] hover:bg-white/[0.035]'
                                    }`}
                                >
                                    <span className="relative shrink-0">
                                        <img src={contact.imageUrl} alt="" className="size-11 rounded-full border border-white/10 object-cover" />
                                        <span className={`absolute bottom-0 right-0 size-3 rounded-full ring-[3px] ring-[#0b0e0c] ${isOnline ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className={`truncate text-sm font-medium ${isSelected ? 'text-emerald-100' : 'text-zinc-200'}`}>{contact.fullName}</span>
                                            {isOnline && <span className="size-1.5 shrink-0 rounded-full bg-emerald-300" />}
                                        </span>
                                        <span className="mt-1 block truncate text-xs text-zinc-500">
                                            {isOnline ? 'Online now' : contact.lastInteraction ? formatLastSeen(contact.lastInteraction) : 'Start a conversation'}
                                        </span>
                                    </span>
                                </button>
                            );
                        }) : (
                            <p className="w-full px-3 py-6 text-center text-xs leading-5 text-zinc-500">
                                {chatUsers.length ? 'No listeners match your search.' : 'No listeners here yet. Check back soon.'}
                            </p>
                        )}
                    </div>
                </aside>

                <section className="relative flex min-h-0 flex-1 flex-col">
                    {activeContact ? (
                        <>
                            <div className="flex shrink-0 items-center gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-6">
                                <span className="relative">
                                    <img src={activeContact.imageUrl} alt="" className="size-10 rounded-full border border-white/10 object-cover" />
                                    <span className={`absolute bottom-0 right-0 size-2.5 rounded-full ring-2 ring-[#0b0e0c] ${isActiveContactOnline ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h2 className="truncate text-sm font-semibold text-white">{activeContact.fullName}</h2>
                                    <p className={`mt-0.5 text-xs ${isActiveContactOnline ? 'text-emerald-300' : 'text-zinc-500'}`}>
                                        {isActiveContactOnline ? 'Online now' : 'Around when the music is'}
                                    </p>
                                </div>
                                <span className="hidden items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.025] px-3 py-1.5 text-[10px] text-zinc-500 sm:flex">
                                    <Headphones className="size-3.5 text-emerald-200/70" />
                                    In your circle
                                </span>
                            </div>

                            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-7">
                                {isLoadingMessages ? (
                                    <div className="grid flex-1 place-items-center">
                                        <LoaderCircle className="size-6 animate-spin text-emerald-300" />
                                    </div>
                                ) : messages.length ? (
                                    <>
                                        <div className="mb-6 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.15em] text-zinc-600">
                                            <span className="h-px flex-1 bg-white/[0.05]" />
                                            Conversation
                                            <span className="h-px flex-1 bg-white/[0.05]" />
                                        </div>
                                        <div className="space-y-4">
                                            {messages.map((message: ChatMessage) => {
                                                const isMine = message.senderId === userId;
                                                return (
                                                    <div key={message._id} className={`flex items-end gap-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}>
                                                        {!isMine && (
                                                            <img src={activeContact.imageUrl} alt="" className="mb-1 size-7 shrink-0 rounded-full object-cover" />
                                                        )}
                                                        <div className={`flex max-w-[82%] flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                                                            <p className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                                                                isMine
                                                                    ? 'rounded-br-md bg-gradient-to-br from-emerald-300 to-emerald-400 text-zinc-950 shadow-[0_8px_24px_rgba(16,185,129,0.1)]'
                                                                    : 'rounded-bl-md border border-white/[0.06] bg-white/[0.045] text-zinc-100'
                                                            }`}>
                                                                {message.content}
                                                            </p>
                                                            <time className="mt-1.5 px-1 text-[10px] text-zinc-600">
                                                                {formatMessageTime(message.createdAt)}
                                                            </time>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            <div ref={messageEndRef} />
                                        </div>
                                    </>
                                ) : (
                                    <div className="grid flex-1 place-items-center py-8 text-center">
                                        <div className="max-w-xs">
                                            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-emerald-200/10 bg-emerald-300/[0.05] text-emerald-200/80">
                                                <MessageCircle className="size-6" />
                                            </span>
                                            <p className="mt-5 text-base font-medium text-zinc-200">A fresh start</p>
                                            <p className="mt-2 text-sm leading-6 text-zinc-500">
                                                Send {activeContact.fullName.split(' ')[0]} a note and get the conversation going.
                                            </p>
                                            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.025] px-3 py-1.5 text-[10px] text-zinc-500">
                                                <Sparkles className="size-3 text-emerald-200/70" />
                                                Every good connection starts somewhere
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {(messageError || socketError) && (
                                <div role="alert" className="mx-4 mb-2 flex items-center justify-between gap-3 rounded-lg border border-red-300/10 bg-red-300/[0.04] px-3 py-2 sm:mx-6">
                                    <p className="text-xs text-red-200">{messageError ?? socketError}</p>
                                    {messageError && (
                                        <button type="button" onClick={() => {
                                            if (selectedUser) void fetchMessages(selectedUser);
                                        }} className="shrink-0 text-xs font-medium text-emerald-200 hover:text-emerald-100">
                                            Retry
                                        </button>
                                    )}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="shrink-0 border-t border-white/[0.06] p-3 sm:px-6 sm:py-4">
                                <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-1.5 pl-4 transition focus-within:border-emerald-300/25 focus-within:bg-white/[0.045]">
                                    <input
                                        value={draft}
                                        onChange={(event) => setDraft(event.target.value)}
                                        maxLength={2000}
                                        placeholder={isConnected ? 'Write a message…' : 'Reconnecting to messages…'}
                                        aria-label="Write a message"
                                        disabled={!isConnected}
                                        className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white outline-none placeholder:text-zinc-600 disabled:cursor-not-allowed"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!draft.trim() || !isConnected}
                                        aria-label="Send message"
                                        className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-300 text-zinc-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-zinc-600"
                                    >
                                        <Send className="size-4" />
                                    </button>
                                </div>
                                <p className="mt-2 hidden px-1 text-[10px] text-zinc-700 sm:block">Keep it kind. Keep it in tune.</p>
                            </form>
                        </>
                    ) : (
                        <div className="relative grid flex-1 place-items-center overflow-hidden px-6 py-10 text-center">
                            <div className="pointer-events-none absolute -right-20 top-0 size-72 rounded-full bg-emerald-400/[0.06] blur-3xl" />
                            <div className="relative max-w-md">
                                <span className="mx-auto grid size-[4.5rem] place-items-center rounded-[1.6rem] border border-emerald-200/15 bg-[linear-gradient(145deg,rgba(110,231,183,0.12),rgba(255,255,255,0.02))] text-emerald-200 shadow-[0_20px_70px_rgba(16,185,129,0.08)]">
                                    <MessageCircle className="size-8" strokeWidth={1.5} />
                                    <span className="absolute ml-9 mt-9 grid size-6 place-items-center rounded-lg border border-[#0b0e0c] bg-[#17241d] text-emerald-200">
                                        <Headphones className="size-3" />
                                    </span>
                                </span>
                                <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-200/65">A little more together</p>
                                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Pick a person.<br />Find your rhythm.</h2>
                                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-zinc-500">
                                    Choose someone from your listening circle to open a private conversation.
                                </p>
                                {contacts.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => openConversation(contacts[0])}
                                        className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-200/15 bg-emerald-300/[0.07] px-4 py-2.5 text-xs font-medium text-emerald-100 transition hover:bg-emerald-300/[0.12]"
                                    >
                                        Start with {contacts[0].fullName.split(' ')[0]}
                                        <ArrowDown className="size-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};

export default ChatPage;
