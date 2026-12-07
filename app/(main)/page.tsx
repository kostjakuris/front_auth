import { Metadata } from 'next'

import { AuthGuard } from '@/modules/auth'

import ChatSection from './_components/ChatSection'

import styles from '../root.module.scss'

export async function generateMetadata() {
   const metadata: Metadata = {
      title: 'Authorized page',
      description: 'User authorized page',
      keywords: 'authorized, account, email,password',
      alternates: {
         canonical: '/authorized',
      },
      openGraph: {
         title: 'Authorized',
         description: '',
         url: '/authorized',
         locale: 'en_US',
         type: 'website',
      },
   }
   return metadata
}

const Home = () => {
   return (
      <main className={styles.root}>
         <AuthGuard>
            <ChatSection />
         </AuthGuard>
      </main>
   )
}

export default Home
