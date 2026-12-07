import { combineReducers, configureStore, Middleware, UnknownAction } from '@reduxjs/toolkit'

import { authApi, authReducer, loggedOut, userApi } from '@/modules/auth'
import { messagesReducer, roomApi, roomsReducer } from '@/modules/chat'

const appReducer = combineReducers({
   auth: authReducer,
   messages: messagesReducer,
   rooms: roomsReducer,
   [authApi.reducerPath]: authApi.reducer,
   [userApi.reducerPath]: userApi.reducer,
   [roomApi.reducerPath]: roomApi.reducer,
})

type AppState = ReturnType<typeof appReducer>

// On logout every slice goes back to its initial state, so modules don't have to reset each other.
const rootReducer = (state: AppState | undefined, action: UnknownAction) => appReducer(loggedOut.match(action) ? undefined : state, action)

// RTK Query also keeps subscriptions inside its middleware; resetApiState clears those as well.
const resetApisOnLogout: Middleware = (store) => (next) => (action) => {
   const result = next(action)
   if (loggedOut.match(action)) {
      store.dispatch(authApi.util.resetApiState())
      store.dispatch(userApi.util.resetApiState())
      store.dispatch(roomApi.util.resetApiState())
   }
   return result
}

export const setupStore = () => {
   return configureStore({
      reducer: rootReducer,
      middleware: (getDefaultMiddleware) =>
         getDefaultMiddleware().concat(authApi.middleware).concat(userApi.middleware).concat(roomApi.middleware).concat(resetApisOnLogout),
   })
}

export type AppStore = ReturnType<typeof setupStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
