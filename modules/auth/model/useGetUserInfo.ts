'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { FetchBaseQueryError } from '@reduxjs/toolkit/query'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { useGetUserInfoQuery } from '../api/userApi'
import { setIsAuth, setIsAuthLoading, setUserInfo } from './authSlice'

export const useGetUserInfo = (isSuccess?: boolean, authError?: FetchBaseQueryError & { data: { message: string; code: string } }) => {
   const dispatch = useAppDispatch()
   const { isAuth } = useAppSelector((state) => state.auth)

   const router = useRouter()
   const pathname = usePathname()
   const {
      data: userData,
      isFetching,
      refetch,
   } = useGetUserInfoQuery(undefined, {
      refetchOnMountOrArgChange: true,
   })

   // After successful login/register — refetch to get user data with new cookies
   useEffect(() => {
      if (isSuccess) {
         refetch()
      }
   }, [isSuccess])

   useEffect(() => {
      if (userData) {
         dispatch(setUserInfo({ ...userData }))
         dispatch(setIsAuth(true))
         dispatch(setIsAuthLoading(false))
         router.replace('/')
         return
      }

      if (isFetching) return // Still loading — keep the loader, don't conclude anything yet

      // Query finished with no data → user is not authenticated
      dispatch(setIsAuth(false))

      if (pathname === '/' && !isAuth) {
         router.replace('/auth')
      }
      if (pathname === '/auth' || pathname === '/register') {
         dispatch(setIsAuthLoading(false))
      }
   }, [userData, isFetching, authError])
}
