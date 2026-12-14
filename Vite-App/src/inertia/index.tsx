/**
 * Standalone Inertia compatibility layer.
 *
 * The original application is a Laravel + Inertia/React app. This module
 * re-implements the small slice of `@inertiajs/react` that the frontend uses so
 * the exact same components can run in a plain Vite + React app with no
 * backend. Navigation is client-side (History API) and every page is fed from
 * the baked-in `fixtures.json` snapshot.
 */
import * as React from 'react';
import type { AlfaSharedContext } from '@/types/alfa';
import type { Auth } from '@/types/auth';

export type UrlMethodPair = {
    url: string;
    method: string;
};

export type SharedPageProps = {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    alfaContext?: AlfaSharedContext | null;
    errors?: Record<string, string>;
    [key: string]: unknown;
};

export type InertiaLinkProps = {
    href: string | { url: string; method?: string } | UrlMethodPair;
    method?: string;
    as?: 'a' | 'button';
    prefetch?: boolean | string | string[];
    replace?: boolean;
    preserveScroll?: boolean;
    data?: Record<string, unknown>;
    className?: string;
    children?: React.ReactNode;
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
    [key: string]: any;
};

export type Page = {
    component: string;
    props: Record<string, any>;
    url: string;
    version?: string;
};

export const APP_NAME = 'Alfa Tech 360i';

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

const defaultPage: Page = { component: '', props: {}, url: '/' };

const PageContext = React.createContext<Page>(defaultPage);

export const PageProvider = PageContext.Provider;

export function usePage<TProps = Record<string, any>>(): Page & {
    props: TProps & SharedPageProps;
} {
    return React.useContext(PageContext) as Page & {
        props: TProps & SharedPageProps;
    };
}

/* -------------------------------------------------------------------------- */
/* Event bus (router.on/.off)                                                  */
/* -------------------------------------------------------------------------- */

type Handler = (event: unknown) => void;
const eventHandlers: Record<string, Set<Handler>> = {};

function on(event: string, handler: Handler): () => void {
    (eventHandlers[event] ??= new Set()).add(handler);
    return () => off(event, handler);
}

function off(event: string, handler: Handler): void {
    eventHandlers[event]?.delete(handler);
}

function emit(event: string, detail: unknown): void {
    eventHandlers[event]?.forEach((handler) => handler({ detail }));
    window.dispatchEvent(new CustomEvent(`inertia:${event}`, { detail }));
}

/* -------------------------------------------------------------------------- */
/* Navigation                                                                 */
/* -------------------------------------------------------------------------- */

export function navigate(
    url: string,
    options: { replace?: boolean; preserveScroll?: boolean } = {},
): void {
    if (typeof window === 'undefined') {
        return;
    }

    const target = url || '/';
    const current = window.location.pathname + window.location.search;

    if (target === current) {
        window.dispatchEvent(new CustomEvent('inertia:navigate'));
        return;
    }

    if (options.replace) {
        window.history.replaceState({}, '', target);
    } else {
        window.history.pushState({}, '', target);
    }

    window.dispatchEvent(new CustomEvent('inertia:navigate'));

    if (!options.preserveScroll) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
}

type VisitOptions = {
    method?: string;
    data?: Record<string, unknown>;
    replace?: boolean;
    preserveScroll?: boolean;
    onStart?: (data?: unknown) => void;
    onSuccess?: (data?: unknown) => void;
    onError?: (errors?: unknown) => void;
    onFinish?: (data?: unknown) => void;
    [key: string]: unknown;
};

function resolveUrl(url: string | { url: string }): string {
    return typeof url === 'string' ? url : (url?.url ?? '/');
}

function simulateAction(
    _method: string,
    url: string,
    data: Record<string, unknown> | undefined,
    options: VisitOptions,
    message: string,
): void {
    options.onStart?.(data);

    window.setTimeout(() => {
        options.onSuccess?.({});
        emit('flash', { flash: { toast: { type: 'success', message } } });
        options.onFinish?.(data);
    }, 80);
}

