import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    title,
    subtitle,
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    title?: string;
    subtitle?: string;
    children: React.ReactNode;
}) {
    return (
        <AppLayoutTemplate
            breadcrumbs={breadcrumbs}
            title={title}
            subtitle={subtitle}
        >
            {children}
        </AppLayoutTemplate>
    );
}
