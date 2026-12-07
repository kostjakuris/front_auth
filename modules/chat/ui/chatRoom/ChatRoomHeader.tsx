'use client'
import React from 'react'

import { useAppDispatch, useAppSelector, useContextMenu } from '@/shared/lib'
import { ContextMenu, ContextMenuButton } from '@/shared/ui'

import Back from '@/public/images/Back'
import Menu from '@/public/images/Menu'

import { getRoomDisplay } from '../../lib/getRoomDisplay'
import { useChatContext } from '../../model/chatContext'
import { setIsUsersList } from '../../model/rooms/roomsSlice'
import { useCloseRoom } from '../../model/rooms/useCloseRoom'

import styles from '../chat.module.scss'

const ChatRoomHeader = () => {
   const { closeRoom } = useCloseRoom()
   const dispatch = useAppDispatch()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { currentUserId } = useChatContext()

   const { name: roomName, initials } = getRoomDisplay(currentRoom, currentUserId)

   const { contextMenu, handleContextMenu, closeContextMenu } = useContextMenu()

   const headerButtons: ContextMenuButton[] = [
      {
         label: 'All users',
         onClick: () => {
            dispatch(setIsUsersList(true))
            closeContextMenu()
         },
      },
   ]

   return (
      <div className={'flex justify-between items-center pb-[18px] pt-[20px] px-[30px]'}>
         <div className={'flex items-center gap-[18px]'}>
            <Back fill={'#2242b4'} className={'drop-shadow-[0_0_3px_#2242b4]'} onClickFn={closeRoom} />
            {currentRoom?.avatar && currentRoom?.avatar !== 'undefined' ? (
               <img className={'rounded-full object-cover h-[50px] w-[50px]'} src={currentRoom.avatar} alt={currentRoom.avatar} />
            ) : (
               <span className={'rounded-full bg-[#343144] flex justify-center items-center h-[50px] w-[50px]'}>{initials}</span>
            )}
            <p className={`${styles.authorized__chats_title} text-center w-fit`}>{roomName}</p>
         </div>
         {currentRoom?.type === 'public' && (
            <div className={'relative'}>
               <button className={'cursor-pointer'} onClick={(e) => handleContextMenu(e)}>
                  <Menu fill={'#2242b4'} className={'drop-shadow-[0_0_3px_#2242b4]'} />
               </button>
               <ContextMenu contextMenu={contextMenu} buttons={headerButtons} closeContextMenu={closeContextMenu} />
            </div>
         )}
      </div>
   )
}

export default ChatRoomHeader
