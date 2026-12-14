import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
export const dashboard = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

dashboard.definition = {
    methods: ["get","head"],
    url: '/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
dashboard.url = (options?: RouteQueryOptions) => {
    return dashboard.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
dashboard.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
dashboard.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboard.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
const dashboardForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
dashboardForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::dashboard
* @see app/Http/Controllers/AlphaTechController.php:52
* @route '/dashboard'
*/
dashboardForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

dashboard.form = dashboardForm

/**
* @see \App\Http\Controllers\AlphaTechController::saveDashboardLayout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
export const saveDashboardLayout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveDashboardLayout.url(options),
    method: 'post',
})

saveDashboardLayout.definition = {
    methods: ["post"],
    url: '/dashboard/layout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AlphaTechController::saveDashboardLayout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
saveDashboardLayout.url = (options?: RouteQueryOptions) => {
    return saveDashboardLayout.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::saveDashboardLayout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
saveDashboardLayout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveDashboardLayout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::saveDashboardLayout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
const saveDashboardLayoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveDashboardLayout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::saveDashboardLayout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
saveDashboardLayoutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveDashboardLayout.url(options),
    method: 'post',
})

saveDashboardLayout.form = saveDashboardLayoutForm

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
export const policies = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: policies.url(options),
    method: 'get',
})

policies.definition = {
    methods: ["get","head"],
    url: '/policies',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
policies.url = (options?: RouteQueryOptions) => {
    return policies.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
policies.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: policies.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
policies.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: policies.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
const policiesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: policies.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
policiesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: policies.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::policies
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
policiesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: policies.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

policies.form = policiesForm

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
export const risks = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: risks.url(options),
    method: 'get',
})

risks.definition = {
    methods: ["get","head"],
    url: '/risks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
risks.url = (options?: RouteQueryOptions) => {
    return risks.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
risks.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: risks.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
risks.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: risks.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
const risksForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: risks.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
risksForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: risks.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::risks
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
risksForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: risks.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

risks.form = risksForm

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
export const assets = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: assets.url(options),
    method: 'get',
})

assets.definition = {
    methods: ["get","head"],
    url: '/assets',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
assets.url = (options?: RouteQueryOptions) => {
    return assets.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
assets.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: assets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
assets.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: assets.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
const assetsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: assets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
assetsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: assets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assets
* @see app/Http/Controllers/AlphaTechController.php:468
* @route '/assets'
*/
assetsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: assets.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

assets.form = assetsForm

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
export const employeeBenefits = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: employeeBenefits.url(options),
    method: 'get',
})

employeeBenefits.definition = {
    methods: ["get","head"],
    url: '/employee-benefits',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
employeeBenefits.url = (options?: RouteQueryOptions) => {
    return employeeBenefits.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
employeeBenefits.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: employeeBenefits.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
employeeBenefits.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: employeeBenefits.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
const employeeBenefitsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: employeeBenefits.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
employeeBenefitsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: employeeBenefits.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::employeeBenefits
* @see app/Http/Controllers/AlphaTechController.php:483
* @route '/employee-benefits'
*/
employeeBenefitsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: employeeBenefits.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

employeeBenefits.form = employeeBenefitsForm

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
export const claims = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: claims.url(options),
    method: 'get',
})

claims.definition = {
    methods: ["get","head"],
    url: '/claims',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
claims.url = (options?: RouteQueryOptions) => {
    return claims.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
claims.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: claims.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
claims.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: claims.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
const claimsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: claims.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
claimsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: claims.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::claims
* @see app/Http/Controllers/AlphaTechController.php:533
* @route '/claims'
*/
claimsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: claims.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

claims.form = claimsForm

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
export const payments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: payments.url(options),
    method: 'get',
})

payments.definition = {
    methods: ["get","head"],
    url: '/payments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
payments.url = (options?: RouteQueryOptions) => {
    return payments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
payments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
payments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: payments.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
const paymentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
paymentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::payments
* @see app/Http/Controllers/AlphaTechController.php:548
* @route '/payments'
*/
paymentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

payments.form = paymentsForm

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
export const reports = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reports.url(options),
    method: 'get',
})

reports.definition = {
    methods: ["get","head"],
    url: '/reports',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
reports.url = (options?: RouteQueryOptions) => {
    return reports.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
reports.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reports.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
reports.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: reports.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
const reportsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reports.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
reportsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reports.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::reports
* @see app/Http/Controllers/AlphaTechController.php:573
* @route '/reports'
*/
reportsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reports.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

reports.form = reportsForm

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
export const declarations = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: declarations.url(options),
    method: 'get',
})

