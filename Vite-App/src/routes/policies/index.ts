import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/policies',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:436
* @route '/policies'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

const policies = {
    index: Object.assign(index, index),
}

export default policies