import { router, usePage } from '@inertiajs/react';
import * as React from 'react';
import {
    CommandPaletteDialog,
    KeyboardGuideDialog,
    NotificationsDialog,
} from '@/components/alfa-command-modals';
import { AlfaFloatingControls } from '@/components/alfa-floating-controls';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { withClientQuery } from '@/lib/alfa-navigation';
import { cn } from '@/lib/utils';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
    title,
    subtitle,
}: AppLayoutProps) {
    const { url, props } = usePage();
    const { alfaContext } = props;
    const isAssistantPage = url.split('?')[0] === '/assistant';
    const [paletteOpen, setPaletteOpen] = React.useState(false);
    const [paletteQuery, setPaletteQuery] = React.useState('');
    const [notificationsOpen, setNotificationsOpen] = React.useState(false);
    const [helpOpen, setHelpOpen] = React.useState(false);

    const openPaletteWith = React.useCallback((initialQuery = '') => {
        setPaletteQuery(initialQuery);
        setPaletteOpen(true);
    }, []);

    // Global keyboard shortcuts: ⌘K / Ctrl+K, ?, and G + <letter> quick jumps
    React.useEffect(() => {
        let gPressedAt = 0;

        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            const isEditable =
                target?.tagName === 'INPUT' ||
                target?.tagName === 'TEXTAREA' ||
                target?.tagName === 'SELECT' ||
                target?.isContentEditable;

            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setPaletteQuery('');
                setPaletteOpen((prev) => !prev);
                return;
            }

            if (isEditable) return;

            if (event.key === '?') {
                event.preventDefault();
                setHelpOpen((prev) => !prev);
                return;
            }

            const lower = event.key.toLowerCase();
            if (lower === 'g') {
                gPressedAt = Date.now();
                return;
            }

            if (Date.now() - gPressedAt < 900) {
                const clientCode = alfaContext?.selectedClientCode ?? 'all';
                const routesMap: Record<string, string> = {
                    d: '/dashboard',
                    i: '/inbox',
                    a: '/assistant',
                    c: '/businesses',
                    p: '/policies',
                    r: '/risks',
                };
                if (routesMap[lower]) {
                    event.preventDefault();
                    gPressedAt = 0;
                    router.visit(withClientQuery(routesMap[lower], clientCode));
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [alfaContext?.selectedClientCode]);

    return (
        <AppShell variant="sidebar">
            <AppSidebar
                onOpenPalette={() => openPaletteWith('')}
                onOpenNotifications={() => setNotificationsOpen(true)}
                onOpenHelp={() => setHelpOpen(true)}
            />
            <AppContent
                variant="sidebar"
                className={cn(
                    'alpha-ambient-bg min-w-0 overflow-x-clip',
                    !isAssistantPage && 'pb-16',
                )}
            >
                <AppSidebarHeader
                    breadcrumbs={breadcrumbs}
                    title={title}
                    subtitle={subtitle}
                />
                <div className="flex-1 px-4 py-4 md:px-5 md:py-4">
                    {children}
                </div>
            </AppContent>

            {!isAssistantPage && (
                <AlfaFloatingControls onOpenPalette={openPaletteWith} />
            )}

            <CommandPaletteDialog
                open={paletteOpen}
                onOpenChange={setPaletteOpen}
                initialQuery={paletteQuery}
            />
            <NotificationsDialog
                open={notificationsOpen}
                onOpenChange={setNotificationsOpen}
            />
            <KeyboardGuideDialog open={helpOpen} onOpenChange={setHelpOpen} />
        </AppShell>
    );
}
