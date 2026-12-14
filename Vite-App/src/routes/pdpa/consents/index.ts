import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/pdpa/consents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AlphaTechController::store
* @see app/Http/Controllers/AlphaTechController.php:786
* @route '/pdpa/consents'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const consents = {
    store: Object.assign(store, store),
}

export default consents