function visit(url: string | { url: string }, options: VisitOptions = {}): void {
    const target = resolveUrl(url);
    const method = String(options.method ?? 'get').toLowerCase();

    if (method === 'get') {
        options.onStart?.(options.data);
        navigate(target, {
            replace: options.replace,
            preserveScroll: options.preserveScroll,
        });
        window.setTimeout(() => {
            options.onSuccess?.({});
            options.onFinish?.(options.data);
        }, 0);
        return;
    }

    simulateAction(
        method,
        target,
        options.data,
        options,
        'Action completed (demo — no backend).',
    );
}

export const router = {
    visit,
    get(
        url: string | { url: string },
        data?: Record<string, unknown>,
        options: VisitOptions = {},
    ) {
        visit(url, { ...options, method: 'get', data });
    },
    post(
        url: string | { url: string },
        data?: Record<string, unknown>,
        options: VisitOptions = {},
    ) {
        visit(url, { ...options, method: 'post', data });
    },
    put(
        url: string | { url: string },
        data?: Record<string, unknown>,
        options: VisitOptions = {},
    ) {
        visit(url, { ...options, method: 'put', data });
    },
    patch(
        url: string | { url: string },
        data?: Record<string, unknown>,
        options: VisitOptions = {},
    ) {
        visit(url, { ...options, method: 'patch', data });
    },
    delete(
        url: string | { url: string },
        data?: Record<string, unknown>,
        options: VisitOptions = {},
    ) {
        if (
            data &&
            options &&
            Object.keys(options).length === 0 &&
            (data.onSuccess || data.onFinish || data.preserveScroll)
        ) {
            visit(url, { ...(data as VisitOptions), method: 'delete' });
            return;
        }

        visit(url, { ...options, method: 'delete', data });
    },
    reload(options: VisitOptions = {}) {
        options.onStart?.();
        window.dispatchEvent(new CustomEvent('inertia:navigate'));
        window.setTimeout(() => {
            options.onSuccess?.({});
            options.onFinish?.({});
        }, 0);
    },
    replace(url: string | { url: string }, options: VisitOptions = {}) {
        visit(url, { ...options, replace: true });
    },
    flushAll() {
        navigate('/', { replace: true });
    },
    remember() {
        /* no-op in the static app */
    },
    restore() {
        /* no-op in the static app */
    },
    on,
    off,
};

/* -------------------------------------------------------------------------- */
/* Link                                                                       */
/* -------------------------------------------------------------------------- */

const EXTERNAL = /^([a-z][a-z0-9+.-]*:)?\/\//i;

export const Link = React.forwardRef<HTMLElement, InertiaLinkProps>(
    function Link(props, ref) {
        const {
            href,
            method,
            as = 'a',
            prefetch,
            replace,
            preserveScroll,
            data,
            onClick,
            children,
            ...rest
        } = props;

        const target = resolveUrl(href as string | { url: string });
        const resolvedMethod = String(
            method ??
                (typeof href === 'object'
                    ? (href as { method?: string })?.method
                    : undefined) ??
                'get',
        ).toLowerCase();

        const handleClick = (event: React.MouseEvent<HTMLElement>) => {
            (onClick as ((event: React.MouseEvent<HTMLElement>) => void) | undefined)?.(
                event,
            );

            if (event.defaultPrevented) {
                return;
            }

            if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0 ||
                event.currentTarget.getAttribute('target') === '_blank'
            ) {
                return;
            }

            if (
                target.startsWith('#') ||
                target.startsWith('mailto:') ||
                target.startsWith('tel:') ||
                EXTERNAL.test(target)
            ) {
                return;
            }

            event.preventDefault();
            router.visit(target, {
                method: resolvedMethod,
                data: data as Record<string, unknown> | undefined,
                replace,
                preserveScroll,
            });
        };

        void prefetch;

        if (as === 'button') {
            return (
                <button
                    ref={ref as React.Ref<HTMLButtonElement>}
                    type="button"
                    onClick={handleClick}
                    {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
                >
                    {children}
                </button>
            );
        }

        return (
            <a
                ref={ref as React.Ref<HTMLAnchorElement>}
                href={target}
                onClick={handleClick}
                {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
            >
                {children}
            </a>
        );
    },
);

/* -------------------------------------------------------------------------- */
/* Head                                                                       */
/* -------------------------------------------------------------------------- */

export function Head({
    title,
    children,
}: {
    title?: string;
    children?: React.ReactNode;
}): null {
    React.useEffect(() => {
        document.title = title ? `${title} - ${APP_NAME}` : APP_NAME;
    }, [title]);

    void children;
    return null;
}

/* -------------------------------------------------------------------------- */
/* Layout props store (setLayoutProps)                                        */
/* -------------------------------------------------------------------------- */

let layoutProps: Record<string, unknown> = {};
const layoutListeners = new Set<() => void>();

function notifyLayout(): void {
    layoutListeners.forEach((listener) => listener());
}

function subscribeLayout(listener: () => void): () => void {
    layoutListeners.add(listener);
    return () => layoutListeners.delete(listener);
}

function shallowEqual(
    a: Record<string, unknown>,
    b: Record<string, unknown>,
): boolean {
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);

    if (aKeys.length !== bKeys.length) {
        return false;
    }

    return aKeys.every((key) => a[key] === b[key]);
}

