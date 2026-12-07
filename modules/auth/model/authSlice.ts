import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit'

export type User = {
   userId: number
   username: string
   email: string
}

interface AuthState {
   isAuth: boolean
   isAuthLoading: boolean
   userInfo: User | null
}

const initialState: AuthState = {
   isAuth: false,
   isAuthLoading: true,
   userInfo: null,
}

/** Resets the whole app state to initial values (handled by the root reducer in the store). */
export const loggedOut = createAction('auth/loggedOut')

const authSlice = createSlice({
   name: 'auth',
   initialState,
   reducers: {
      setIsAuth: (state, action: PayloadAction<boolean>) => {
         state.isAuth = action.payload
      },
      setIsAuthLoading: (state, action: PayloadAction<boolean>) => {
         state.isAuthLoading = action.payload
      },
      setUserInfo: (state, action: PayloadAction<User | null>) => {
         state.userInfo = action.payload
      },
   },
})

export const { setIsAuth, setIsAuthLoading, setUserInfo } = authSlice.actions

// Typed by the auth slice only, so auth doesn't depend on the app-level RootState
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.userInfo
export default authSlice.reducer
