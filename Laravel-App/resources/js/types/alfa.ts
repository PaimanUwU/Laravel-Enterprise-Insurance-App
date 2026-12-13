export type AlfaClientSummary = {
    id: number;
    code: string;
    name: string;
    client_type: string;
    status: string;
};

export type AlfaNotificationItem = {
    id: string;
    title: string;
    detail: string;
    severity: 'critical' | 'high' | 'info';
    href: string;
};

export type AlfaSharedContext = {
    clients: AlfaClientSummary[];
    selectedClientCode: string;
    portfolioCount: number;
    unreadInboxCount: number;
    notifications: AlfaNotificationItem[];
    currentDate: string;
};

export type PageHeaderMeta = {
    title: string;
    subtitle?: string;
};