declarations.definition = {
    methods: ["get","head"],
    url: '/declarations',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
declarations.url = (options?: RouteQueryOptions) => {
    return declarations.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
declarations.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: declarations.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
declarations.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: declarations.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
const declarationsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: declarations.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
declarationsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: declarations.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::declarations
* @see app/Http/Controllers/AlphaTechController.php:626
* @route '/declarations'
*/
declarationsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: declarations.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

declarations.form = declarationsForm

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
export const calculators = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calculators.url(options),
    method: 'get',
})

calculators.definition = {
    methods: ["get","head"],
    url: '/calculators',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
calculators.url = (options?: RouteQueryOptions) => {
    return calculators.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
calculators.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calculators.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
calculators.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: calculators.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
const calculatorsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calculators.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
calculatorsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calculators.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::calculators
* @see app/Http/Controllers/AlphaTechController.php:641
* @route '/calculators'
*/
calculatorsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calculators.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

calculators.form = calculatorsForm

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
export const inbox = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: inbox.url(options),
    method: 'get',
})

inbox.definition = {
    methods: ["get","head"],
    url: '/inbox',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
inbox.url = (options?: RouteQueryOptions) => {
    return inbox.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
inbox.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: inbox.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
inbox.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: inbox.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
const inboxForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: inbox.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
inboxForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: inbox.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::inbox
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
inboxForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: inbox.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

inbox.form = inboxForm

/**
* @see \App\Http\Controllers\AlphaTechController::toggleInboxRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
export const toggleInboxRead = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleInboxRead.url(args, options),
    method: 'patch',
})

toggleInboxRead.definition = {
    methods: ["patch"],
    url: '/inbox/{message}/toggle-read',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\AlphaTechController::toggleInboxRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
toggleInboxRead.url = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { message: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { message: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            message: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        message: typeof args.message === 'object'
        ? args.message.id
        : args.message,
    }

    return toggleInboxRead.definition.url
            .replace('{message}', parsedArgs.message.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::toggleInboxRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
toggleInboxRead.patch = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleInboxRead.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\AlphaTechController::toggleInboxRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
const toggleInboxReadForm = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleInboxRead.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::toggleInboxRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
toggleInboxReadForm.patch = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleInboxRead.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleInboxRead.form = toggleInboxReadForm

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
export const pdpa = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pdpa.url(options),
    method: 'get',
})

pdpa.definition = {
    methods: ["get","head"],
    url: '/pdpa',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
pdpa.url = (options?: RouteQueryOptions) => {
    return pdpa.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
pdpa.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pdpa.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
pdpa.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: pdpa.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
const pdpaForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: pdpa.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
pdpaForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: pdpa.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::pdpa
* @see app/Http/Controllers/AlphaTechController.php:750
* @route '/pdpa'
*/
pdpaForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: pdpa.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

pdpa.form = pdpaForm

/**
* @see \App\Http\Controllers\AlphaTechController::storePdpaConsent
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
export const storePdpaConsent = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePdpaConsent.url(options),
    method: 'post',
})

storePdpaConsent.definition = {
    methods: ["post"],
    url: '/pdpa/consents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AlphaTechController::storePdpaConsent
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
storePdpaConsent.url = (options?: RouteQueryOptions) => {
    return storePdpaConsent.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::storePdpaConsent
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
storePdpaConsent.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePdpaConsent.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::storePdpaConsent
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
const storePdpaConsentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storePdpaConsent.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::storePdpaConsent
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
storePdpaConsentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storePdpaConsent.url(options),
    method: 'post',
})

storePdpaConsent.form = storePdpaConsentForm

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
export const team = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: team.url(options),
    method: 'get',
})

team.definition = {
    methods: ["get","head"],
    url: '/team',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
team.url = (options?: RouteQueryOptions) => {
    return team.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
team.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: team.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
team.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: team.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
const teamForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: team.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
teamForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: team.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::team
* @see app/Http/Controllers/AlphaTechController.php:808
* @route '/team'
*/
teamForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: team.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

team.form = teamForm

/**
* @see \App\Http\Controllers\AlphaTechController::toggleFeature
* @see app/Http/Controllers/AlphaTechController.php:820
* @route '/team/features/{feature}/toggle'
*/
export const toggleFeature = (args: { feature: number | { id: number } } | [feature: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleFeature.url(args, options),
    method: 'patch',
})

toggleFeature.definition = {
    methods: ["patch"],
    url: '/team/features/{feature}/toggle',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\AlphaTechController::toggleFeature
* @see app/Http/Controllers/AlphaTechController.php:820
* @route '/team/features/{feature}/toggle'
*/
toggleFeature.url = (args: { feature: number | { id: number } } | [feature: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { feature: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { feature: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            feature: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        feature: typeof args.feature === 'object'
        ? args.feature.id
        : args.feature,
    }

    return toggleFeature.definition.url
            .replace('{feature}', parsedArgs.feature.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::toggleFeature
* @see app/Http/Controllers/AlphaTechController.php:820
* @route '/team/features/{feature}/toggle'
*/
toggleFeature.patch = (args: { feature: number | { id: number } } | [feature: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleFeature.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\AlphaTechController::toggleFeature
* @see app/Http/Controllers/AlphaTechController.php:820
* @route '/team/features/{feature}/toggle'
*/
const toggleFeatureForm = (args: { feature: number | { id: number } } | [feature: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleFeature.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::toggleFeature
* @see app/Http/Controllers/AlphaTechController.php:820
* @route '/team/features/{feature}/toggle'
*/
toggleFeatureForm.patch = (args: { feature: number | { id: number } } | [feature: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleFeature.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleFeature.form = toggleFeatureForm

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
export const systemStatus = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: systemStatus.url(options),
    method: 'get',
})

systemStatus.definition = {
    methods: ["get","head"],
    url: '/system-status',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
systemStatus.url = (options?: RouteQueryOptions) => {
    return systemStatus.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
systemStatus.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: systemStatus.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
systemStatus.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: systemStatus.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
const systemStatusForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: systemStatus.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
systemStatusForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: systemStatus.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::systemStatus
* @see app/Http/Controllers/AlphaTechController.php:830
* @route '/system-status'
*/
systemStatusForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: systemStatus.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

systemStatus.form = systemStatusForm

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
export const assistant = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: assistant.url(options),
    method: 'get',
})

assistant.definition = {
    methods: ["get","head"],
    url: '/assistant',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
assistant.url = (options?: RouteQueryOptions) => {
    return assistant.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
assistant.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: assistant.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
assistant.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: assistant.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
const assistantForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: assistant.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
assistantForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: assistant.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::assistant
* @see app/Http/Controllers/AlphaTechController.php:854
* @route '/assistant'
*/
assistantForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: assistant.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

assistant.form = assistantForm

/**
* @see \App\Http\Controllers\AlphaTechController::storeAssistantMessage
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
export const storeAssistantMessage = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeAssistantMessage.url(options),
    method: 'post',
})

storeAssistantMessage.definition = {
    methods: ["post"],
    url: '/assistant/messages',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AlphaTechController::storeAssistantMessage
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
storeAssistantMessage.url = (options?: RouteQueryOptions) => {
    return storeAssistantMessage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::storeAssistantMessage
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
storeAssistantMessage.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeAssistantMessage.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::storeAssistantMessage
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
const storeAssistantMessageForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeAssistantMessage.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::storeAssistantMessage
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
storeAssistantMessageForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeAssistantMessage.url(options),
    method: 'post',
})

storeAssistantMessage.form = storeAssistantMessageForm

/**
* @see \App\Http\Controllers\AlphaTechController::deleteAssistantConversation
* @see app/Http/Controllers/AlphaTechController.php:1017
* @route '/assistant/{conversation}'
*/
export const deleteAssistantConversation = (args: { conversation: number | { id: number } } | [conversation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteAssistantConversation.url(args, options),
    method: 'delete',
})

deleteAssistantConversation.definition = {
    methods: ["delete"],
    url: '/assistant/{conversation}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AlphaTechController::deleteAssistantConversation
* @see app/Http/Controllers/AlphaTechController.php:1017
* @route '/assistant/{conversation}'
*/
deleteAssistantConversation.url = (args: { conversation: number | { id: number } } | [conversation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { conversation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { conversation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            conversation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        conversation: typeof args.conversation === 'object'
        ? args.conversation.id
        : args.conversation,
    }

    return deleteAssistantConversation.definition.url
            .replace('{conversation}', parsedArgs.conversation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::deleteAssistantConversation
* @see app/Http/Controllers/AlphaTechController.php:1017
* @route '/assistant/{conversation}'
*/
deleteAssistantConversation.delete = (args: { conversation: number | { id: number } } | [conversation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteAssistantConversation.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AlphaTechController::deleteAssistantConversation
* @see app/Http/Controllers/AlphaTechController.php:1017
* @route '/assistant/{conversation}'
*/
const deleteAssistantConversationForm = (args: { conversation: number | { id: number } } | [conversation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteAssistantConversation.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::deleteAssistantConversation
* @see app/Http/Controllers/AlphaTechController.php:1017
* @route '/assistant/{conversation}'
*/
deleteAssistantConversationForm.delete = (args: { conversation: number | { id: number } } | [conversation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteAssistantConversation.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteAssistantConversation.form = deleteAssistantConversationForm

const AlphaTechController = { dashboard, saveDashboardLayout, policies, risks, assets, employeeBenefits, claims, payments, reports, declarations, calculators, inbox, toggleInboxRead, pdpa, storePdpaConsent, team, toggleFeature, systemStatus, assistant, storeAssistantMessage, deleteAssistantConversation }

export default AlphaTechController