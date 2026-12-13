import type { AlfaSharedContext } from '@/types/alfa';
import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            alfaContext?: AlfaSharedContext | null;
            [key: string]: unknown;
        };
    }
}
