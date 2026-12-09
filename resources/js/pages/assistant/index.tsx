import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Copy,
    MessageSquarePlus,
    Search,
    Send,
    Sparkles,
    Trash2,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { withClientQuery } from '@/lib/alfa-navigation';
import { cn } from '@/lib/utils';

type ConversationSummary = {
    id: number;
    title: string;
    client_code: string;
    last_message_at: string | null;
    preview: string;
};

type MessageBubble = {
    id: number;
    role: string;
    content: string;
    links: { label: string; href: string }[];
    created_at: string | null;
};

type AssistantProps = {
    conversations: ConversationSummary[];
    activeConversation: {
        id: number;
        title: string;
        client_code: string;
        messages: MessageBubble[];
    } | null;
};

const SUGGESTED_PROMPTS = [
    'Which policies are expiring within the next 30 days?',
    'Summarize open risks and high/extreme heat map exposures',
    'Check unpaid premium balances and upcoming payment deadlines',
    'Review open claims and PDPA compliance status',
];

function formatRelativeTime(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
    });
}

export default function Assistant({
    conversations,
    activeConversation,
}: AssistantProps) {
    const { auth, alfaContext } = usePage().props;
    const selectedClientCode = alfaContext?.selectedClientCode ?? 'all';
    const [historySearch, setHistorySearch] = React.useState('');
    const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

    const form = useForm({
        conversation_id: activeConversation?.id ?? null,
        message: '',
    });

    React.useEffect(() => {
        form.setData('conversation_id', activeConversation?.id ?? null);
    }, [activeConversation?.id]);

    React.useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeConversation?.messages?.length]);

    const filteredConversations = React.useMemo(() => {
        const q = historySearch.trim().toLowerCase();
        if (!q) return conversations;
        return conversations.filter(
            (c) =>
                c.title.toLowerCase().includes(q) ||
                c.preview.toLowerCase().includes(q),
        );
    }, [conversations, historySearch]);

    const sendMessage = (text: string) => {
        const trimmed = text.trim();
        if (!trimmed || form.processing) return;

        router.post(
            withClientQuery('/assistant/messages', selectedClientCode),
            {
                conversation_id: activeConversation?.id ?? null,
                message: trimmed,
            },
            {
                preserveScroll: true,
                onStart: () => form.setData('message', ''),
            },
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(form.data.message);
    };

    const handleDeleteConversation = (
        e: React.MouseEvent,
        conversationId: number,
    ) => {
        e.stopPropagation();
        router.delete(
            withClientQuery(`/assistant/${conversationId}`, selectedClientCode),
            {
                preserveScroll: true,
                onSuccess: () => toast.info('Conversation deleted.'),
            },
        );
    };

    const userInitial = (auth?.user?.name ?? 'A').slice(0, 1).toUpperCase();

    return (
        <>
            <Head title="Assistant" />

            <div className="flex h-[calc(100vh-8.75rem)] min-h-[540px] flex-col gap-3.5 lg:flex-row">
                {/* Left Sidebar: Chat Histories */}
                <aside className="glass-card flex w-full shrink-0 flex-col overflow-hidden rounded-2xl lg:w-72">
                    <div className="space-y-2.5 border-b border-slate-200/70 p-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                                Chat history
                            </span>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                    router.visit(
                                        withClientQuery(
                                            '/assistant?new=1',
                                            selectedClientCode,
                                        ),
                                    )
                                }
                                className="h-7 bg-[#114b58] px-2.5 text-xs text-white hover:bg-[#0d3a44]"
                            >
                                <MessageSquarePlus className="size-3.5" />
                                New chat
                            </Button>
                        </div>

                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={historySearch}
                                onChange={(e) =>
                                    setHistorySearch(e.target.value)
                                }
                                placeholder="Search chat history..."
                                className="h-8 bg-white/85 pl-8 text-xs"
                            />
                        </div>
                    </div>

                    <div className="sidebar-scroll flex-1 space-y-1 overflow-y-auto p-2">
                        {filteredConversations.length === 0 ? (
                            <div className="px-2 py-8 text-center text-xs text-slate-400">
                                No matching conversations.
                            </div>
                        ) : (
                            filteredConversations.map((conv) => {
                                const isActive =
                                    activeConversation?.id === conv.id;
                                return (
                                    <div
                                        key={conv.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() =>
                                            router.visit(
                                                withClientQuery(
                                                    `/assistant?c=${conv.id}`,
                                                    selectedClientCode,
                                                ),
                                            )
                                        }
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === 'Enter' ||
                                                e.key === ' '
                                            ) {
                                                e.preventDefault();
                                                router.visit(
                                                    withClientQuery(
                                                        `/assistant?c=${conv.id}`,
                                                        selectedClientCode,
                                                    ),
                                                );
                                            }
                                        }}
                                        className={cn(
                                            'group flex cursor-pointer items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition',
                                            isActive
                                                ? 'bg-[#114b58] text-white shadow-xs'
                                                : 'text-slate-700 hover:bg-white/85',
                                        )}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-1.5">
                                                <span
                                                    className={cn(
                                                        'truncate text-xs font-semibold',
                                                        isActive
                                                            ? 'text-white'
                                                            : 'text-slate-900',
                                                    )}
                                                >
                                                    {conv.title}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'shrink-0 text-[10px]',
                                                        isActive
                                                            ? 'text-white/75'
                                                            : 'text-slate-400',
                                                    )}
                                                >
                                                    {formatRelativeTime(
                                                        conv.last_message_at,
                                                    )}
                                                </span>
                                            </div>
                                            <p
                                                className={cn(
                                                    'mt-0.5 truncate text-[11px]',
                                                    isActive
                                                        ? 'text-white/80'
                                                        : 'text-slate-500',
                                                )}
                                            >
                                                {conv.preview}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            aria-label={`Delete ${conv.title}`}
                                            onClick={(e) =>
                                                handleDeleteConversation(
                                                    e,
                                                    conv.id,
                                                )
                                            }
                                            className={cn(
                                                'mt-0.5 shrink-0 cursor-pointer rounded p-1 opacity-0 transition group-hover:opacity-100',
                                                isActive
                                                    ? 'text-white/80 hover:bg-white/15 hover:text-white'
                                                    : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600',
                                            )}
                                        >
                                            <Trash2 className="size-3" />
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </aside>

                {/* Main Conversation Panel */}
                <section className="glass-card flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl">
                    {/* Conversation Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#114b58] text-white shadow-xs">
                                <Sparkles className="size-4" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="truncate text-sm font-semibold text-slate-900">
                                    {activeConversation?.title ??
                                        'New Assistant Conversation'}
                                </h2>
                                <p className="text-[11px] text-slate-500">
                                    Alfa AI · Live portfolio context without
                                    exposing encrypted NRIC data
                                </p>
                            </div>
                        </div>

                        <Badge
                            variant="outline"
                            className="border-[#114b58]/20 bg-[#114b58]/5 text-[11px] font-medium text-[#114b58]"
                        >
                            Scope:{' '}
                            {selectedClientCode === 'all'
                                ? 'All clients'
                                : selectedClientCode}
                        </Badge>
                    </div>

                    {/* Bubble Conversation Feed */}
                    <div className="sidebar-scroll flex-1 space-y-4 overflow-y-auto p-4">
                        {!activeConversation ||
                        activeConversation.messages.length === 0 ? (
                            <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-8 text-center">
                                <span className="flex size-11 items-center justify-center rounded-2xl bg-[#114b58]/10 text-[#114b58]">
                                    <Sparkles className="size-5" />
                                </span>
                                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                                    Ask Alfa Assistant
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Query live policy renewals, open risks,
                                    unpaid premiums, claims, or PDPA compliance
                                    across your portfolio.
                                </p>

                                <div className="mt-5 grid w-full gap-2 sm:grid-cols-2">
                                    {SUGGESTED_PROMPTS.map((prompt) => (
                                        <button
                                            key={prompt}
                                            type="button"
                                            onClick={() => sendMessage(prompt)}
                                            className="cursor-pointer rounded-xl border border-slate-200/80 bg-white/80 p-3 text-left text-xs font-medium text-slate-700 transition hover:border-[#114b58]/35 hover:bg-white"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            activeConversation.messages.map((msg) => {
                                const isUser = msg.role === 'user';
                                return (
                                    <div
                                        key={msg.id}
                                        className={cn(
                                            'flex items-end gap-2.5',
                                            isUser
                                                ? 'justify-end'
                                                : 'justify-start',
                                        )}
                                    >
                                        {!isUser && (
                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-[#114b58]/10 text-[#114b58]">
                                                <Sparkles className="size-3.5" />
                                            </span>
                                        )}

                                        <div
                                            className={cn(
                                                'group relative max-w-[82%] space-y-2 rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed sm:max-w-[75%]',
                                                isUser
                                                    ? 'rounded-br-sm bg-[#114b58] text-white shadow-xs'
                                                    : 'rounded-bl-sm border border-slate-200/80 bg-white/90 text-slate-800 shadow-2xs',
                                            )}
                                        >
                                            <div className="whitespace-pre-line">
                                                {msg.content}
                                            </div>

                                            {!isUser &&
                                                msg.links &&
                                                msg.links.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 border-t border-slate-200/60 pt-2">
                                                        {msg.links.map(
                                                            (link) => (
                                                                <Link
                                                                    key={
                                                                        link.href +
                                                                        link.label
                                                                    }
                                                                    href={withClientQuery(
                                                                        link.href,
                                                                        selectedClientCode,
                                                                    )}
                                                                    className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/90 px-2.5 py-0.5 text-[11px] font-medium text-[#114b58] transition hover:border-[#114b58]/35 hover:bg-white"
                                                                >
                                                                    <span>
                                                                        {
                                                                            link.label
                                                                        }
                                                                    </span>
                                                                    <ArrowUpRight className="size-3" />
                                                                </Link>
                                                            ),
                                                        )}
                                                    </div>
                                                )}

                                            <div
                                                className={cn(
                                                    'flex items-center justify-between gap-3 text-[10px]',
                                                    isUser
                                                        ? 'text-white/70'
                                                        : 'text-slate-400',
                                                )}
                                            >
                                                <span>{msg.created_at}</span>
                                                {!isUser && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            void navigator.clipboard?.writeText(
                                                                msg.content,
                                                            );
                                                            toast.success(
                                                                'Reply copied.',
                                                            );
                                                        }}
                                                        className="inline-flex cursor-pointer items-center gap-1 opacity-0 transition group-hover:opacity-100 hover:text-slate-700"
                                                    >
                                                        <Copy className="size-2.5" />
                                                        Copy
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {isUser && (
                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-slate-200/80 text-[11px] font-semibold text-slate-700">
                                                {userInitial}
                                            </span>
                                        )}
                                    </div>
                                );
                            })
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Message Composer */}
                    <form
                        onSubmit={handleSubmit}
                        className="border-t border-slate-200/70 bg-white/50 p-3 backdrop-blur-sm"
                    >
                        <div className="flex items-end gap-2 rounded-2xl border border-slate-200/85 bg-white/90 p-1.5 shadow-2xs focus-within:border-[#114b58]/40 focus-within:ring-2 focus-within:ring-[#114b58]/15">
                            <textarea
                                rows={1}
                                value={form.data.message}
                                onChange={(e) =>
                                    form.setData('message', e.target.value)
                                }
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        sendMessage(form.data.message);
                                    }
                                }}
                                placeholder="Message Alfa Assistant about policies, risks, claims, or clients..."
                                className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                            />
                            <Button
                                type="submit"
                                size="icon"
                                disabled={
                                    !form.data.message.trim() || form.processing
                                }
                                aria-label="Send message"
                                className="size-8 shrink-0 rounded-xl bg-[#114b58] text-white hover:bg-[#0d3a44]"
                            >
                                <Send className="size-3.5" />
                            </Button>
                        </div>
                    </form>
                </section>
            </div>
        </>
    );
}
