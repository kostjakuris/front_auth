'use client'
import React, { ReactNode } from 'react'

import { FadeLoader } from 'react-spinners'

import { useGetUserInfo } from '@/modules/auth'

import { useAppSelector } from '@/shared/lib'

import styles from './auth.module.scss'

/** Renders children only for an authenticated user; shows a loader while the auth status is resolved. */
const AuthGuard = ({ children }: { children: ReactNode }) => {
   const { isAuthLoading, isAuth } = useAppSelector((state) => state.auth)

   useGetUserInfo()

   if (isAuthLoading || !isAuth) {
      return (
         <div className={styles.guard}>
            <div className={styles.guard__loader}>
               <FadeLoader color={'white'} loading={true} />
            </div>
         </div>
      )
   }

   return <>{children}</>
}

export default AuthGuard
