import { Metadata } from 'next'

import { LoginPage } from '@/modules/auth'

import styles from '../../root.module.scss'

export async function generateMetadata() {
   const metadata: Metadata = {
      title: 'Signin',
      description: 'Login into your account',
      keywords: 'sign in, account, email,password',
      alternates: {
         canonical: '/auth',
      },
      openGraph: {
         title: 'Sign in',
         description: '',
         url: '/auth',
         locale: 'en_US',
         type: 'website',
      },
   }
   return metadata
}

const Auth = async () => {
   return (
      <main className={styles.root}>
         <LoginPage />
      </main>
   )
}

export default Auth
