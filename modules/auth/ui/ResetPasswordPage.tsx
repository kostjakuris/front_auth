'use client'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { useFormik } from 'formik'
import { FadeLoader } from 'react-spinners'

import { Input } from '@/shared/ui'

import { useResetPasswordMutation } from '../api/authApi'
import { resetSchema } from '../model/schemas'
import { ResetFormFields } from '../model/types'

import styles from './auth.module.scss'

const ResetPasswordPage = ({ token }: { token: string }) => {
   const [resetToken] = useState('')
   const [resetPassword, { data, isLoading, error }] = useResetPasswordMutation()
   const resetError = error as FetchBaseQueryError & { data: { message: string; code: string } }

   const formik = useFormik<ResetFormFields>({
      initialValues: {
         password: '',
      },
      validationSchema: resetSchema,
      onSubmit: async (values) => {
         await resetPassword({ token: resetToken, password: values.password })
      },
   })

   useEffect(() => {
      if (!token) {
         notFound()
      }
   }, [token])

   if (data) {
      return (
         <div className={styles.authorization}>
            <p className={styles.authorization__text}>{data}</p>
            <Link className={styles.authorization__agreement_secondLink} href={'/auth/'}>
               Comeback to auth page
            </Link>
         </div>
      )
   }

   if (isLoading) {
      return (
         <div className={styles.authorization}>
            <FadeLoader color={'white'} loading={true} />
         </div>
      )
   }
   return (
      <section className={styles.authorization}>
         <h2 className={styles.authorization__title}>Reset your password</h2>
         <p className={styles.authorization__text}>Please,enter your new password</p>
         <p className={styles.authorization__error}>{resetError?.data.message}</p>
         <form onSubmit={formik.handleSubmit} className={styles.form}>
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
                  Reset password
               </button>
            </div>
         </form>
      </section>
   )
}

export default ResetPasswordPage
