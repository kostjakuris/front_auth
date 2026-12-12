'use client'
import React, { useRef } from 'react'

import dayjs from 'dayjs'
import { motion } from 'framer-motion'
import { FadeLoader } from 'react-spinners'

import DeleteModal from '@/modules/chat/ui/modals/DeleteModal'

import { useAppSelector, useContextMenu } from '@/shared/lib'
import { ContextMenu, ContextMenuButton, useModal } from '@/shared/ui'

import { Delete } from '@/public/images/Delete'
import Git from '@/public/images/Git'

import { useGetAllMessageVersionsQuery } from '../../api/roomApi'
import { scrollToBottom } from '../../lib/scrollToBottom'
import { useChatContext } from '../../model/chatContext'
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

   const { closeModal, openModal } = useModal()

   const isOwner = currentUserId === Number(messageUserId)
   const { handleContextMenu, contextMenu, closeContextMenu } = useContextMenu<{
      messageText: string
      type: string
      fullPath: string
      versionId: string
      userId: string
      isUpdated: boolean
      fileName: string
      fileSize: string
   }>()

   // The selected version stays local: `currentMessageId` in the store must keep pointing at the chat message,
   // the versions query above and the version actions depend on it.
   const onContextMenu = (
      event: any,
      message: string,
      versionId: string,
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
         versionId,
         userId,
         isUpdated,
         fileName,
         fileSize,
      })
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
              {
                 label: 'Delete',
                 icon: <Delete className={'w-[20px] h-[20px] mr-2 mb-0.5'} />,
                 onClick: () => {
                    openModal(<DeleteModal location="version" versionId={contextMenu.versionId} />)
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
            {data.length > 0 ? (
               data?.map((element: any, index: number) => {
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
                              id: element._id,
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
               })
            ) : (
               <p className={'text-white text-center mb-[20px]'}>This message has no versions right now!</p>
            )}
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
