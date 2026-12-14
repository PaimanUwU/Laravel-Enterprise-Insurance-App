import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    AlertTriangle,
    BarChart3,
    Briefcase,
    Building2,
    Calculator,
    ClipboardCheck,
    CreditCard,
    FileText,
    HeartHandshake,
    Inbox,
    LayoutGrid,
    MessageSquare,
    ShieldAlert,
    ShieldCheck,
    UserCog,
} from 'lucide-react';

export type AlfaNavItem = {
    title: string;
    href: string;
    icon: LucideIcon;
    shortcut?: string;
    keywords?: string;
    badgeKey?: 'inbox' | 'clients';
};

export type AlfaNavGroup = {
    label: string;
    items: AlfaNavItem[];
};

export const PINNED_NAV_ITEMS: AlfaNavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
        shortcut: 'G D',
        keywords:
            'overview workspace panels kpi metrics calendar heat map renewal customize',
    },
    {
        title: 'Businesses',
        href: '/businesses',
        icon: Briefcase,
        shortcut: 'G C',
        badgeKey: 'clients',
        keywords: 'clients companies businesses directory details documents',
    },
    {
        title: 'Inbox',
        href: '/inbox',
        icon: Inbox,
        shortcut: 'G I',
        badgeKey: 'inbox',
        keywords: 'email gmail messages unread triage',
    },
    {
        title: 'Swarif',
        href: '/assistant',
        icon: MessageSquare,
        shortcut: 'G A',
        keywords: 'ai chat swarif conversation history ask',
    },
];

export const SCROLLABLE_NAV_GROUPS: AlfaNavGroup[] = [
    {
        label: 'MODULES',
        items: [
            {
                title: 'Policy Register',
                href: '/policies',
                icon: ShieldCheck,
                shortcut: 'G P',
                keywords: 'insurance policies renewal expiry insurers',
            },
            {
                title: 'Risk Register',
                href: '/risks',
                icon: AlertTriangle,
                shortcut: 'G R',
                keywords: 'corporate risk heat map likelihood impact',
            },
            {
                title: 'Asset Management',
                href: '/assets',
                icon: Building2,
                keywords: 'property equipment insured value coverage',
            },
            {
                title: 'Employee Benefits',
                href: '/employee-benefits',
                icon: HeartHandshake,
                keywords: 'eb schemes members ghs gtl medical',
            },
            {
                title: 'Claims Tracking',
                href: '/claims',
                icon: FileText,
                keywords: 'claims workflow adjuster settled notified',
            },
            {
                title: 'Premium Payments',
                href: '/payments',
                icon: CreditCard,
                keywords: 'outstanding warranty cash before cover',
            },
            {
                title: 'Management Reports',
                href: '/reports',
                icon: BarChart3,
                keywords: 'executive summary export csv html pdf',
            },
            {
                title: 'Record Declarations',
                href: '/declarations',
                icon: ClipboardCheck,
                keywords: 'audit trail nric declarations log',
            },
        ],
    },
    {
        label: 'TOOLS',
        items: [
            {
                title: 'Calculators',
                href: '/calculators',
                icon: Calculator,
                keywords: 'home fire all risks piam tariff estimate',
            },
        ],
    },

    {
        label: 'FINANCE & COMPLIANCE',
        items: [
            {
                title: 'PDPA Centre',
                href: '/pdpa',
                icon: ShieldAlert,
                keywords: 'consent retention nric encrypted access log',
            },
        ],
    },
    {
        label: 'ADMINISTRATION',
        items: [
            {
                title: 'Team & access',
                href: '/team',
                icon: UserCog,
                keywords: 'staff accounts roles features toggles ai import',
            },
        ],
    },
];

export const EXTRA_NAV_ITEMS: AlfaNavItem[] = [
    {
        title: 'System Status',
        href: '/system-status',
        icon: Activity,
        keywords: 'capabilities status working diagnostics',
    },
];

export const ALL_NAV_ITEMS: AlfaNavItem[] = [
    ...PINNED_NAV_ITEMS,
    ...SCROLLABLE_NAV_GROUPS.flatMap((group) => group.items),
    ...EXTRA_NAV_ITEMS,
];

export function withClientQuery(href: string, clientCode?: string): string {
    if (!clientCode || clientCode === 'all') {
        return href;
    }
    const separator = href.includes('?') ? '&' : '?';
    return `${href}${separator}client=${encodeURIComponent(clientCode)}`;
}
