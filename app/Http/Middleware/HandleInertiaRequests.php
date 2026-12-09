<?php

namespace App\Http\Middleware;

use App\Models\Client;
use App\Models\EmailInboxMessage;
use App\Models\Policy;
use App\Models\Risk;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $alfaContext = null;

        if ($user) {
            $clients = Client::query()
                ->select(['id', 'code', 'name', 'client_type', 'status'])
                ->orderBy('name')
                ->get();

            $selectedClientCode = (string) $request->query('client', 'all');
            if ($selectedClientCode !== 'all' && ! $clients->contains('code', $selectedClientCode)) {
                $selectedClientCode = 'all';
            }

            $unreadInboxCount = EmailInboxMessage::query()->where('is_read', false)->count();

            $expiringPolicies = Policy::query()
                ->with('client:id,code,name')
                ->whereDate('expiry_date', '<=', now()->addDays(30))
                ->orderBy('expiry_date')
                ->limit(5)
                ->get()
                ->map(fn (Policy $p) => [
                    'id' => 'pol-'.$p->id,
                    'title' => "Policy {$p->policy_number} expiring",
                    'detail' => ($p->client?->name ?? 'Client').' · '.$p->expiry_date?->format('d M Y'),
                    'severity' => 'high',
                    'href' => '/policies',
                ]);

            $extremeRisks = Risk::query()
                ->with('client:id,code,name')
                ->where('status', 'open')
                ->whereIn('severity', ['extreme', 'high'])
                ->orderByDesc('risk_score')
                ->limit(4)
                ->get()
                ->map(fn (Risk $r) => [
                    'id' => 'risk-'.$r->id,
                    'title' => "{$r->risk_code}: {$r->title}",
                    'detail' => ($r->client?->name ?? 'Client').' · '.ucfirst($r->severity)." ({$r->risk_score})",
                    'severity' => $r->severity === 'extreme' ? 'critical' : 'high',
                    'href' => '/risks',
                ]);

            $notifications = $expiringPolicies->concat($extremeRisks)->values();

            $alfaContext = [
                'clients' => $clients,
                'selectedClientCode' => $selectedClientCode,
                'portfolioCount' => $clients->count(),
                'unreadInboxCount' => $unreadInboxCount,
                'notifications' => $notifications,
                'currentDate' => now()->format('d M Y'),
            ];
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'alfaContext' => $alfaContext,
        ];
    }
}
