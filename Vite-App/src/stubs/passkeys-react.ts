/**
 * Static stub for `@laravel/passkeys/react`.
 *
 * The real hooks talk to Fortify/WebAuthn endpoints on the Laravel backend.
 * In this frontend-only build there is no backend, so we report passkeys as
 * unsupported and the related UI is hidden gracefully.
 */
type PasskeyVerifyOptions = {
    routes?: unknown;
    onSuccess?: (response: { redirect?: string }) => void;
};

type PasskeyRegisterOptions = {
    onSuccess?: () => void;
};

export function usePasskeyVerify(_options: PasskeyVerifyOptions = {}) {
    return {
        verify: async () => {},
        isLoading: false,
        error: null as string | null,
        isSupported: false,
    };
}

export function usePasskeyRegister(_options: PasskeyRegisterOptions = {}) {
    return {
        register: async (_name: string) => {},
        isLoading: false,
        error: null as string | null,
        isSupported: false,
    };
}