export function setLayoutProps(
    propsOrName: Record<string, unknown> | string,
    maybeProps?: Record<string, unknown>,
): void {
    const incoming =
        typeof propsOrName === 'string' ? (maybeProps ?? {}) : propsOrName;
    const next = { ...layoutProps, ...incoming };

    // `setLayoutProps` is called during render, so avoid notifying when nothing
    // actually changed to prevent an update loop.
    if (shallowEqual(layoutProps, next)) {
        return;
    }

    layoutProps = next;
    queueMicrotask(notifyLayout);
}

export function resetLayoutProps(): void {
    if (Object.keys(layoutProps).length === 0) {
        return;
    }

    layoutProps = {};
    queueMicrotask(notifyLayout);
}

export function useLayoutProps(): Record<string, unknown> {
    return React.useSyncExternalStore(
        subscribeLayout,
        () => layoutProps,
        () => layoutProps,
    );
}

/* -------------------------------------------------------------------------- */
/* useForm                                                                    */
/* -------------------------------------------------------------------------- */

type FormErrors = Record<string, string>;

type FormSubmitOptions = {
    preserveScroll?: boolean;
    forceFormData?: boolean;
    resetOnSuccess?: boolean | string[];
    onStart?: (data: unknown) => void;
    onSuccess?: (data: unknown) => void;
    onError?: (errors: FormErrors) => void;
    onFinish?: (data: unknown) => void;
    [key: string]: unknown;
};

