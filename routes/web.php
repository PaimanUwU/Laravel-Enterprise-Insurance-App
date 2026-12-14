<?php

use App\Http\Controllers\AlphaTechController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [AlphaTechController::class, 'dashboard'])->name('dashboard');
    Route::post('dashboard/layout', [AlphaTechController::class, 'saveDashboardLayout'])->name('dashboard.layout');
    Route::redirect('workspace', '/dashboard')->name('workspace');

    Route::get('businesses', [AlphaTechController::class, 'businesses'])->name('businesses.index');
    Route::post('businesses', [AlphaTechController::class, 'storeBusiness'])->name('businesses.store');
    Route::get('businesses/documents/{document}', [AlphaTechController::class, 'downloadBusinessDocument'])->name('businesses.documents.download');
    Route::get('businesses/{client:code}', [AlphaTechController::class, 'businessDetails'])->name('businesses.show');
    Route::post('businesses/{client}/documents', [AlphaTechController::class, 'storeBusinessDocument'])->name('businesses.documents.store');

    Route::get('policies', [AlphaTechController::class, 'policies'])->name('policies.index');
    Route::get('risks', [AlphaTechController::class, 'risks'])->name('risks.index');
    Route::get('assets', [AlphaTechController::class, 'assets'])->name('assets.index');
    Route::get('employee-benefits', [AlphaTechController::class, 'employeeBenefits'])->name('employee-benefits.index');
    Route::get('claims', [AlphaTechController::class, 'claims'])->name('claims.index');
    Route::get('payments', [AlphaTechController::class, 'payments'])->name('payments.index');
    Route::get('reports', [AlphaTechController::class, 'reports'])->name('reports.index');
    Route::get('declarations', [AlphaTechController::class, 'declarations'])->name('declarations.index');
    Route::get('calculators', [AlphaTechController::class, 'calculators'])->name('calculators.index');

    Route::get('inbox', [AlphaTechController::class, 'inbox'])->name('inbox.index');
    Route::patch('inbox/{message}/toggle-read', [AlphaTechController::class, 'toggleInboxRead'])->name('inbox.toggle-read');

    Route::get('pdpa', [AlphaTechController::class, 'pdpa'])->name('pdpa.index');
    Route::post('pdpa/consents', [AlphaTechController::class, 'storePdpaConsent'])->name('pdpa.consents.store');

    Route::get('team', [AlphaTechController::class, 'team'])->name('team.index');
    Route::patch('team/features/{feature}/toggle', [AlphaTechController::class, 'toggleFeature'])->name('team.features.toggle');

    Route::get('system-status', [AlphaTechController::class, 'systemStatus'])->name('system-status');

    Route::get('assistant', [AlphaTechController::class, 'assistant'])->name('assistant.index');
    Route::post('assistant/messages', [AlphaTechController::class, 'storeAssistantMessage'])->name('assistant.messages.store');
    Route::delete('assistant/{conversation}', [AlphaTechController::class, 'deleteAssistantConversation'])->name('assistant.destroy');
});

require __DIR__.'/settings.php';
