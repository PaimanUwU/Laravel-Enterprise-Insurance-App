<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\AssistantConversation;
use App\Models\AssistantMessage;
use App\Models\CalculatorRate;
use App\Models\Claim;
use App\Models\Client;
use App\Models\ClientEmail;
use App\Models\ClientEmailAddress;
use App\Models\Document;
use App\Models\EbBilling;
use App\Models\EbClaim;
use App\Models\EbMember;
use App\Models\EbMovement;
use App\Models\EbRequest;
use App\Models\EbScheme;
use App\Models\EmailInboxMessage;
use App\Models\Insurer;
use App\Models\PaymentTerm;
use App\Models\PdpaAccessLog;
use App\Models\PdpaConsent;
use App\Models\PdpaErasureRequest;
use App\Models\Policy;
use App\Models\PremiumPayment;
use App\Models\RecordDeclaration;
use App\Models\Risk;
use App\Models\Stakeholder;
use App\Models\SystemFeature;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\WorkspaceLayout;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AlphaTechController extends Controller
{
    protected function resolveSelectedClient(Request $request): ?Client
    {
        $code = (string) $request->query('client', 'all');
        if ($code === 'all' || $code === '') {
            return null;
        }

        return Client::query()->where('code', $code)->first();
    }

    public function dashboard(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);
        $clientId = $selectedClient?->id;
        $today = now()->startOfDay();

        $policiesQuery = Policy::query()
            ->with(['client:id,code,name', 'insurer:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId));
        $policies = $policiesQuery->get();

        $activePolicies = $policies->whereIn('status', ['active', 'pending_renewal']);
        $annualPremiums = (float) $activePolicies->sum('annual_premium');
        $insurerCount = $activePolicies->pluck('insurer_id')->filter()->unique()->count();

        $expiring30 = $activePolicies->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->lte($today->copy()->addDays(30)))->count();
        $expiring60 = $activePolicies->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->gt($today->copy()->addDays(30)) && $p->expiry_date->lte($today->copy()->addDays(60)))->count();
        $expiring90 = $activePolicies->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->gt($today->copy()->addDays(60)) && $p->expiry_date->lte($today->copy()->addDays(90)))->count();

        $assets = Asset::query()
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();
        $recordedAssetValue = (float) $assets->sum('recorded_value');
        $insuredAssetValue = (float) $assets->sum('insured_value');
        $insuredPct = $recordedAssetValue > 0 ? round(($insuredAssetValue / $recordedAssetValue) * 100) : 0;

        $claims = Claim::query()
            ->with(['client:id,code,name', 'policy:id,policy_number'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();
        $openClaims = $claims->where('is_closed', false);
        $outstandingClaimsTotal = (float) $openClaims->sum('claimed_amount');

        $risks = Risk::query()
            ->with('client:id,code,name')
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->where('status', 'open')
            ->get();

        $riskCounts = [
            'extreme' => $risks->where('severity', 'extreme')->count(),
            'high' => $risks->where('severity', 'high')->count(),
            'medium' => $risks->where('severity', 'medium')->count(),
            'low' => $risks->where('severity', 'low')->count(),
        ];

        // 5x5 Heat Map cells (likelihood 5..1, impact 1..5)
        $heatMap = [];
        for ($l = 5; $l >= 1; $l--) {
            for ($i = 1; $i <= 5; $i++) {
                $score = $l * $i;
                $band = $score >= 20 ? 'Crit' : ($score >= 10 ? 'High' : ($score >= 5 ? 'Med' : 'Low'));
                $heatMap[] = [
                    'likelihood' => $l,
                    'impact' => $i,
                    'score' => $score,
                    'band' => $band,
                    'count' => $risks->where('likelihood', $l)->where('impact', $i)->count(),
                ];
            }
        }

        // Action required items (with explicit overdue vs upcoming timing)
        $actionItems = collect();
        foreach ($activePolicies as $p) {
            if ($p->expiry_date && $p->expiry_date->lte($today->copy()->addDays(30))) {
                $expDay = $p->expiry_date->copy()->startOfDay();
                $daysDiff = (int) $today->diffInDays($expDay, false);
                $isOverdue = $daysDiff < 0;
                $actionItems->push([
                    'id' => 'policy-exp-'.$p->id,
                    'title' => "{$p->policy_number} · {$p->insurance_class}",
                    'subtitle' => ($p->client?->name ?? 'Client').' · Exp '.$p->expiry_date->format('d M Y'),
                    'priority' => $isOverdue || $daysDiff <= 14 ? 'critical' : 'high',
                    'isOverdue' => $isOverdue,
                    'daysDelta' => abs($daysDiff),
                    'timingLabel' => $isOverdue
                        ? 'Overdue '.abs($daysDiff).'d'
                        : ($daysDiff === 0 ? 'Due today' : "Due in {$daysDiff}d"),
                    'tag' => 'Renewal',
                    'href' => '/policies',
                ]);
            }
            if (in_array($p->payment_status, ['unpaid', 'part_paid', 'overdue'], true) && $p->payment_due_date && $p->payment_due_date->lte($today->copy()->addDays(14))) {
                $dueDay = $p->payment_due_date->copy()->startOfDay();
                $daysDiff = (int) $today->diffInDays($dueDay, false);
                $isOverdue = $daysDiff < 0;
                $balance = max(0, (float) $p->total_payable - (float) $p->paid_amount);
                $actionItems->push([
                    'id' => 'payment-due-'.$p->id,
                    'title' => "Payment: {$p->policy_number}",
                    'subtitle' => ($p->client?->name ?? 'Client').' · RM '.number_format($balance, 0).' · Due '.$p->payment_due_date->format('d M Y'),
                    'priority' => $isOverdue ? 'critical' : 'high',
                    'isOverdue' => $isOverdue,
                    'daysDelta' => abs($daysDiff),
                    'timingLabel' => $isOverdue
                        ? 'Overdue '.abs($daysDiff).'d'
                        : ($daysDiff === 0 ? 'Due today' : "Due in {$daysDiff}d"),
                    'tag' => 'Payment',
                    'href' => '/payments',
                ]);
            }
        }
        foreach ($risks->whereIn('severity', ['extreme', 'high'])->take(4) as $r) {
            $actionItems->push([
                'id' => 'risk-'.$r->id,
                'title' => "{$r->risk_code} · {$r->title}",
                'subtitle' => ($r->client?->name ?? 'Client').' · Score '.$r->risk_score,
                'priority' => $r->severity === 'extreme' ? 'critical' : 'high',
                'isOverdue' => false,
                'daysDelta' => 999,
                'timingLabel' => $r->severity === 'extreme' ? 'Critical risk' : 'High risk',
                'tag' => 'Risk',
                'href' => '/risks',
            ]);
        }

        $actionItems = $actionItems
            ->sortBy(fn (array $item) => [
                $item['isOverdue'] ? 0 : 1,
                $item['priority'] === 'critical' ? 0 : 1,
                $item['isOverdue'] ? -$item['daysDelta'] : $item['daysDelta'],
            ])
            ->values();

        $overduePaymentsCount = $policies
            ->whereIn('payment_status', ['unpaid', 'part_paid', 'overdue'])
            ->filter(fn (Policy $p) => $p->payment_due_date && $p->payment_due_date->lt($today))
            ->count();

        $nearestRenewalDays = $activePolicies
            ->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->gte($today) && $p->expiry_date->lte($today->copy()->addDays(30)))
            ->map(fn (Policy $p) => (int) $today->diffInDays($p->expiry_date->copy()->startOfDay(), false))
            ->min();

        // Renewal pipeline next 12 months
        $pipeline = [];
        for ($m = 0; $m < 12; $m++) {
            $monthStart = $today->copy()->startOfMonth()->addMonths($m);
            $monthEnd = $monthStart->copy()->endOfMonth();
            $monthPolicies = $activePolicies->filter(
                fn (Policy $p) => $p->expiry_date && $p->expiry_date->between($monthStart, $monthEnd)
            );
            $pipeline[] = [
                'key' => $monthStart->format('Y-m'),
                'label' => $monthStart->format('M'),
                'fullLabel' => $monthStart->format('F Y'),
                'premium' => (float) $monthPolicies->sum('annual_premium'),
                'count' => $monthPolicies->count(),
                'isCurrent' => $m === 0,
            ];
        }

        // Calendar policy expiry events
        $calendarPolicies = $activePolicies
            ->filter(fn (Policy $p) => $p->expiry_date !== null)
            ->map(fn (Policy $p) => [
                'id' => $p->id,
                'policyNumber' => $p->policy_number,
                'clientName' => $p->client?->name ?? '',
                'insuranceClass' => $p->insurance_class,
                'expiryDate' => $p->expiry_date->format('Y-m-d'),
                'isUrgent' => $p->expiry_date->lte($today->copy()->addDays(30)),
            ])
            ->values();

        // Annual premium by class
        $premiumByClass = $activePolicies
            ->groupBy('insurance_class')
            ->map(fn ($group, $cls) => [
                'insuranceClass' => $cls,
                'premium' => (float) $group->sum('annual_premium'),
                'count' => $group->count(),
            ])
            ->sortByDesc('premium')
            ->values();

        // Premium payments summary
        $unpaidPolicies = $policies->whereIn('payment_status', ['unpaid', 'part_paid', 'overdue']);
        $outstandingPremium = (float) $unpaidPolicies->sum(fn (Policy $p) => max(0, (float) $p->total_payable - (float) $p->paid_amount));
        $dueWithin14 = (float) $unpaidPolicies
            ->filter(fn (Policy $p) => $p->payment_due_date && $p->payment_due_date->gte($today) && $p->payment_due_date->lte($today->copy()->addDays(14)))
            ->sum(fn (Policy $p) => max(0, (float) $p->total_payable - (float) $p->paid_amount));
        $pastDeadline = (float) $unpaidPolicies
            ->filter(fn (Policy $p) => $p->payment_due_date && $p->payment_due_date->lt($today))
            ->sum(fn (Policy $p) => max(0, (float) $p->total_payable - (float) $p->paid_amount));
        $received30 = (float) PremiumPayment::query()
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->whereDate('payment_date', '>=', $today->copy()->subDays(30))
            ->sum('amount');

        // Claims by status
        $claimsByStatus = [
            ['key' => 'notified', 'label' => 'Notified', 'count' => $claims->where('status', 'notified')->count()],
            ['key' => 'documents_pending', 'label' => 'Documents Pending', 'count' => $claims->where('status', 'documents_pending')->count()],
            ['key' => 'under_assessment', 'label' => 'Under Assessment', 'count' => $claims->where('status', 'under_assessment')->count()],
            ['key' => 'settled', 'label' => 'Settled', 'count' => $claims->where('status', 'settled')->count()],
        ];

        $renewals60 = $activePolicies
            ->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->lte($today->copy()->addDays(60)))
            ->map(fn (Policy $p) => [
                'id' => $p->id,
                'policyNumber' => $p->policy_number,
                'client' => $p->client?->name,
                'class' => $p->insurance_class,
                'expiryDate' => $p->expiry_date?->format('d M Y'),
                'premium' => (float) $p->annual_premium,
            ])
            ->values();

        $recentDeclarations = RecordDeclaration::query()
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest('entered_at')
            ->limit(5)
            ->get(['id', 'declaration_date', 'declarant_name', 'module', 'action', 'record_reference']);

        $savedLayouts = WorkspaceLayout::query()
            ->where('user_id', $request->user()->id)
            ->where('tab_name', 'like', 'dashboard_%')
            ->get()
            ->keyBy('tab_name');

        return Inertia::render('dashboard', [
            'kpis' => [
                'activePolicies' => $activePolicies->count(),
                'annualPremiums' => $annualPremiums,
                'insurerCount' => $insurerCount,
                'expiring30' => $expiring30,
                'expiring60' => $expiring60,
                'expiring90' => $expiring90,
                'insuredAssetValue' => $insuredAssetValue,
                'recordedAssetValue' => $recordedAssetValue,
                'insuredPct' => $insuredPct,
                'outstandingClaimsTotal' => $outstandingClaimsTotal,
                'openClaimsCount' => $openClaims->count(),
                'riskCounts' => $riskCounts,
            ],
            'summary' => [
                'criticalCount' => $actionItems->where('priority', 'critical')->count(),
                'highPriorityCount' => $actionItems->where('priority', 'high')->count(),
                'renewals30' => $expiring30,
                'overduePaymentsCount' => $overduePaymentsCount,
                'nearestRenewalDays' => $nearestRenewalDays,
                'overdueActionCount' => $actionItems->where('isOverdue', true)->count(),
                'upcomingActionCount' => $actionItems->where('isOverdue', false)->count(),
                'todayIso' => $today->format('Y-m-d'),
            ],
            'actionItems' => $actionItems->values(),
            'calendarPolicies' => $calendarPolicies,
            'heatMap' => $heatMap,
            'pipeline' => $pipeline,
            'premiumByClass' => $premiumByClass,
            'paymentSummary' => [
                'outstanding' => $outstandingPremium,
                'dueWithin14' => $dueWithin14,
                'pastDeadline' => $pastDeadline,
                'received30' => $received30,
            ],
            'claimsByStatus' => $claimsByStatus,
            'renewals60' => $renewals60,
            'recentDeclarations' => $recentDeclarations,
            'savedLayouts' => $savedLayouts,
        ]);
    }

    public function saveDashboardLayout(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'tab_name' => ['required', 'string', 'in:dashboard_overview,dashboard_analysis,dashboard_operations'],
            'panels' => ['required', 'array'],
            'panels.*.id' => ['required', 'string', 'max:64'],
            'panels.*.type' => ['required', 'string', 'max:64'],
            'panels.*.span' => ['required', 'integer', 'in:4,5,6,7,8,12'],
            'dismissed_guide' => ['sometimes', 'boolean'],
        ]);

        WorkspaceLayout::query()->updateOrCreate(
            ['user_id' => $request->user()->id, 'tab_name' => $validated['tab_name']],
            [
                'layout_config' => ['panels' => $validated['panels']],
                'dismissed_guide' => (bool) ($validated['dismissed_guide'] ?? false),
            ]
        );

        return back()->with('toast', ['type' => 'success', 'message' => 'Dashboard layout saved.']);
    }

    public function workspace(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);
        $clientId = $selectedClient?->id;

        $layouts = WorkspaceLayout::query()
            ->where('user_id', $request->user()->id)
            ->get()
            ->keyBy('tab_name');

        $policies = Policy::query()
            ->with(['client:id,code,name', 'insurer:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();
        $risks = Risk::query()->when($clientId, fn ($q) => $q->where('client_id', $clientId))->where('status', 'open')->get();
        $assets = Asset::query()->when($clientId, fn ($q) => $q->where('client_id', $clientId))->get();
        $claims = Claim::query()->when($clientId, fn ($q) => $q->where('client_id', $clientId))->where('is_closed', false)->get();

        $today = now()->startOfDay();
        $renewals60 = $policies
            ->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->lte($today->copy()->addDays(60)))
            ->map(fn (Policy $p) => [
                'id' => $p->id,
                'policyNumber' => $p->policy_number,
                'client' => $p->client?->name,
                'class' => $p->insurance_class,
                'expiryDate' => $p->expiry_date?->format('d M Y'),
                'premium' => (float) $p->annual_premium,
            ])
            ->values();

        return Inertia::render('workspace', [
            'layouts' => $layouts,
            'metrics' => [
                'activePolicies' => $policies->whereIn('status', ['active', 'pending_renewal'])->count(),
                'renewals30' => $policies->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->lte($today->copy()->addDays(30)))->count(),
                'outstandingPremium' => (float) $policies->whereIn('payment_status', ['unpaid', 'part_paid', 'overdue'])->sum(fn (Policy $p) => max(0, (float) $p->total_payable - (float) $p->paid_amount)),
                'openClaims' => $claims->count(),
                'openClaimsAmount' => (float) $claims->sum('claimed_amount'),
                'highExtremeRisks' => $risks->whereIn('severity', ['extreme', 'high'])->count(),
                'assetsWithoutInsurance' => $assets->where('coverage_status', 'uninsured')->count(),
            ],
            'renewals60' => $renewals60,
            'risks' => $risks->map(fn (Risk $r) => [
                'id' => $r->id,
                'likelihood' => $r->likelihood,
                'impact' => $r->impact,
                'severity' => $r->severity,
            ])->values(),
            'declarations' => RecordDeclaration::query()->latest('entered_at')->limit(5)->get(),
        ]);
    }

    public function clients(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $clients = Client::query()
            ->with(['accountManager:id,name', 'parentClient:id,code,name'])
            ->withCount([
                'policies as active_policies_count' => fn ($q) => $q->whereIn('status', ['active', 'pending_renewal']),
                'claims as open_claims_count' => fn ($q) => $q->where('is_closed', false),
                'risks as open_risks_count' => fn ($q) => $q->where('status', 'open'),
            ])
            ->withSum(['policies as total_premium' => fn ($q) => $q->whereIn('status', ['active', 'pending_renewal'])], 'annual_premium')
            ->when($selectedClient, fn ($q) => $q->where('id', $selectedClient->id))
            ->orderBy('name')
            ->get();

        return Inertia::render('clients/index', [
            'clients' => $clients,
            'managers' => User::query()->whereIn('role', ['admin', 'editor'])->select(['id', 'name'])->get(),
        ]);
    }

    public function storeClient(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:32', 'unique:clients,code'],
            'name' => ['required', 'string', 'max:255'],
            'client_type' => ['required', 'in:corporate,sme,individual'],
            'status' => ['required', 'in:new_client,existing_client'],
            'person_in_charge' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
        ]);

        Client::query()->create([
            ...$validated,
            'alfa_account_manager_id' => $request->user()->id,
        ]);

        return back()->with('toast', ['type' => 'success', 'message' => 'Client added to directory.']);
    }

    public function businesses(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $groupRoot = $selectedClient?->parentClient ?? $selectedClient;

        if (! $groupRoot) {
            $groupRoot = Client::query()
                ->where('is_group', true)
                ->orderBy('name')
                ->first()
                ?? Client::query()->orderBy('name')->first();
        }

        $companies = Client::query()
            ->with(['accountManager:id,name', 'parentClient:id,code,name'])
            ->withCount([
                'policies as active_policies_count' => fn ($q) => $q->whereIn('status', ['active', 'pending_renewal']),
                'claims as open_claims_count' => fn ($q) => $q->where('is_closed', false),
            ])
            ->when($groupRoot, fn ($q) => $q->where(
                fn ($sub) => $sub->where('id', $groupRoot->id)
                    ->orWhere('parent_client_id', $groupRoot->id)
            ))
            ->orderBy('name')
            ->get()
            ->sortBy(fn (Client $client) => $client->id === $groupRoot?->id ? 0 : 1)
            ->values()
            ->map(fn (Client $client) => [
                'id' => $client->id,
                'code' => $client->code,
                'name' => $client->name,
                'client_type' => $client->client_type,
                'status' => $client->status,
                'industry' => $client->industry,
                'is_group' => $client->is_group,
                'relationship' => $this->businessRelationship($client),
                'parent_company' => $client->parentClient?->name,
                'account_manager' => $client->accountManager?->name,
                'active_policies_count' => $client->active_policies_count,
                'open_claims_count' => $client->open_claims_count,
            ]);

        return Inertia::render('businesses/index', [
            'companies' => $companies,
            'group' => [
                'name' => $groupRoot ? $this->businessGroupName($groupRoot) : 'Businesses',
                'parent_company' => $groupRoot?->name,
                'count' => $companies->count(),
            ],
            'parents' => Client::query()
                ->where('is_group', true)
                ->orWhereNull('parent_client_id')
                ->orderBy('name')
                ->get(['id', 'code', 'name']),
            'default_parent_id' => $groupRoot?->id,
        ]);
    }

    public function storeBusiness(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'registration_no' => ['required', 'string', 'max:64'],
            'parent_client_id' => ['required', 'exists:clients,id'],
            'industry' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:1000'],
            'person_in_charge' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:64'],
        ]);

        $client = Client::query()->create([
            ...$validated,
            'code' => $this->generateClientCode($validated['name']),
            'client_type' => 'corporate',
            'status' => 'new_client',
            'is_group' => false,
            'alfa_account_manager_id' => $request->user()->id,
        ]);

        return back()->with('toast', [
            'type' => 'success',
            'message' => $client->name.' registered under the group.',
        ]);
    }

    protected function generateClientCode(string $name): string
    {
        $base = Str::of($name)
            ->replaceMatches('/\b(BERHAD|BHD|SDN|SENDIRIAN)\b/i', '')
            ->squish()
            ->slug('-')
            ->upper()
            ->limit(24, '')
            ->toString();

        $base = $base === '' ? 'BUSINESS' : $base;
        $code = $base;
        $suffix = 2;

        while (Client::withTrashed()->where('code', $code)->exists()) {
            $code = $base.'-'.$suffix;
            $suffix++;
        }

        return $code;
    }

    public function businessDetails(Client $client): Response
    {
        $client->load(['accountManager:id,name', 'parentClient:id,code,name']);
        $client->loadCount([
            'policies as active_policies_count' => fn ($q) => $q->whereIn('status', ['active', 'pending_renewal']),
            'claims as open_claims_count' => fn ($q) => $q->where('is_closed', false),
        ]);

        $groupRoot = $client->parentClient ?? $client;

        $documents = Document::query()
            ->with('uploader:id,name')
            ->where('client_id', $client->id)
            ->latest()
            ->get()
            ->map(fn (Document $document) => [
                'id' => $document->id,
                'title' => $document->title,
                'file_name' => $document->file_name,
                'mime_type' => $document->mime_type,
                'file_size' => $document->file_size,
                'category' => $document->category,
                'uploaded_by' => $document->uploader?->name,
                'uploaded_at' => $document->created_at?->format('d M Y'),
                'available' => Storage::disk('local')->exists($document->file_path),
            ]);

        return Inertia::render('businesses/show', [
            'business' => [
                'id' => $client->id,
                'code' => $client->code,
                'name' => $client->name,
                'client_type' => $client->client_type,
                'status' => $client->status,
                'is_group' => $client->is_group,
                'registration_no' => $client->registration_no,
                'industry' => $client->industry,
                'person_in_charge' => $client->person_in_charge,
                'phone' => $client->phone,
                'email' => $client->email,
                'address' => $client->address,
                'state' => $client->state,
                'notes' => $client->notes,
                'relationship' => $this->businessRelationship($client),
                'parent_company' => $client->parentClient?->name,
                'group_name' => $this->businessGroupName($groupRoot),
                'account_manager' => $client->accountManager?->name,
                'active_policies_count' => $client->active_policies_count,
                'open_claims_count' => $client->open_claims_count,
            ],
            'documents' => $documents,
        ]);
    }

    public function storeBusinessDocument(Request $request, Client $client): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'file' => ['required', 'file', 'max:20480'],
        ]);

        $file = $validated['file'];
        $path = $file->store('business-documents/'.$client->code, 'local');

        Document::query()->create([
            'client_id' => $client->id,
            'documentable_type' => Client::class,
            'documentable_id' => $client->id,
            'category' => 'business_document',
            'title' => $validated['title'],
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'mime_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize() ?? 0,
            'visible_to_hr' => false,
            'storage_provider' => 'local',
            'uploaded_by' => $request->user()->id,
        ]);

        return back()->with('toast', ['type' => 'success', 'message' => 'Document stored for '.$client->name.'.']);
    }

    public function downloadBusinessDocument(Request $request, Document $document): StreamedResponse
    {
        $disk = Storage::disk('local');

        abort_unless($disk->exists($document->file_path), 404);

        return $request->boolean('inline')
            ? $disk->response($document->file_path, $document->file_name)
            : $disk->download($document->file_path, $document->file_name);
    }

    protected function businessRelationship(Client $client): string
    {
        if ($client->is_group) {
            return 'Parent company';
        }

        return $client->parent_client_id ? 'Subsidiary' : 'Direct client';
    }

    protected function businessGroupName(Client $client): string
    {
        $name = Str::of($client->name)
            ->replaceMatches('/\b(BERHAD|BHD|SDN\.?|SENDIRIAN)\b/i', '')
            ->squish()
            ->title()
            ->toString();

        return $name === '' ? $client->name : $name.' Group';
    }

    public function policies(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $policies = Policy::query()
            ->with(['client:id,code,name,status', 'insurer:id,code,name', 'accountManager:id,name'])
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->orderBy('expiry_date')
            ->get();

        return Inertia::render('policies/index', [
            'policies' => $policies,
            'insurers' => Insurer::query()->select(['id', 'code', 'name'])->orderBy('name')->get(),
            'managers' => User::query()->whereIn('role', ['admin', 'editor'])->select(['id', 'name'])->get(),
        ]);
    }

    public function risks(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $risks = Risk::query()
            ->with(['client:id,code,name', 'policy:id,policy_number'])
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->orderByDesc('risk_score')
            ->get();

        return Inertia::render('risks/index', [
            'risks' => $risks,
        ]);
    }

    public function assets(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $assets = Asset::query()
            ->with(['client:id,code,name', 'policy:id,policy_number'])
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->orderByDesc('recorded_value')
            ->get();

        return Inertia::render('assets/index', [
            'assets' => $assets,
        ]);
    }

    public function employeeBenefits(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);
        $clientId = $selectedClient?->id;

        $schemes = EbScheme::query()
            ->with(['client:id,code,name', 'insurer:id,code,name'])
            ->withCount('members')
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();

        $members = EbMember::query()
            ->with(['scheme:id,scheme_code,name', 'client:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();

        $movements = EbMovement::query()
            ->with(['scheme:id,scheme_code,name', 'client:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest()
            ->get();

        $ebClaims = EbClaim::query()
            ->with(['scheme:id,scheme_code,name', 'member:id,full_name', 'client:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest()
            ->get();

        $ebRequests = EbRequest::query()
            ->with(['scheme:id,scheme_code,name', 'client:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest()
            ->get();

        $billings = EbBilling::query()
            ->with(['scheme:id,scheme_code,name', 'client:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest('billing_date')
            ->get();

        return Inertia::render('employee-benefits/index', [
            'schemes' => $schemes,
            'members' => $members,
            'movements' => $movements,
            'ebClaims' => $ebClaims,
            'ebRequests' => $ebRequests,
            'billings' => $billings,
        ]);
    }

    public function claims(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $claims = Claim::query()
            ->with(['client:id,code,name', 'policy:id,policy_number,insurance_class', 'insurer:id,code,name'])
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->orderByDesc('notified_date')
            ->get();

        return Inertia::render('claims/index', [
            'claims' => $claims,
        ]);
    }

    public function payments(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);
        $clientId = $selectedClient?->id;

        $policies = Policy::query()
            ->with(['client:id,code,name', 'insurer:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->orderBy('payment_due_date')
            ->get();

        $paymentTerms = PaymentTerm::query()->orderBy('insurance_class')->get();
        $recentPayments = PremiumPayment::query()
            ->with(['client:id,code,name', 'policy:id,policy_number'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest('payment_date')
            ->get();

        return Inertia::render('payments/index', [
            'policies' => $policies,
            'paymentTerms' => $paymentTerms,
            'recentPayments' => $recentPayments,
        ]);
    }

    public function reports(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);
        $clientId = $selectedClient?->id;
        $windowDays = (int) $request->query('window', 90);
        $today = now()->startOfDay();

        $policies = Policy::query()
            ->with(['client:id,code,name', 'insurer:id,code,name'])
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();
        $risks = Risk::query()->with('client:id,code,name')->when($clientId, fn ($q) => $q->where('client_id', $clientId))->where('status', 'open')->get();
        $claims = Claim::query()->with('client:id,code,name')->when($clientId, fn ($q) => $q->where('client_id', $clientId))->get();
        $assets = Asset::query()->when($clientId, fn ($q) => $q->where('client_id', $clientId))->get();

        $activePolicies = $policies->whereIn('status', ['active', 'pending_renewal']);
        $renewalsInWindow = $activePolicies->filter(
            fn (Policy $p) => $p->expiry_date && $p->expiry_date->lte($today->copy()->addDays($windowDays))
        )->values();
        $outstandingPayments = $policies->whereIn('payment_status', ['unpaid', 'part_paid', 'overdue'])->values();

        $recordedAsset = (float) $assets->sum('recorded_value');
        $insuredAsset = (float) $assets->sum('insured_value');

        return Inertia::render('reports/index', [
            'windowDays' => $windowDays,
            'summary' => [
                'annualPremium' => (float) $activePolicies->sum('annual_premium'),
                'activeCount' => $activePolicies->count(),
                'lapsedCount' => $policies->where('status', 'lapsed')->count(),
                'renewalsCount' => $renewalsInWindow->count(),
                'renewalsPremium' => (float) $renewalsInWindow->sum('annual_premium'),
                'highRisksCount' => $risks->whereIn('severity', ['high', 'extreme'])->count(),
                'openClaimsCount' => $claims->where('is_closed', false)->count(),
                'openClaimsAmount' => (float) $claims->where('is_closed', false)->sum('claimed_amount'),
                'outstandingPaymentsCount' => $outstandingPayments->count(),
                'recordedAsset' => $recordedAsset,
                'insuredAsset' => $insuredAsset,
                'insuredAssetPct' => $recordedAsset > 0 ? round(($insuredAsset / $recordedAsset) * 100) : 0,
                'uninsuredAssetsCount' => $assets->where('coverage_status', 'uninsured')->count(),
            ],
            'renewalsInWindow' => $renewalsInWindow,
            'outstandingPayments' => $outstandingPayments,
            'majorRisks' => $risks->whereIn('severity', ['high', 'extreme'])->values(),
            'openClaims' => $claims->where('is_closed', false)->values(),
            'premiumByClass' => $activePolicies->groupBy('insurance_class')->map(fn ($g, $cls) => [
                'class' => $cls,
                'count' => $g->count(),
                'premium' => (float) $g->sum('annual_premium'),
            ])->values(),
        ]);
    }

    public function declarations(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $declarations = RecordDeclaration::query()
            ->with('client:id,code,name')
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->latest('entered_at')
            ->get();

        return Inertia::render('declarations/index', [
            'declarations' => $declarations,
        ]);
    }

    public function calculators(): Response
    {
        $rates = CalculatorRate::query()
            ->where('is_active', true)
            ->orderBy('calculator_type')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('calculators/index', [
            'rates' => $rates,
        ]);
    }

    public function inbox(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $messages = EmailInboxMessage::query()
            ->with('client:id,code,name')
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->latest('received_at')
            ->get();

        return Inertia::render('email/inbox', [
            'messages' => $messages,
        ]);
    }

    public function toggleInboxRead(EmailInboxMessage $message): RedirectResponse
    {
        $message->update(['is_read' => ! $message->is_read]);

        return back();
    }

    public function clientEmails(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $emails = ClientEmail::query()
            ->with(['client:id,code,name', 'policy:id,policy_number'])
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->latest('sent_at')
            ->get();

        return Inertia::render('email/client-emails', [
            'emails' => $emails,
        ]);
    }

    public function clientEmailAddresses(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $addresses = ClientEmailAddress::query()
            ->with('client:id,code,name')
            ->when($selectedClient, fn ($q) => $q->where('client_id', $selectedClient->id))
            ->latest()
            ->get();

        $unknownSenders = EmailInboxMessage::query()
            ->where('sender_category', 'unregistered')
            ->latest('received_at')
            ->get();

        return Inertia::render('email/client-email-addresses', [
            'addresses' => $addresses,
            'unknownSenders' => $unknownSenders,
        ]);
    }

    public function storeClientEmailAddress(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'client_id' => ['required', 'exists:clients,id'],
            'email_or_domain' => ['required', 'string', 'max:255', 'unique:client_email_addresses,email_or_domain'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $matchType = str_starts_with(trim($validated['email_or_domain']), '@') ? 'domain' : 'address';

        ClientEmailAddress::query()->create([
            'client_id' => $validated['client_id'],
            'email_or_domain' => trim($validated['email_or_domain']),
            'match_type' => $matchType,
            'note' => $validated['note'] ?? null,
            'added_by' => $request->user()->id,
        ]);

        return back()->with('toast', ['type' => 'success', 'message' => 'Client email address registered.']);
    }

    public function stakeholders(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);

        $stakeholders = Stakeholder::query()
            ->with(['client:id,code,name', 'insurer:id,code,name'])
            ->when($selectedClient, fn ($q) => $q->where(fn ($sub) => $sub->where('client_id', $selectedClient->id)->orWhereNull('client_id')))
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return Inertia::render('stakeholders/index', [
            'stakeholders' => $stakeholders,
            'insurers' => Insurer::query()->select(['id', 'code', 'name'])->orderBy('name')->get(),
        ]);
    }

    public function pdpa(Request $request): Response
    {
        $selectedClient = $this->resolveSelectedClient($request);
        $clientId = $selectedClient?->id;

        $consents = PdpaConsent::query()
            ->with('client:id,code,name')
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest('consented_at')
            ->get();

        $accessLogs = PdpaAccessLog::query()
            ->with('client:id,code,name')
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest('created_at')
            ->limit(50)
            ->get();

        $erasureRequests = PdpaErasureRequest::query()
            ->with('client:id,code,name')
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->latest()
            ->get();

        $retentionRecords = $consents->filter(
            fn (PdpaConsent $c) => $c->retention_until && Carbon::parse($c->retention_until)->lte(now()->addYear())
        )->values();

        return Inertia::render('pdpa/index', [
            'consents' => $consents,
            'accessLogs' => $accessLogs,
            'erasureRequests' => $erasureRequests,
            'retentionRecords' => $retentionRecords,
        ]);
    }

    public function storePdpaConsent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'client_id' => ['required', 'exists:clients,id'],
            'subject_name' => ['required', 'string', 'max:255'],
            'subject_email' => ['nullable', 'email', 'max:255'],
            'consent_type' => ['required', 'string', 'max:64'],
            'legal_basis' => ['required', 'string', 'max:64'],
            'purpose' => ['required', 'string'],
        ]);

        PdpaConsent::query()->create([
            ...$validated,
            'status' => 'active',
            'consented_at' => now(),
            'retention_until' => now()->addYears(7)->toDateString(),
            'recorded_by' => $request->user()->id,
        ]);

        return back()->with('toast', ['type' => 'success', 'message' => 'PDPA consent recorded.']);
    }

    public function team(): Response
    {
        return Inertia::render('team/index', [
            'staffUsers' => User::query()
                ->whereIn('role', ['admin', 'editor', 'viewer'])
                ->orderBy('id')
                ->get(['id', 'name', 'email', 'role', 'status', 'last_login_at']),
            'features' => SystemFeature::query()->orderBy('sort_order')->get(),
            'settings' => SystemSetting::query()->get()->keyBy('key'),
        ]);
    }

    public function toggleFeature(SystemFeature $feature): RedirectResponse
    {
        $feature->update(['is_enabled' => ! $feature->is_enabled]);

        return back()->with('toast', [
            'type' => 'info',
            'message' => "{$feature->name} ".($feature->is_enabled ? 'enabled' : 'disabled').'.',
        ]);
    }

    public function systemStatus(): Response
    {
        $capabilities = [
            ['capability' => 'Dashboard, charts, heat map, calendar, action list', 'detail' => 'Calculated live from the shared records', 'status' => 'WORKING'],
            ['capability' => 'Shared team data', 'detail' => 'PostgreSQL / SQLite relational store with real-time Inertia sync', 'status' => 'WORKING'],
            ['capability' => 'User login & roles', 'detail' => 'Email + password + passkeys per person; admin / editor / viewer; lockout protection', 'status' => 'WORKING'],
            ['capability' => 'Client HR portal (separate client accounts)', 'detail' => 'Client HR users sign in and see only their own company\'s Employee Benefits', 'status' => 'WORKING'],
            ['capability' => 'Search, sort, filter, client selector', 'detail' => 'Fully functional across all registers with persistent client scope', 'status' => 'WORKING'],
            ['capability' => 'Report export', 'detail' => 'CSV / Excel / HTML downloads; each export is written to the access log', 'status' => 'WORKING'],
            ['capability' => 'Summary of Cover (SOC)', 'detail' => 'Per-policy SOC details (sections, risks, sums insured, excess, PIAM codes, clauses)', 'status' => 'WORKING'],
            ['capability' => 'Renewal & premium reminders to clients', 'detail' => 'Sent from Alfa\'s mail server or Client Emails; replies and bounces tracked hourly', 'status' => 'WORKING'],
            ['capability' => 'Automatic client reminders', 'detail' => 'Daily: renewal reminders at CLIENT_REMINDER_DAYS before expiry, premium reminders at PREMIUM_REMINDER_DAYS', 'status' => 'ON'],
            ['capability' => 'Staff notifications', 'detail' => 'Notification bell and daily summary alert listing urgent renewals & risks', 'status' => 'WORKING'],
            ['capability' => 'Protection of personal data (PDPA)', 'detail' => 'NRIC / IC numbers encrypted at rest; consent records; 7-year retention review; access log', 'status' => 'WORKING'],
            ['capability' => 'Audit trail & Record Declarations', 'detail' => 'Every add / change / delete logged in Audit tab and Record Declarations', 'status' => 'WORKING'],
        ];

        return Inertia::render('system-status', [
            'capabilities' => $capabilities,
            'featuresCount' => SystemFeature::query()->where('is_enabled', true)->count(),
            'totalFeatures' => SystemFeature::query()->count(),
        ]);
    }

    public function assistant(Request $request): Response
    {
        $user = $request->user();
        $selectedClient = $this->resolveSelectedClient($request);
        $clientCode = $selectedClient?->code ?? 'all';

        if (AssistantConversation::query()->where('user_id', $user->id)->count() === 0) {
            $c1 = AssistantConversation::query()->create([
                'user_id' => $user->id,
                'title' => 'Q4 Policy Renewals & Expiries',
                'client_code' => 'all',
                'last_message_at' => now()->subMinutes(18),
            ]);
            AssistantMessage::query()->create([
                'assistant_conversation_id' => $c1->id,
                'role' => 'user',
                'content' => 'Which policies are expiring within the next 30 days?',
            ]);
            $reply1 = $this->buildAssistantReply('policies expiring within 30 days', null);
            AssistantMessage::query()->create([
                'assistant_conversation_id' => $c1->id,
                'role' => 'assistant',
                'content' => $reply1['content'],
                'links' => $reply1['links'],
            ]);

            $c2 = AssistantConversation::query()->create([
                'user_id' => $user->id,
                'title' => 'Open Risks & Claims Posture',
                'client_code' => 'all',
                'last_message_at' => now()->subHours(3),
            ]);
            AssistantMessage::query()->create([
                'assistant_conversation_id' => $c2->id,
                'role' => 'user',
                'content' => 'Give me a quick overview of open risks and outstanding claims.',
            ]);
            $reply2 = $this->buildAssistantReply('open risks and claims summary', null);
            AssistantMessage::query()->create([
                'assistant_conversation_id' => $c2->id,
                'role' => 'assistant',
                'content' => $reply2['content'],
                'links' => $reply2['links'],
            ]);
        }

        // If navigated with ?prompt=... from floating bar, start a fresh conversation immediately
        $initialPrompt = trim((string) $request->query('prompt', ''));
        $requestedId = (int) $request->query('c', 0);

        if ($initialPrompt !== '') {
            $conv = AssistantConversation::query()->create([
                'user_id' => $user->id,
                'title' => mb_strimwidth($initialPrompt, 0, 48, '…'),
                'client_code' => $clientCode,
                'last_message_at' => now(),
            ]);
            AssistantMessage::query()->create([
                'assistant_conversation_id' => $conv->id,
                'role' => 'user',
                'content' => $initialPrompt,
            ]);
            $reply = $this->buildAssistantReply($initialPrompt, $selectedClient);
            AssistantMessage::query()->create([
                'assistant_conversation_id' => $conv->id,
                'role' => 'assistant',
                'content' => $reply['content'],
                'links' => $reply['links'],
            ]);
            $requestedId = $conv->id;
        }

        $conversations = AssistantConversation::query()
            ->where('user_id', $user->id)
            ->with(['messages' => fn ($q) => $q->latest('id')->limit(1)])
            ->orderByDesc('last_message_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (AssistantConversation $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'client_code' => $c->client_code,
                'last_message_at' => $c->last_message_at?->toISOString(),
                'preview' => $c->messages->first()?->content ?? 'New conversation',
            ]);

        $activeConversation = null;
        if ($requestedId > 0) {
            $activeConversation = AssistantConversation::query()
                ->where('user_id', $user->id)
                ->with('messages')
                ->find($requestedId);
        } elseif ($request->query('new') !== '1' && $conversations->isNotEmpty()) {
            $activeConversation = AssistantConversation::query()
                ->where('user_id', $user->id)
                ->with('messages')
                ->find($conversations->first()['id']);
        }

        return Inertia::render('assistant/index', [
            'conversations' => $conversations,
            'activeConversation' => $activeConversation ? [
                'id' => $activeConversation->id,
                'title' => $activeConversation->title,
                'client_code' => $activeConversation->client_code,
                'messages' => $activeConversation->messages->map(fn (AssistantMessage $m) => [
                    'id' => $m->id,
                    'role' => $m->role,
                    'content' => $m->content,
                    'links' => $m->links ?? [],
                    'created_at' => $m->created_at?->format('H:i'),
                ])->values(),
            ] : null,
        ]);
    }

    public function storeAssistantMessage(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'conversation_id' => ['nullable', 'integer'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $user = $request->user();
        $selectedClient = $this->resolveSelectedClient($request);
        $clientCode = $selectedClient?->code ?? 'all';

        $conversation = null;
        if (! empty($validated['conversation_id'])) {
            $conversation = AssistantConversation::query()
                ->where('user_id', $user->id)
                ->find($validated['conversation_id']);
        }

        if (! $conversation) {
            $conversation = AssistantConversation::query()->create([
                'user_id' => $user->id,
                'title' => mb_strimwidth(trim($validated['message']), 0, 48, '…'),
                'client_code' => $clientCode,
                'last_message_at' => now(),
            ]);
        }

        AssistantMessage::query()->create([
            'assistant_conversation_id' => $conversation->id,
            'role' => 'user',
            'content' => trim($validated['message']),
        ]);

        $reply = $this->buildAssistantReply($validated['message'], $selectedClient);

        AssistantMessage::query()->create([
            'assistant_conversation_id' => $conversation->id,
            'role' => 'assistant',
            'content' => $reply['content'],
            'links' => $reply['links'],
        ]);

        $conversation->update(['last_message_at' => now()]);

        return redirect()->to('/assistant?c='.$conversation->id.($clientCode !== 'all' ? '&client='.urlencode($clientCode) : ''));
    }

    public function deleteAssistantConversation(Request $request, AssistantConversation $conversation): RedirectResponse
    {
        abort_unless($conversation->user_id === $request->user()->id, 403);
        $conversation->delete();

        $clientCode = (string) $request->query('client', 'all');

        return redirect()->to('/assistant'.($clientCode !== 'all' ? '?client='.urlencode($clientCode) : ''));
    }

    /**
     * Generate a live portfolio-aware reply for the Assistant chat UI.
     *
     * @return array{content: string, links: array<int, array{label: string, href: string}>}
     */
    protected function buildAssistantReply(string $prompt, ?Client $client): array
    {
        $lower = mb_strtolower($prompt);
        $clientId = $client?->id;
        $scopeLabel = $client ? "{$client->name} ({$client->code})" : 'All clients';
        $today = now()->startOfDay();

        $policies = Policy::query()
            ->with('client:id,code,name')
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->get();
        $activePolicies = $policies->whereIn('status', ['active', 'pending_renewal']);
        $expiring30 = $activePolicies->filter(fn (Policy $p) => $p->expiry_date && $p->expiry_date->lte($today->copy()->addDays(30)));

        $risks = Risk::query()
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->where('status', 'open')
            ->get();
        $claims = Claim::query()
            ->when($clientId, fn ($q) => $q->where('client_id', $clientId))
            ->where('is_closed', false)
            ->get();

        if (str_contains($lower, 'expir') || str_contains($lower, 'renew') || str_contains($lower, 'policy') || str_contains($lower, 'policies')) {
            $lines = ["Portfolio scope: {$scopeLabel}"];
            $lines[] = "• Active policies in force: {$activePolicies->count()} (total annual premium RM ".number_format((float) $activePolicies->sum('annual_premium'), 0).')';
            $lines[] = "• Policies expiring within 30 days: {$expiring30->count()}";
            foreach ($expiring30->take(4) as $p) {
                $lines[] = "  – {$p->policy_number} ({$p->insurance_class}) · Exp ".$p->expiry_date?->format('d M Y');
            }
            if ($expiring30->isEmpty()) {
                $lines[] = '• No policies require immediate 30-day renewal action.';
            }

            return [
                'content' => implode("\n", $lines),
                'links' => [
                    ['label' => 'Open Policy Register', 'href' => '/policies'],
                    ['label' => 'View Management Reports', 'href' => '/reports'],
                ],
            ];
        }

        if (str_contains($lower, 'risk') || str_contains($lower, 'heat')) {
            $ext = $risks->where('severity', 'extreme')->count();
            $high = $risks->where('severity', 'high')->count();
            $med = $risks->where('severity', 'medium')->count();
            $low = $risks->where('severity', 'low')->count();

            $content = implode("\n", [
                "Risk posture for {$scopeLabel}:",
                "• Total open risks: {$risks->count()}",
                "• Breakdown: {$ext} Extreme · {$high} High · {$med} Medium · {$low} Low",
                ...$risks->whereIn('severity', ['extreme', 'high'])->take(3)->map(
                    fn (Risk $r) => "  – {$r->risk_code}: {$r->title} (Score {$r->risk_score})"
                )->all(),
            ]);

            return [
                'content' => $content,
                'links' => [
                    ['label' => 'Open Risk Register', 'href' => '/risks'],
                ],
            ];
        }

        if (str_contains($lower, 'pay') || str_contains($lower, 'premium') || str_contains($lower, 'unpaid') || str_contains($lower, 'due')) {
            $unpaid = $policies->whereIn('payment_status', ['unpaid', 'part_paid', 'overdue']);
            $balance = (float) $unpaid->sum(fn (Policy $p) => max(0, (float) $p->total_payable - (float) $p->paid_amount));

            return [
                'content' => implode("\n", [
                    "Premium payment status for {$scopeLabel}:",
                    "• Unpaid / part-paid policies: {$unpaid->count()}",
                    '• Total outstanding balance: RM '.number_format($balance, 0),
                    '• Payment warranties are tracked at 60 days (non-motor) and 7 days grace (motor).',
                ]),
                'links' => [
                    ['label' => 'Open Premium Payments', 'href' => '/payments'],
                ],
            ];
        }

        if (str_contains($lower, 'claim') || str_contains($lower, 'pdpa')) {
            $consents = PdpaConsent::query()->when($clientId, fn ($q) => $q->where('client_id', $clientId))->where('status', 'active')->count();
            $claimedTotal = (float) $claims->sum('claimed_amount');

            return [
                'content' => implode("\n", [
                    "Claims & compliance summary for {$scopeLabel}:",
                    "• Open claims: {$claims->count()} (total claimed RM ".number_format($claimedTotal, 0).')',
                    "• Active PDPA consent records: {$consents}",
                    '• All NRIC fields remain encrypted at rest with 7-year retention tracking.',
                ]),
                'links' => [
                    ['label' => 'Open Claims Tracking', 'href' => '/claims'],
                    ['label' => 'Open PDPA Centre', 'href' => '/pdpa'],
                ],
            ];
        }

        $clientCount = Client::query()->count();
        $assetsValue = (float) Asset::query()->when($clientId, fn ($q) => $q->where('client_id', $clientId))->sum('insured_value');

        return [
            'content' => implode("\n", [
                "Here is the live snapshot for {$scopeLabel}:",
                "• Portfolio clients: {$clientCount}",
                "• Active policies: {$activePolicies->count()} (RM ".number_format((float) $activePolicies->sum('annual_premium'), 0).' annual premium)',
                '• Insured asset value: RM '.number_format($assetsValue, 0),
                "• Open claims: {$claims->count()} · Open risks: {$risks->count()}",
                'Ask me specifically about renewals, risks, claims, unpaid premiums, or PDPA compliance.',
            ]),
            'links' => [
                ['label' => 'Dashboard', 'href' => '/dashboard'],
                ['label' => 'Policy Register', 'href' => '/policies'],
                ['label' => 'Risk Register', 'href' => '/risks'],
            ],
        ];
    }
}
