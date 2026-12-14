import * as React from 'react';
import {
    Link,
    PageProvider,
    resetLayoutProps,
    useLayoutProps,
} from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { Button } from '@/components/ui/button';
import fixtures from './fixtures.json';
import { pages, resolveComponent } from './registry';

const shared = fixtures.shared as Record<string, any>;
const pageFixtures = fixtures.pages as Record<string, Record<string, any>>;

function useCurrentUrl(): string {
    const getUrl = () =>
        window.location.pathname + window.location.search;

    const [url, setUrl] = React.useState<string>(getUrl);

    React.useEffect(() => {
        const update = () => setUrl(getUrl());

        window.addEventListener('popstate', update);
        window.addEventListener('inertia:navigate', update);

        return () => {
            window.removeEventListener('popstate', update);
            window.removeEventListener('inertia:navigate', update);
        };
    }, []);

    return url;
}

function NotFound({ url }: { url: string }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
            <p className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                404
            </p>
            <h1 className="text-2xl font-semibold text-foreground">
                This page isn&apos;t in the standalone build yet
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
                No frontend page is mapped to{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                    {url}
                </code>
                . Use the navigation to explore the migrated screens.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
                <Button asChild>
                    <Link href="/dashboard">Go to dashboard</Link>
                </Button>
                <Button asChild variant="outline">
                    <Link href="/">Home</Link>
                </Button>
            </div>
        </div>
    );
}

function resolveLayouts(
    component: string,
): React.ComponentType<any> | React.ComponentType<any>[] | null {
    if (component === 'welcome') {
        return null;
    }

    if (component.startsWith('auth/')) {
        return AuthLayout;
    }

    if (component.startsWith('settings/')) {
        return [AppLayout, SettingsLayout];
    }

    return AppLayout;
}

export default function App() {
    const url = useCurrentUrl();
    const pathname = url.split('?')[0];
    const componentName = resolveComponent(pathname);
    const dynamicLayoutProps = useLayoutProps();

    // Layout props set via `setLayoutProps` should not leak between pages.
    React.useEffect(() => {
        resetLayoutProps();
    }, [componentName]);

    if (!componentName || !pages[componentName]) {
        return (
            <TooltipProvider delayDuration={0}>
                <NotFound url={pathname} />
                <Toaster />
            </TooltipProvider>
        );
    }

    const Component = pages[componentName];

    const props: Record<string, any> = {
        ...shared,
        ...(pageFixtures[componentName] ?? {}),
    };

    const page = {
        component: componentName,
        props,
        url,
        version: 'static',
    };

    const staticLayout = (Component as any).layout;
    const layoutProps =
        staticLayout &&
        typeof staticLayout === 'object' &&
        !Array.isArray(staticLayout)
            ? (staticLayout as Record<string, unknown>)
            : {};

    const baseLayout = resolveLayouts(componentName);
    const layouts = baseLayout
        ? Array.isArray(baseLayout)
            ? baseLayout
            : [baseLayout]
        : [];

    let tree: React.ReactNode = <Component {...props} />;

    tree = layouts.reduceRight<React.ReactNode>((child, Layout) => {
        return (
            <Layout
                {...props}
                {...layoutProps}
                {...dynamicLayoutProps}
            >
                {child}
            </Layout>
        );
    }, tree);

    return (
        <PageProvider value={page}>
            <TooltipProvider delayDuration={0}>
                {tree}
                <Toaster />
            </TooltipProvider>
        </PageProvider>
    );
}
