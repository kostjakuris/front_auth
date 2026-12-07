'use client'
import React, { useEffect, useRef } from 'react'

import dayjs from 'dayjs'

import { useAppDispatch, useAppSelector, useContextMenu } from '@/shared/lib'
import { ContextMenu, ContextMenuButton, useModal } from '@/shared/ui'

import Copy from '@/public/images/Copy'
import { Delete } from '@/public/images/Delete'
import { Edit } from '@/public/images/Edit'
import Git from '@/public/images/Git'

import { scrollToBottom } from '../../lib/scrollToBottom'
import { useChatContext } from '../../model/chatContext'
import { setChatMessage, setCurrentMessageId, setIsEditMessage, setIsReplaceMessage, setMessageUserId } from '../../model/messages/messagesSlice'
import { useRoomMessages } from '../../model/messages/useRoomMessages'
import DeleteModal from '../modals/DeleteModal'
import MessageVersionsModal from '../modals/MessageVersionsModal'
import { messageConfig } from './messageConfig/MessageConfig'

import styles from './roomMessages.module.scss'

const RoomMessages = () => {
   const { currentUserId } = useChatContext()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { messageUserId } = useAppSelector((state) => state.messages)
   const { messages } = useRoomMessages()
   const bottomRef = useRef<HTMLDivElement>(null)
   const dispatch = useAppDispatch()
   const { openModal } = useModal()

   const { handleContextMenu, contextMenu, closeContextMenu } = useContextMenu<{
      messageText: string
      type: string
      fullPath: string
      messageId: string
      userId: string
      isUpdated: boolean
      fileName: string
      fileSize: string
   }>()

   const onContextMenu = (
      event: any,
      message: string,
      messageId: string,
      userId: string,
      type: string,
      fullPath: string,
      fileName: string,
      fileSize: string,
      isUpdated: boolean
   ) => {
      handleContextMenu(event, {
         messageText: message,
         type,
         fullPath,
         messageId,
         userId,
         isUpdated,
         fileName,
         fileSize,
      })

      dispatch(setCurrentMessageId(messageId))
      dispatch(setMessageUserId(userId))
   }

   const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

   useEffect(() => {
      if (messages.length === 0) return
      scrollToBottom(scrollTimeoutRef, bottomRef)
   }, [messages])

   const isOwner = currentUserId === Number(messageUserId)
   const isAdmin = currentUserId === currentRoom?.ownerId

   const messageButtons: ContextMenuButton[] = [
      ...(isOwner && contextMenu.type === 'text'
         ? [
              {
                 label: 'Edit',
                 icon: <Edit className={'w-[20px] h-[20px] mr-2 mb-0.5'} />,
                 onClick: () => {
                    dispatch(setChatMessage(contextMenu.messageText))
                    dispatch(setIsEditMessage(true))
                    closeContextMenu()
                 },
              },
           ]
         : []),
      ...(isOwner
         ? [
              {
                 label: 'Replace',
                 icon: <Edit className={'w-[20px] h-[20px] mr-2 mb-0.5'} />,
                 onClick: () => {
                    dispatch(setIsReplaceMessage(true))
                    closeContextMenu()
                 },
              },
           ]
         : []),
      ...(isOwner || (isAdmin && currentRoom?.type !== 'direct')
         ? [
              {
                 label: 'Delete',
                 icon: <Delete className={'w-[20px] h-[20px] mr-2 mb-0.5'} />,
                 onClick: () => {
                    openModal(
                       <DeleteModal location="message" type={contextMenu.type} fullPath={contextMenu.fullPath} isUpdated={contextMenu.isUpdated} />
                    )
                    closeContextMenu()
                 },
              },
           ]
         : []),
      ...(contextMenu.type === 'text'
         ? [
              {
                 label: 'Copy text',
                 icon: <Copy className={'mr-2 mb-0.5'} />,
                 onClick: () => {
                    navigator.clipboard.writeText(contextMenu.messageText)
                    closeContextMenu()
                 },
              },
           ]
         : []),
      ...(contextMenu.isUpdated
         ? [
              {
                 label: 'Previous versions',
                 icon: <Git className={'mr-2 mb-0.5'} />,
                 onClick: () => {
                    openModal(<MessageVersionsModal />)
                    closeContextMenu()
                 },
              },
           ]
         : []),
   ]

   return (
      <div className={styles.message_container}>
         {messages.length > 0 ? (
            messages.map((element: any, index: number) => {
               const prev = messages[index - 1]
               const isTheSameUser = Number(prev?.userId) === Number(element.userId)
               const isSameDay = prev ? dayjs(element.createdAt).isSame(dayjs(prev.createdAt), 'day') : false
               const isMyMessage = currentUserId === Number(element.userId)
               const showNickname = (!isTheSameUser || !isSameDay) && !isMyMessage && currentRoom?.type === 'public'
               return (
                  <div key={element._id}>
                     {!isSameDay && (
                        <p className={'text-[#67667a] py-[50px] font-normal text-center text-[14px]'}>
                           {dayjs(element.createdAt).format('dddd, MM.DD.YYYY')}
                        </p>
                     )}
                     <div
                        className={`${isMyMessage ? styles.my_message_wrapper : styles.message_wrapper} ${
                           isMyMessage && !isTheSameUser ? 'mt-[45px]!' : 'my-0!'
                        }`}
                     >
                        {messageConfig[element.type as keyof typeof messageConfig]({
                           id: element._id,
                           messages,
                           createdAt: element.createdAt,
                           fullPath: element.fullPath,
                           isUpdated: element.isUpdated,
                           changeKind: element.changeKind,
                           message: element.message,
                           fileName: element.fileName,
                           fileSize: element.fileSize,
                           roomId: Number(currentRoom?.id),
                           updatedAt: element.updatedAt,
                           messageUserId: element.userId,
                           timeOutRef: scrollTimeoutRef,
                           elementRef: bottomRef,
                           type: element.type,
                           userId: currentUserId,
                           username: element.username,
                           scrollFn: scrollToBottom,
                           contextMenuFn: onContextMenu,
                           showNickname,
                        })}
                     </div>
                  </div>
               )
            })
         ) : (
            <div className={'h-full flex items-center justify-center flex-1'}>
               <p className={'text-center text-[16px] text-white mt-5 font-medium text-xl'}>This chat doesn't have any messages yet!</p>
            </div>
         )}
         <div ref={bottomRef} />
         <ContextMenu closeContextMenu={closeContextMenu} contextMenu={contextMenu} buttons={messageButtons} />
      </div>
   )
}

export default RoomMessages
