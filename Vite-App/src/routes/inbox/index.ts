import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/inbox',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AlphaTechController::index
* @see app/Http/Controllers/AlphaTechController.php:654
* @route '/inbox'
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

/**
* @see \App\Http\Controllers\AlphaTechController::toggleRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
export const toggleRead = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleRead.url(args, options),
    method: 'patch',
})

toggleRead.definition = {
    methods: ["patch"],
    url: '/inbox/{message}/toggle-read',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\AlphaTechController::toggleRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
toggleRead.url = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return toggleRead.definition.url
            .replace('{message}', parsedArgs.message.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::toggleRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
toggleRead.patch = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleRead.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\AlphaTechController::toggleRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
const toggleReadForm = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleRead.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::toggleRead
* @see app/Http/Controllers/AlphaTechController.php:669
* @route '/inbox/{message}/toggle-read'
*/
toggleReadForm.patch = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleRead.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleRead.form = toggleReadForm

const inbox = {
    index: Object.assign(index, index),
    toggleRead: Object.assign(toggleRead, toggleRead),
}

export default inbox