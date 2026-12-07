'use client'
import React, { useRef } from 'react'

import dayjs from 'dayjs'
import { motion } from 'framer-motion'
import { FadeLoader } from 'react-spinners'

import { useAppDispatch, useAppSelector, useContextMenu } from '@/shared/lib'
import { ContextMenu, ContextMenuButton, useModal } from '@/shared/ui'

import Git from '@/public/images/Git'

import { useGetAllMessageVersionsQuery } from '../../api/roomApi'
import { scrollToBottom } from '../../lib/scrollToBottom'
import { useChatContext } from '../../model/chatContext'
import { setCurrentMessageId, setMessageUserId } from '../../model/messages/messagesSlice'
import { messageConfig } from '../chatRoom/messageConfig/MessageConfig'
import ChangeMessageVersionModal from './ChangeMessageVersionModal'

import messageStyles from '../chatRoom/roomMessages.module.scss'
import styles from './modals.module.scss'

const MessageVersionsModal = () => {
   const { currentMessageId } = useAppSelector((state) => state.messages)
   const { data, isLoading } = useGetAllMessageVersionsQuery(currentMessageId ?? '', {
      skip: !currentMessageId,
   })
   const { messageUserId } = useAppSelector((state) => state.messages)
   const bottomRef = useRef<HTMLDivElement>(null)
   const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { currentUserId } = useChatContext()

   const dispatch = useAppDispatch()
   const { closeModal, openModal } = useModal()

   const isOwner = currentUserId === Number(messageUserId)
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

   const messageButtons: ContextMenuButton[] = [
      ...(isOwner
         ? [
              {
                 label: 'Make this version current',
                 icon: <Git className={'mr-2 mb-0.5'} />,
                 onClick: () => {
                    openModal(
                       <ChangeMessageVersionModal
                          message={contextMenu.messageText}
                          type={contextMenu.type}
                          fullPath={contextMenu.fullPath}
                          fileName={contextMenu.fileName}
                          fileSize={contextMenu.fileSize}
                       />
                    )
                    closeContextMenu()
                 },
              },
           ]
         : []),
   ]

   if (isLoading) {
      return (
         <div className={'w-full h-full flex items-center justify-center'}>
            <FadeLoader color={'white'} loading={true} />
         </div>
      )
   }

   return (
      <motion.div className={styles.messagesModal} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4 }}>
         <p className={'text-white text-center mb-[20px]'}>Message previous versions</p>
         <div className={`${messageStyles.message_container} !max-h-[calc(100dvh-250px)] px-[10px]!`}>
            {data?.map((element: any, index: number) => {
               const prev = data?.[index - 1]
               const isSameDay = prev ? dayjs(element.createdAt).isSame(dayjs(prev.createdAt), 'day') : false
               return (
                  <div key={element._id}>
                     {!isSameDay && (
                        <p className={'text-[#67667a] py-[25px] font-normal text-center text-[14px]'}>
                           {dayjs(element.createdAt).format('dddd, MM.DD.YYYY')}
                        </p>
                     )}
                     <div className={'max-w-full mt-[20px] pt-[5px]'}>
                        {messageConfig[element.type as keyof typeof messageConfig]({
                           id: String(currentMessageId),
                           messages: data,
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
                           userId: Number(element.userId),
                           username: element.username,
                           scrollFn: scrollToBottom,
                           contextMenuFn: onContextMenu,
                        })}
                     </div>
                  </div>
               )
            })}
            <div ref={bottomRef} />
            <ContextMenu closeContextMenu={closeContextMenu} contextMenu={contextMenu} buttons={messageButtons} />
         </div>
         <div className={'flex justify-around items-center mt-[20px] gap-[20px]'}>
            <button
               className={styles.createModal__submit}
               onClick={() => {
                  closeModal()
               }}
            >
               Close
            </button>
         </div>
      </motion.div>
   )
}

export default MessageVersionsModal
