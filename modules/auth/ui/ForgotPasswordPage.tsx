'use client'
import Link from 'next/link'
import React from 'react'

import { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { useFormik } from 'formik'
import { FadeLoader } from 'react-spinners'

import { Input } from '@/shared/ui'

import { useSendResetLinkMutation } from '../api/authApi'
import { forgotSchema } from '../model/schemas'
import { ForgotFormFields } from '../model/types'

import styles from './auth.module.scss'

const ForgotPasswordPage = () => {
   const [sendResetLink, { data, isLoading, error }] = useSendResetLinkMutation()
   const forgotError = error as FetchBaseQueryError & { data: { message: string; code: string } }

   const formik = useFormik<ForgotFormFields>({
      initialValues: {
         email: '',
      },
      validationSchema: forgotSchema,
      onSubmit: async (values) => {
         await sendResetLink(values.email)
      },
   })

   // useEffect(() => {
   //   dispatch(getIsAuth());
   //   if (isAuth) {
   //     router.push('/authorized');
   //   }
   // }, []);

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
      <div className={styles.authorization}>
         <h2 className={styles.authorization__title}>Reset your password</h2>
         <p className={styles.authorization__text}>Please,enter your email to reset your password!</p>
         <p className={styles.authorization__error}>{forgotError?.data.message}</p>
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
            <div>
               <button className={styles.form__submit} type="submit">
                  Send email
               </button>
            </div>
         </form>
         <p className={styles.authorization__link}>
            Remember your password?
            <Link className={styles.authorization__agreement_secondLink} href={'/auth/'}>
               Comeback to auth page
            </Link>
         </p>
      </div>
   )
}

export default ForgotPasswordPage
