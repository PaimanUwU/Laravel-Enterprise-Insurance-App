import { router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Maximize2,
    Minus,
    Send,
    Sparkles,
    X,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { withClientQuery } from '@/lib/alfa-navigation';

export function AlfaFloatingControls({
    onOpenPalette,
}: {
    onOpenPalette: (initialQuery?: string) => void;
}) {
    const { alfaContext } = usePage().props;
    const [expanded, setExpanded] = React.useState(false);
    const [promptText, setPromptText] = React.useState('');

    // Listen for ⌘J / Ctrl+J to toggle Ask Alfa AI bar (distinct from ⌘K Quick Search)
    React.useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'j'
            ) {
                event.preventDefault();
                setExpanded((prev) => !prev);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    // Show a single non-intrusive bottom-right sync toast per session (per Guide page 5 & concept image)
    React.useEffect(() => {
        const key = 'alfa_workspace_sync_toasted';
        if (typeof window !== 'undefined' && !sessionStorage.getItem(key)) {
            sessionStorage.setItem(key, '1');
            toast.custom(
                (id) => (
                    <div className="glass-pill flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-700">
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                        <span>Shared team workspace synced.</span>
                        <button
                            type="button"
                            onClick={() => toast.dismiss(id)}
                            className="ml-2 cursor-pointer rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Dismiss notification"
                        >
                            <X className="size-3.5" />
                        </button>
                    </div>
                ),
                { duration: 5000 },
            );
        }
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const q = promptText.trim();
        if (!q) {
            onOpenPalette('');
            return;
        }
        const lower = q.toLowerCase();
        const clientCode = alfaContext?.selectedClientCode ?? 'all';
        if (lower.includes('policy') || lower.includes('renewal')) {
            router.visit(withClientQuery('/policies', clientCode));
            setExpanded(false);
            setPromptText('');
            return;
        }
        if (lower.includes('risk')) {
            router.visit(withClientQuery('/risks', clientCode));
            setExpanded(false);
            setPromptText('');
            return;
        }
        if (lower.includes('claim')) {
            router.visit(withClientQuery('/claims', clientCode));
            setExpanded(false);
            setPromptText('');
            return;
        }
        router.visit(
            withClientQuery(
                `/assistant?prompt=${encodeURIComponent(q)}`,
                clientCode,
            ),
        );
        setExpanded(false);
        setPromptText('');
    };

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 md:pl-[var(--sidebar-width,0px)]">
            {!expanded ? (
                <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="glass-pill pointer-events-auto flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium text-slate-700 transition-all hover:scale-[1.01] hover:text-slate-950"
                >
                    <Sparkles className="size-3.5 text-[#114b58]" />
                    <span>Ask Alfa AI</span>
                    <kbd className="rounded border border-slate-200/90 bg-slate-100/90 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        ⌘J
                    </kbd>
                </button>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="glass-pill pointer-events-auto flex h-11 w-full max-w-lg items-center gap-2 rounded-full px-2.5"
                >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#114b58] text-white">
                        <Sparkles className="size-3.5" />
                    </span>
                    <Input
                        autoFocus
                        value={promptText}
                        onChange={(e) => setPromptText(e.target.value)}
                        placeholder="Find a name, open a page, or ask..."
                        className="h-8 flex-1 border-0 bg-transparent px-1 text-xs shadow-none focus-visible:ring-0"
                    />
                    <button
                        type="button"
                        onClick={() => {
                            setExpanded(false);
                            onOpenPalette(promptText);
                        }}
                        title="Expand command palette"
                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                        <Maximize2 className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setExpanded(false)}
                        title="Minimize bar"
                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                        <Minus className="size-3.5" />
                    </button>
                    <button
                        type="submit"
                        title="Send"
                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#114b58] text-white transition hover:bg-[#0b3640]"
                    >
                        <Send className="size-3.5" />
                    </button>
                </form>
            )}
        </div>
    );
}
