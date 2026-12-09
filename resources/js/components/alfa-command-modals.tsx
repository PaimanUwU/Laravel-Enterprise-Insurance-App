import { router, usePage } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowRight,
    Bell,
    Building2,
    CheckCircle2,
    Command,
    Keyboard,
    Search,
    Sparkles,
} from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ALL_NAV_ITEMS, withClientQuery } from "@/lib/alfa-navigation";
import { cn } from "@/lib/utils";

type CommandPaletteDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialQuery?: string;
};

export function CommandPaletteDialog({
    open,
    onOpenChange,
    initialQuery = "",
}: CommandPaletteDialogProps) {
    const { alfaContext } = usePage().props;
    const [query, setQuery] = React.useState(initialQuery);

    React.useEffect(() => {
        if (open) {
            setQuery(initialQuery);
        }
    }, [open, initialQuery]);

    const normalized = query.trim().toLowerCase();
    const clientCode = alfaContext?.selectedClientCode ?? "all";

    const matchedPages = React.useMemo(() => {
        if (!normalized) return ALL_NAV_ITEMS.slice(0, 8);
        return ALL_NAV_ITEMS.filter(
            (item) =>
                item.title.toLowerCase().includes(normalized) ||
                item.keywords?.toLowerCase().includes(normalized),
        );
    }, [normalized]);

    const matchedClients = React.useMemo(() => {
        const clients = alfaContext?.clients ?? [];
        if (!normalized) return clients;
        return clients.filter(
            (c) =>
                c.name.toLowerCase().includes(normalized) ||
                c.code.toLowerCase().includes(normalized),
        );
    }, [alfaContext?.clients, normalized]);

    const aiSuggestion = React.useMemo(() => {
        if (!normalized) return null;
        if (normalized.includes("expir") || normalized.includes("renew")) {
            return {
                label: "Open Policy Register filtered to upcoming renewals",
                href: "/policies",
            };
        }
        if (normalized.includes("claim")) {
            return {
                label: "Inspect active Claims Tracking workflow",
                href: "/claims",
            };
        }
        if (normalized.includes("risk") || normalized.includes("heat")) {
            return {
                label: "Open Corporate Risk Register & 5×5 Heat Map",
                href: "/risks",
            };
        }
        if (normalized.includes("pdpa") || normalized.includes("nric")) {
            return {
                label: "Review PDPA Centre compliance & consent records",
                href: "/pdpa",
            };
        }
        if (
            normalized.includes("calc") ||
            normalized.includes("home") ||
            normalized.includes("tariff")
        ) {
            return {
                label: "Launch Insurance Calculators (PIAM Tariff 2.0)",
                href: "/calculators",
            };
        }
        return null;
    }, [normalized]);

    const navigateTo = (href: string, customClientCode?: string) => {
        onOpenChange(false);
        router.visit(withClientQuery(href, customClientCode ?? clientCode));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl gap-0 overflow-hidden border-slate-200/80 p-0 shadow-2xl text-slate-900 dark:text-slate-100">
                <DialogHeader className="sr-only">
                    <DialogTitle>Search or ask Alfa AI</DialogTitle>
                    <DialogDescription>
                        Quickly navigate pages, switch client scope, or query
                        portfolio records.
                    </DialogDescription>
                </DialogHeader>

                <div className="glass-card flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
                    <Sparkles className="size-4 shrink-0 text-[#114b58]" />
                    <Input
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && matchedPages.length > 0) {
                                navigateTo(matchedPages[0].href);
                            }
                        }}
                        placeholder="Find a client, open a page, or ask Alfa AI..."
                        className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
                    />
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] -translate-x-[3em] font-medium text-slate-500">
                        ESC
                    </kbd>
                </div>

                <div className="max-h-[380px] space-y-4 overflow-y-auto p-3">
                    {aiSuggestion && (
                        <div className="rounded-xl border border-[#114b58]/15 bg-[#114b58]/5 p-2.5">
                            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#114b58] uppercase">
                                <Sparkles className="size-3" />
                                Alfa AI Assistant
                            </div>
                            <button
                                type="button"
                                onClick={() => navigateTo(aiSuggestion.href)}
                                className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-white/80 px-3 py-2 text-left text-xs font-medium text-slate-800 shadow-2xs transition hover:bg-white"
                            >
                                <span>{aiSuggestion.label}</span>
                                <ArrowRight className="size-3.5 text-[#114b58]" />
                            </button>
                        </div>
                    )}

                    {matchedClients.length > 0 && (
                        <div>
                            <div className="mb-1.5 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                                Client Scope
                            </div>
                            <div className="grid gap-1">
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigateTo(
                                            window.location.pathname,
                                            "all",
                                        )
                                    }
                                    className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition hover:bg-slate-100/80"
                                >
                                    <span className="flex items-center gap-2 font-medium text-slate-800">
                                        <Building2 className="size-3.5 text-slate-500" />
                                        All clients – consultant view
                                    </span>
                                    {clientCode === "all" && (
                                        <Badge
                                            variant="secondary"
                                            className="text-[10px]"
                                        >
                                            Active
                                        </Badge>
                                    )}
                                </button>
                                {matchedClients.map((client) => (
                                    <button
                                        key={client.id}
                                        type="button"
                                        onClick={() =>
                                            navigateTo(
                                                "/dashboard",
                                                client.code,
                                            )
                                        }
                                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition hover:bg-slate-100/80"
                                    >
                                        <span className="flex items-center gap-2 truncate font-medium text-slate-800">
                                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                                                {client.code}
                                            </span>
                                            <span className="truncate">
                                                {client.name}
                                            </span>
                                        </span>
                                        {clientCode === client.code && (
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px]"
                                            >
                                                Active
                                            </Badge>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <div className="mb-1.5 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                            Pages & Modules
                        </div>
                        {matchedPages.length === 0 ? (
                            <div className="flex items-center gap-2 px-2.5 py-4 text-xs text-muted-foreground">
                                <Search className="size-3.5" />
                                No matching pages found for &ldquo;{query}
                                &rdquo;.
                            </div>
                        ) : (
                            <div className="grid gap-0.5">
                                {matchedPages.map((item) => (
                                    <button
                                        key={item.href}
                                        type="button"
                                        onClick={() => navigateTo(item.href)}
                                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-slate-100/80"
                                    >
                                        <span className="flex items-center gap-2.5 font-medium text-slate-800">
                                            <item.icon className="size-3.5 text-[#114b58]" />
                                            {item.title}
                                        </span>
                                        {item.shortcut && (
                                            <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-500">
                                                {item.shortcut}
                                            </kbd>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function NotificationsDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { alfaContext } = usePage().props;
    const notifications = alfaContext?.notifications ?? [];
    const clientCode = alfaContext?.selectedClientCode ?? "all";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="glass-card max-w-md border-slate-200/80">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <Bell className="size-4 text-[#114b58]" />
                        Notifications & Priority Alerts
                    </DialogTitle>
                    <DialogDescription>
                        Live portfolio alerts across renewals, claims, and
                        high-severity risks.
                    </DialogDescription>
                </DialogHeader>

                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                            <CheckCircle2 className="size-7 text-emerald-600" />
                            <p className="text-sm font-medium text-slate-700">
                                All clear — no urgent notifications.
                            </p>
                        </div>
                    ) : (
                        notifications.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    onOpenChange(false);
                                    router.visit(
                                        withClientQuery(item.href, clientCode),
                                    );
                                }}
                                className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-left transition hover:border-[#114b58]/30 hover:bg-white"
                            >
                                <AlertTriangle
                                    className={cn(
                                        "mt-0.5 size-4 shrink-0",
                                        item.severity === "critical"
                                            ? "text-rose-600"
                                            : "text-[#c86d51]",
                                    )}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="truncate text-xs font-semibold text-slate-900">
                                            {item.title}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className={cn(
                                                "shrink-0 text-[10px] capitalize",
                                                item.severity === "critical"
                                                    ? "border-rose-200 bg-rose-50 text-rose-700"
                                                    : "border-amber-200 bg-amber-50 text-amber-800",
                                            )}
                                        >
                                            {item.severity}
                                        </Badge>
                                    </div>
                                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                        {item.detail}
                                    </p>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                <div className="flex justify-end">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function KeyboardGuideDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const shortcuts = [
        { keys: ["⌘", "K"], label: "Quick search & jump to page or client" },
        { keys: ["⌘", "J"], label: "Toggle floating Ask Alfa AI bar" },
        { keys: ["⌘", "B"], label: "Collapse or expand navigation sidebar" },
        { keys: ["G", "D"], label: "Go to Dashboard" },
        { keys: ["G", "I"], label: "Go to Email Inbox" },
        { keys: ["G", "A"], label: "Go to Assistant" },
        { keys: ["G", "C"], label: "Go to Client Directory" },
        { keys: ["G", "P"], label: "Go to Policy Register" },
        { keys: ["G", "R"], label: "Go to Risk Register" },
        { keys: ["?"], label: "Open keyboard navigation guide" },
    ];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="glass-card max-w-md border-slate-200/80">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <Keyboard className="size-4 text-[#114b58]" />
                        Keyboard Navigation & Help
                    </DialogTitle>
                    <DialogDescription>
                        Navigate Alfa Tech 360i quickly without leaving the
                        keyboard.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-1.5">
                    {shortcuts.map((row) => (
                        <div
                            key={row.label}
                            className="flex items-center justify-between rounded-lg border border-slate-200/60 bg-white/70 px-3 py-2 text-xs"
                        >
                            <span className="text-slate-700">{row.label}</span>
                            <div className="flex items-center gap-1">
                                {row.keys.map((key) => (
                                    <kbd
                                        key={key}
                                        className="inline-flex min-w-5 items-center justify-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600"
                                    >
                                        {key === "⌘" ? (
                                            <Command className="size-2.5" />
                                        ) : (
                                            key
                                        )}
                                    </kbd>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-end">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Done
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
