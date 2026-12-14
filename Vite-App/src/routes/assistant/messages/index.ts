import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/assistant/messages',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:970
* @route '/assistant/messages'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const messages = {
    store: Object.assign(store, store),
}

export default messages