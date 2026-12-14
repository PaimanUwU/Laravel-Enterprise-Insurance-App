import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::layout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
export const layout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: layout.url(options),
    method: 'post',
})

layout.definition = {
    methods: ["post"],
    url: '/dashboard/layout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AlphaTechController::layout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
layout.url = (options?: RouteQueryOptions) => {
    return layout.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::layout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
layout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: layout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::layout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
const layoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: layout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::layout
* @see app/Http/Controllers/AlphaTechController.php:318
* @route '/dashboard/layout'
*/
layoutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: layout.url(options),
    method: 'post',
})

layout.form = layoutForm

const dashboard = {
    layout: Object.assign(layout, layout),
}

export default dashboard