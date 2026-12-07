import { Metadata } from 'next'

import { ForgotPasswordPage } from '@/modules/auth'

import styles from '../../root.module.scss'

export async function generateMetadata() {
   const metadata: Metadata = {
      title: 'Forgot password',
      description: 'Reset your password',
      keywords: 'account, email, password',
      alternates: {
         canonical: '/forgot-password',
      },
      openGraph: {
         title: 'Forgot password',
         description: '',
         url: '/forgot-password',
         locale: 'en_US',
         type: 'website',
      },
   }
   return metadata
}

const Forgot = () => {
   return (
      <main className={styles.root}>
         <ForgotPasswordPage />
      </main>
   )
}

export default Forgot