export function useForm<T extends Record<string, any>>(initialData: T) {
    const initialRef = React.useRef<T>(initialData);
    const [data, setDataState] = React.useState<T>(initialData);
    const [errors, setErrorsState] = React.useState<FormErrors>({});
    const [processing, setProcessing] = React.useState(false);
    const [recentlySuccessful, setRecentlySuccessful] = React.useState(false);
    const transformRef = React.useRef<((data: T) => unknown) | null>(null);
    const dataRef = React.useRef<T>(data);
    dataRef.current = data;

    const setData = React.useCallback(
        (
            keyOrData:
                | string
                | Partial<T>
                | ((previous: T) => T),
            maybeValue?: unknown,
        ) => {
            if (typeof keyOrData === 'string') {
                setDataState((previous) => ({
                    ...previous,
                    [keyOrData]: maybeValue,
                }));
                return;
            }

            if (typeof keyOrData === 'function') {
                setDataState((previous) =>
                    (keyOrData as (previous: T) => T)(previous),
                );
                return;
            }

            setDataState((previous) => ({ ...previous, ...keyOrData }));
        },
        [],
    );

    const reset = React.useCallback((...fields: string[]) => {
        if (fields.length === 0) {
            setDataState(initialRef.current);
            return;
        }

        setDataState((previous) => {
            const next = { ...previous };
            for (const field of fields) {
                next[field as keyof T] = initialRef.current[field as keyof T];
            }
            return next;
        });
    }, []);

    const clearErrors = React.useCallback((...fields: string[]) => {
        if (fields.length === 0) {
            setErrorsState({});
            return;
        }

        setErrorsState((previous) => {
            const next = { ...previous };
            for (const field of fields) {
                delete next[field];
            }
            return next;
        });
    }, []);

    const setError = React.useCallback(
        (fieldOrErrors: string | FormErrors, message?: string) => {
            setErrorsState((previous) =>
                typeof fieldOrErrors === 'string'
                    ? { ...previous, [fieldOrErrors]: message ?? '' }
                    : { ...previous, ...fieldOrErrors },
            );
        },
        [],
    );

    const transform = React.useCallback((callback: (data: T) => unknown) => {
        transformRef.current = callback;
        return undefined;
    }, []);

    const submit = React.useCallback(
        (
            _method: string,
            _url: string | { url: string },
            options: FormSubmitOptions = {},
            message = 'Saved (demo — no backend).',
        ) => {
            const payload = transformRef.current
                ? transformRef.current(dataRef.current)
                : dataRef.current;

            setProcessing(true);
            setRecentlySuccessful(false);
            options.onStart?.(payload);

            window.setTimeout(() => {
                options.onSuccess?.(payload);

                if (options.resetOnSuccess) {
                    if (Array.isArray(options.resetOnSuccess)) {
                        reset(...options.resetOnSuccess);
                    } else {
                        reset();
                    }
                }

                setRecentlySuccessful(true);
                emit('flash', {
                    flash: { toast: { type: 'success', message } },
                });
                setProcessing(false);
                options.onFinish?.(payload);
            }, 120);

            return Promise.resolve();
        },
        [reset],
    );

    return {
        data,
        setData,
        errors,
        setError,
        clearErrors,
        processing,
        recentlySuccessful,
        isDirty: false,
        hasErrors: Object.keys(errors).length > 0,
        reset,
        transform,
        post: (url: string | { url: string }, options?: FormSubmitOptions) =>
            submit('post', url, options),
        get: (url: string | { url: string }, options?: FormSubmitOptions) =>
            submit('get', url, options),
        put: (url: string | { url: string }, options?: FormSubmitOptions) =>
            submit('put', url, options),
        patch: (url: string | { url: string }, options?: FormSubmitOptions) =>
            submit('patch', url, options),
        delete: (url: string | { url: string }, options?: FormSubmitOptions) =>
            submit('delete', url, options),
        submit,
        clearErrorsAndReset: clearErrors,
    };
}

/* -------------------------------------------------------------------------- */
/* Form component (render-prop form)                                          */
/* -------------------------------------------------------------------------- */

type FormProps = {
    action?: string;
    method?: string;
    children:
        | React.ReactNode
        | ((state: {
              errors: FormErrors;
              processing: boolean;
              progress: number | null;
              recentlySuccessful: boolean;
              clearErrors: (...fields: string[]) => void;
              resetAndClearErrors: (...fields: string[]) => void;
          }) => React.ReactNode);
    className?: string;
    resetOnSuccess?: boolean | string[];
    resetOnError?: boolean | string[];
    transform?: (data: Record<string, unknown>) => Record<string, unknown>;
    onSuccess?: (data?: unknown) => void;
    onError?: (errors: FormErrors) => void;
    onFinish?: (data?: unknown) => void;
    onStart?: (data?: unknown) => void;
    options?: Record<string, unknown>;
    disableWhileProcessing?: boolean;
    [key: string]: unknown;
};

