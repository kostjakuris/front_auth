'use client'
import { useRouter } from 'next/navigation'
import { useCallback } from 'react'

import { useAppDispatch } from '@/shared/lib'

import { useLazyLogoutQuery } from '../api/authApi'
import { loggedOut, setIsAuthLoading } from './authSlice'

export const useLogout = () => {
   const dispatch = useAppDispatch()
   const router = useRouter()
   const [logoutQuery] = useLazyLogoutQuery()

   // Stable reference for the chat context value. Not a measurable win today (Chat re-renders only together
   // with its parent, which re-renders the whole subtree anyway) — insurance for when that changes.
   const logout = useCallback(async () => {
      dispatch(setIsAuthLoading(true))
      await logoutQuery('')
      dispatch(loggedOut())
      router.push('/auth')
   }, [dispatch, logoutQuery, router])

   return { logout }
}
