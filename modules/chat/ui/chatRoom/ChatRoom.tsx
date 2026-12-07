'use client'
import React from 'react'

import { FadeLoader } from 'react-spinners'

import { useAppSelector } from '@/shared/lib'

import { useGetAllMessagesQuery, useIsUserJoinedQuery } from '../../api/roomApi'
import { useOpenRoom } from '../../model/rooms/useOpenRoom'
import SendComponent from '../sendComponent/SendComponent'
import ChatRoomHeader from './ChatRoomHeader'
import RoomMessages from './RoomMessages'
import UsersList from './UsersList'

import styles from '../chat.module.scss'
import chatStyles from './chatRoom.module.scss'

const ChatRoom = () => {
   const { currentRoom, isUsersList } = useAppSelector((state) => state.rooms)
   const isChat = currentRoom !== null
   const { isLoading } = useGetAllMessagesQuery(currentRoom?.id ? String(currentRoom?.id) : '', {
      skip: !currentRoom?.id,
      refetchOnMountOrArgChange: true,
   })
   const { data: isUserJoin } = useIsUserJoinedQuery(currentRoom?.id ? String(currentRoom?.id) : '', {
      skip: !!currentRoom?.username,
   })
   const { joinRoom } = useOpenRoom()

   if (isLoading) {
      return (
         <div className={!isChat ? 'hidden' : chatStyles.chat}>
            <div className={'h-full flex items-center justify-center'}>
               <FadeLoader color={'white'} loading={true} />
            </div>
         </div>
      )
   }

   return (
      <div className={!isChat ? 'hidden' : chatStyles.chat}>
         <ChatRoomHeader />
         <div className={'w-full h-[8px] bg-[#292634] border-t-[2px] border-b-[2px] border-[#221f2d]'} />
         {isUsersList ? <UsersList /> : <RoomMessages />}
         {(!isUsersList && isUserJoin === 'true') || currentRoom?.username || currentRoom?.type === 'direct' ? (
            <>
               <SendComponent />
            </>
         ) : (
            <div className={isUsersList ? 'hidden' : 'block mb-5 mx-auto'}>
               <button className={styles.authorized__button} style={{ background: '#9890e3', padding: '10px 20px' }} onClick={joinRoom}>
                  Join a room
               </button>
            </div>
         )}
      </div>
   )
}

export default ChatRoom