export function Form({
    action,
    method = 'get',
    children,
    className,
    resetOnSuccess,
    resetOnError,
    transform,
    onSuccess,
    onError,
    onFinish,
    onStart,
    options,
    disableWhileProcessing,
    ...rest
}: FormProps) {
    const formRef = React.useRef<HTMLFormElement>(null);
    const [errors, setErrors] = React.useState<FormErrors>({});
    const [processing, setProcessing] = React.useState(false);
    const [recentlySuccessful, setRecentlySuccessful] = React.useState(false);

    void resetOnError;
    void disableWhileProcessing;

    const actionUrl = typeof action === 'string' ? action : '';
    const path = actionUrl.split('?')[0].replace(/\/$/, '') || '/';

    const clearErrors = React.useCallback((...fields: string[]) => {
        if (fields.length === 0) {
            setErrors({});
            return;
        }

        setErrors((previous) => {
            const next = { ...previous };
            for (const field of fields) {
                delete next[field];
            }
            return next;
        });
    }, []);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const formElement = event.currentTarget;
        const formData = new FormData(formElement);

        let payload: Record<string, unknown> = {};
        formData.forEach((value, key) => {
            payload[key] = value;
        });

        if (transform) {
            payload = transform(payload);
        }

        setProcessing(true);
        setRecentlySuccessful(false);
        onStart?.(payload);
        (options?.onStart as ((data?: unknown) => void) | undefined)?.(payload);

        window.setTimeout(() => {
            setErrors({});
            onError?.({});
            onSuccess?.(payload);
            (options?.onSuccess as ((data?: unknown) => void) | undefined)?.(
                payload,
            );

            emit('flash', {
                flash: {
                    toast: {
                        type: 'success',
                        message: 'Submitted successfully (demo — no backend).',
                    },
                },
            });

            if (resetOnSuccess) {
                const fields = Array.isArray(resetOnSuccess)
                    ? resetOnSuccess
                    : Array.from(formData.keys());
                fields.forEach((field) => formElement
                    .querySelectorAll<HTMLInputElement>(`[name="${field}"]`)
                    .forEach((input) => {
                        if (input.type !== 'hidden') {
                            input.value = '';
                        }
                    }));
            }

            // Friendly demo redirects for authentication flows.
            if (path === '/login' || path === '/register') {
                navigate('/dashboard');
            } else if (path === '/logout') {
                navigate('/');
            }

            setRecentlySuccessful(true);
            setProcessing(false);
            onFinish?.(payload);
            (options?.onFinish as ((data?: unknown) => void) | undefined)?.(
                payload,
            );
        }, 120);
    };

    const rendered =
        typeof children === 'function'
            ? children({
                  errors,
                  processing,
                  progress: null,
                  recentlySuccessful,
                  clearErrors,
                  resetAndClearErrors: (...fields: string[]) => {
                      clearErrors(...fields);
                      formRef.current?.reset();
                  },
              })
            : children;

    return (
        <form
            ref={formRef}
            action={action}
            method={method}
            onSubmit={handleSubmit}
            className={className}
            {...(rest as React.FormHTMLAttributes<HTMLFormElement>)}
        >
            {rendered}
        </form>
    );
}

/* -------------------------------------------------------------------------- */
/* useHttp (used by two-factor setup flows)                                   */
/* -------------------------------------------------------------------------- */

export function useHttp() {
    const submit = React.useCallback(
        async (route: string | { url: string }): Promise<unknown> => {
            const url = resolveUrl(route);

            if (url.includes('qr-code')) {
                return {
                    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#ffffff"/><rect x="16" y="16" width="48" height="48" fill="#111111"/><rect x="96" y="16" width="48" height="48" fill="#111111"/><rect x="16" y="96" width="48" height="48" fill="#111111"/><text x="80" y="150" font-family="sans-serif" font-size="9" text-anchor="middle" fill="#666">demo qr</text></svg>',
                    url: 'otpauth://totp/AlfaTech:demo?secret=JBSWY3DPEHPK3PXP',
                };
            }

            if (url.includes('secret-key')) {
                return { secretKey: 'JBSWY3DPEHPK3PXP' };
            }

            if (url.includes('recovery-codes')) {
                return ['demo-1111', 'demo-2222', 'demo-3333', 'demo-4444'];
            }

            return {};
        },
        [],
    );

    return { submit };
}

/* -------------------------------------------------------------------------- */
/* Unused but exported for API compatibility                                  */
/* -------------------------------------------------------------------------- */

export async function createInertiaApp(): Promise<void> {
    /* The standalone app is bootstrapped directly from src/main.tsx. */
}
