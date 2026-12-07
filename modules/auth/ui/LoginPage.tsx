'use client'
import Link from 'next/link'
import React from 'react'

import { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { useFormik } from 'formik'
import { FadeLoader } from 'react-spinners'

import { setIsAuthLoading } from '@/modules/auth'
import { useGetUserInfo } from '@/modules/auth'

import { useAppDispatch, useAppSelector } from '@/shared/lib'
import { Input } from '@/shared/ui'

import Google from '@/public/images/Google'

import { useLoginMutation } from '../api/userApi'
import { authSchema } from '../model/schemas'
import { LoginFormFields } from '../model/types'

import styles from './auth.module.scss'

const LoginPage = () => {
   const [loginFn, { isLoading: isLoginLoading, error, isSuccess }] = useLoginMutation()
   const authError = error as FetchBaseQueryError & { data: { message: string; code: string } }
   const { isAuthLoading, isAuth } = useAppSelector((state) => state.auth)
   const dispatch = useAppDispatch()
   // isAuth: user is already known and the redirect to '/' is in progress — keep the loader
   const isLoading = isLoginLoading || isAuthLoading || isAuth

   const formik = useFormik<LoginFormFields>({
      initialValues: {
         email: '',
         password: '',
      },
      validationSchema: authSchema,
      onSubmit: async (values: LoginFormFields) => {
         try {
            dispatch(setIsAuthLoading(true))
            await loginFn(values)
         } catch {
            dispatch(setIsAuthLoading(false))
         }
      },
   })

   const startGoogleAuth = () => {
      const params = new URLSearchParams({
         client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
         redirect_uri: process.env.NEXT_PUBLIC_CALLBACK_URL!,
         response_type: 'code',
         scope: 'openid email profile',
         access_type: 'offline',
         prompt: 'consent',
      })

      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`
   }

   useGetUserInfo(isSuccess, authError)

   if (isLoading) {
      return (
         <div className={styles.authorization}>
            <FadeLoader color={'white'} loading={true} />
         </div>
      )
   }
   return (
      <section className={styles.authorization}>
         <h2 className={styles.authorization__title}>Sign In</h2>
         <p className={styles.authorization__text}>Please,enter your email and password!</p>
         <p className={styles.authorization__error}>{authError?.data?.message}</p>
         <form onSubmit={formik.handleSubmit} className={styles.form}>
            <Input
               name="email"
               placeholder="Email"
               type={'email'}
               value={formik.values.email}
               onChangeFn={formik.handleChange}
               onBlurFn={formik.handleBlur}
               isTouched={formik.touched.email}
               error={formik.errors.email}
            />
            <Input
               name="password"
               placeholder="Password"
               type={'password'}
               value={formik.values.password}
               onChangeFn={formik.handleChange}
               onBlurFn={formik.handleBlur}
               isTouched={formik.touched.password}
               error={formik.errors.password}
            />
            <div>
               <button className={styles.form__submit} type="submit">
                  Sign In
               </button>
            </div>
         </form>
         <button className={styles.form__google_auth} onClick={startGoogleAuth}>
            <Google />
            Sign in with Google
         </button>
         <p className={styles.authorization__link}>
            Don’t have an account?
            <Link className={styles.authorization__agreement_secondLink} href={'/register/'}>
               Create one
            </Link>
         </p>
         {/*<Link className={styles.authorization__repassword_link} href={'/forgot-password/'}>*/}
         {/*  Forgot your password?*/}
         {/*</Link>*/}
      </section>
   )
}

export default LoginPage
