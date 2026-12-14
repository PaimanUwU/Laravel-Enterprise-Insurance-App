import type { ComponentType } from 'react';
import AssetManagement from '@/pages/assets/index';
import Assistant from '@/pages/assistant/index';
import ConfirmPassword from '@/pages/auth/confirm-password';
import ForgotPassword from '@/pages/auth/forgot-password';
import Login from '@/pages/auth/login';
import Register from '@/pages/auth/register';
import ResetPassword from '@/pages/auth/reset-password';
import TwoFactorChallenge from '@/pages/auth/two-factor-challenge';
import VerifyEmail from '@/pages/auth/verify-email';
import BusinessesIndex from '@/pages/businesses/index';
import BusinessesShow from '@/pages/businesses/show';
import InsuranceCalculators from '@/pages/calculators/index';
import ClaimsTracking from '@/pages/claims/index';
import Dashboard from '@/pages/dashboard';
import RecordDeclarations from '@/pages/declarations/index';
import EmailInbox from '@/pages/email/inbox';
import EmployeeBenefits from '@/pages/employee-benefits/index';
import PremiumPayments from '@/pages/payments/index';
import PdpaCentre from '@/pages/pdpa/index';
import PolicyRegister from '@/pages/policies/index';
import ManagementReports from '@/pages/reports/index';
import RiskRegister from '@/pages/risks/index';
import Appearance from '@/pages/settings/appearance';
import Profile from '@/pages/settings/profile';
import Security from '@/pages/settings/security';
import SystemStatus from '@/pages/system-status';
import TeamAndAccess from '@/pages/team/index';
import Welcome from '@/pages/welcome';
import Workspace from '@/pages/workspace';

export const pages: Record<string, ComponentType<any>> = {
    welcome: Welcome,
    dashboard: Dashboard,
    workspace: Workspace,
    'businesses/index': BusinessesIndex,
    'businesses/show': BusinessesShow,
    'policies/index': PolicyRegister,
    'risks/index': RiskRegister,
    'assets/index': AssetManagement,
    'employee-benefits/index': EmployeeBenefits,
    'claims/index': ClaimsTracking,
    'payments/index': PremiumPayments,
    'reports/index': ManagementReports,
    'declarations/index': RecordDeclarations,
    'calculators/index': InsuranceCalculators,
    'email/inbox': EmailInbox,
    'pdpa/index': PdpaCentre,
    'team/index': TeamAndAccess,
    'system-status': SystemStatus,
    'assistant/index': Assistant,
    'settings/profile': Profile,
    'settings/security': Security,
    'settings/appearance': Appearance,
    'auth/login': Login,
    'auth/register': Register,
    'auth/forgot-password': ForgotPassword,
    'auth/reset-password': ResetPassword,
    'auth/confirm-password': ConfirmPassword,
    'auth/two-factor-challenge': TwoFactorChallenge,
    'auth/verify-email': VerifyEmail,
};

const exactRoutes: Record<string, string> = {
    '/': 'welcome',
    '/dashboard': 'dashboard',
    '/workspace': 'workspace',
    '/businesses': 'businesses/index',
    '/policies': 'policies/index',
    '/risks': 'risks/index',
    '/assets': 'assets/index',
    '/employee-benefits': 'employee-benefits/index',
    '/claims': 'claims/index',
    '/payments': 'payments/index',
    '/reports': 'reports/index',
    '/declarations': 'declarations/index',
    '/calculators': 'calculators/index',
    '/inbox': 'email/inbox',
    '/pdpa': 'pdpa/index',
    '/team': 'team/index',
    '/system-status': 'system-status',
    '/assistant': 'assistant/index',
    '/settings': 'settings/profile',
    '/settings/profile': 'settings/profile',
    '/settings/security': 'settings/security',
    '/settings/appearance': 'settings/appearance',
    '/login': 'auth/login',
    '/register': 'auth/register',
    '/forgot-password': 'auth/forgot-password',
    '/reset-password': 'auth/reset-password',
    '/confirm-password': 'auth/confirm-password',
    '/two-factor-challenge': 'auth/two-factor-challenge',
    '/verify-email': 'auth/verify-email',
};

export function resolveComponent(pathname: string): string | null {
    if (exactRoutes[pathname]) {
        return exactRoutes[pathname];
    }

    if (/^\/businesses\/[^/]+$/.test(pathname)) {
        return 'businesses/show';
    }

    return null;
}
