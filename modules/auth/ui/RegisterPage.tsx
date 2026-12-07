'use client'
import Link from 'next/link'
import React from 'react'

import { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { useFormik } from 'formik'
import { FadeLoader } from 'react-spinners'

import { useGetUserInfo } from '@/modules/auth'
import { setIsAuthLoading } from '@/modules/auth'

import { useAppDispatch, useAppSelector } from '@/shared/lib'
import { Input } from '@/shared/ui'

import { useRegisterMutation } from '../api/userApi'
import { registrationSchema } from '../model/schemas'
import { RegisterFormFields } from '../model/types'

import styles from './auth.module.scss'

const RegisterPage = () => {
   const [register, { isSuccess, isLoading: isRegisterLoading, error }] = useRegisterMutation()
   const registerError = error as FetchBaseQueryError & { data: { message: string; code: string } }
   const { isAuthLoading, isAuth } = useAppSelector((state) => state.auth)
   const dispatch = useAppDispatch()
   // isAuth: user is already known and the redirect to '/' is in progress — keep the loader
   const isLoading = isRegisterLoading || isAuthLoading || isAuth

   const formik = useFormik<RegisterFormFields>({
      initialValues: {
         username: '',
         email: '',
         password: '',
      },
      validationSchema: registrationSchema,
      onSubmit: async (values: RegisterFormFields) => {
         dispatch(setIsAuthLoading(true))
         await register({ ...values })
      },
   })

   useGetUserInfo(isSuccess, registerError)

   if (isLoading) {
      return (
         <div className={styles.authorization}>
            <FadeLoader color={'white'} loading={true} />
         </div>
      )
   }

   return (
      <section className={styles.authorization}>
         <h2 className={styles.authorization__title}>Sign Up</h2>
         <p className={styles.authorization__text}>Please,enter your future profile data</p>
         <p className={styles.authorization__error}>{registerError?.data.message}</p>
         <form onSubmit={formik.handleSubmit} className={styles.form}>
            <Input
               name="username"
               placeholder="Username"
               type={'text'}
               value={formik.values.username}
               onChangeFn={formik.handleChange}
               onBlurFn={formik.handleBlur}
               isTouched={formik.touched.username}
               error={formik.errors.username}
            />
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
                  Sign Up
               </button>
            </div>
         </form>
         <p className={styles.authorization__link}>
            Already have an account?
            <Link className={styles.authorization__agreement_secondLink} href={'/auth/'}>
               Sign in
            </Link>
         </p>
      </section>
   )
}

export default RegisterPage
