import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/risks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:453
* @route '/risks'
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

const risks = {
    index: Object.assign(index, index),
}

export default risks