'use client'
import React from 'react'

import { useAppSelector } from '@/shared/lib'

import { Delete } from '@/public/images/Delete'

import { useGetCurrentRoomInfoQuery } from '../../api/roomApi'
import { useChatContext } from '../../model/chatContext'
import { useKickUser } from '../../model/rooms/useKickUser'

import styles from '../chat.module.scss'
import usersListStyles from './usersList.module.scss'

const UsersList = () => {
   const { currentUserId } = useChatContext()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { data: roomData, refetch } = useGetCurrentRoomInfoQuery(currentRoom?.id ? String(currentRoom.id) : '', {
      skip: !currentRoom?.id,
      refetchOnMountOrArgChange: true,
   })
   const { kickUser } = useKickUser()

   return (
      <div className={usersListStyles.user_list}>
         <p className={`${styles.authorized__chats_title} my-5 text-center`}>All users</p>
         {roomData?.users?.map((user: any) => (
            <div key={user.id} className={'flex items-center justify-between h-[60px]'}>
               <p className={`${styles.authorized__chats_title} ml-5`}>
                  {currentUserId !== user.id ? user.username : `Me(${user.username})`} {user.id === currentRoom?.ownerId ? '(Admin)' : ''}
               </p>
               {currentUserId === currentRoom?.ownerId && currentUserId !== user.id ? (
                  <button
                     className={'cursor-pointer'}
                     onClick={() => {
                        kickUser(user.id)
                        refetch()
                     }}
                  >
                     <Delete />
                  </button>
               ) : null}
            </div>
         ))}
      </div>
   )
}

export default UsersList
