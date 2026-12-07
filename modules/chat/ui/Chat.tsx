'use client'
import React, { useMemo } from 'react'

import { FadeLoader } from 'react-spinners'

import { ModalProvider } from '@/shared/ui'

import { useGetAllRoomsQuery } from '../api/roomApi'
import { ChatContext } from '../model/chatContext'
import { useJoinUserRoom } from '../model/socket/useJoinUserRoom'
import { useSocketEvents } from '../model/socket/useSocketEvents'
import RoomsData from './roomsData/RoomsData'

import styles from './chat.module.scss'

interface ChatProps {
   currentUserId: number
   currentUsername: string
   onLogout: () => void
}

const Chat = ({ currentUserId, currentUsername, onLogout }: ChatProps) => {
   const value = useMemo(() => ({ currentUserId, currentUsername, onLogout }), [currentUserId, currentUsername, onLogout])

   return (
      <ChatContext.Provider value={value}>
         {/* Own modal root: chat modals render inside ChatContext, not in the app-level ModalProvider */}
         <ModalProvider>
            <ChatContent />
         </ModalProvider>
      </ChatContext.Provider>
   )
}

const ChatContent = () => {
   const { isLoading } = useGetAllRoomsQuery(undefined, { refetchOnMountOrArgChange: true })

   useSocketEvents()
   useJoinUserRoom()

   return (
      <section className={styles.authorized__wrapper}>
         {isLoading ? (
            <div className={styles.authorized__wrapper}>
               <div className={styles.authorized}>
                  <FadeLoader color={'white'} loading={true} />
               </div>
            </div>
         ) : (
            <div className={'h-full'}>
               <RoomsData />
            </div>
         )}
      </section>
   )
}

export default Chat
