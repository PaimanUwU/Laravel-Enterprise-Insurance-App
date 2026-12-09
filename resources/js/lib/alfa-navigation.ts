import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    AlertTriangle,
    AtSign,
    BarChart3,
    Building2,
    Calculator,
    ClipboardCheck,
    Contact,
    CreditCard,
    FileText,
    HeartHandshake,
    Inbox,
    LayoutGrid,
    Mail,
    MessageSquare,
    ShieldAlert,
    ShieldCheck,
    UserCog,
    Users,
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
        title: 'Inbox',
        href: '/inbox',
        icon: Inbox,
        shortcut: 'G I',
        badgeKey: 'inbox',
        keywords: 'email gmail messages unread triage',
    },
    {
        title: 'Assistant',
        href: '/assistant',
        icon: MessageSquare,
        shortcut: 'G A',
        keywords: 'ai chat assistant conversation history ask',
    },
];

export const SCROLLABLE_NAV_GROUPS: AlfaNavGroup[] = [
    {
        label: 'MODULES',
        items: [
            {
                title: 'Client Directory',
                href: '/clients',
                icon: Users,
                shortcut: 'G C',
                badgeKey: 'clients',
                keywords: 'companies corporate sme soc',
            },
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
        label: 'EMAIL',
        items: [
            {
                title: 'Client Emails',
                href: '/client-emails',
                icon: Mail,
                keywords: 'reminders sent replies bounced automatic',
            },
            {
                title: 'Client Email Addresses',
                href: '/client-email-addresses',
                icon: AtSign,
                keywords: 'domains registered addresses unknown senders',
            },
            {
                title: 'Stakeholder Directory',
                href: '/stakeholders',
                icon: Contact,
                keywords: 'clients brokers insurers internal contacts',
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
