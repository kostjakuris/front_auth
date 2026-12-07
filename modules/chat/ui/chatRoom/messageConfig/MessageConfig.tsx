import React, { JSX } from 'react'

import dayjs from 'dayjs'

import File from '@/public/images/File'

import type { MessageChangeKind, MessageType } from '../../../model/types'

import styles from '../../chat.module.scss'
import msgStyles from './messageConfig.module.scss'

export interface MessageProps {
   id: string
   createdAt: string
   messages: any[]
   fullPath: string | null
   isUpdated: boolean
   changeKind?: MessageChangeKind | null
   message: string
   roomId?: number
   updatedAt: string
   messageUserId: string
   fileName: string
   fileSize: string
   type: MessageType
   userId: number
   username: string
   timeOutRef: React.RefObject<NodeJS.Timeout | null>
   elementRef: React.RefObject<HTMLDivElement | null>
   scrollFn?: (timeoutRef: React.RefObject<NodeJS.Timeout | null>, elementRef: React.RefObject<HTMLDivElement | null>) => void
   contextMenuFn: (
      event: any,
      message: string,
      messageId: string,
      userId: string,
      type: string,
      fullPath: string,
      fileName: string,
      fileSize: string,
      isUpdated: boolean
   ) => void
   showNickname?: boolean
}

interface MessageTimeProps {
   createdAt: string
   updatedAt: string
   isUpdated: boolean
   changeKind?: MessageChangeKind | null
   type: MessageType
   className: string
}

/**
 * Message time, or `updated at` / `replaced at` for a changed message.
 * The label follows the last user action (`changeKind`); messages without it fall back to the type.
 */
const MessageTime = ({ createdAt, updatedAt, isUpdated, changeKind, type, className }: MessageTimeProps) => {
   if (!updatedAt || !isUpdated) {
      return <p className={className}>{dayjs(createdAt).format('HH:mm')}</p>
   }
   const kind = changeKind ?? (type === 'text' ? 'edited' : 'replaced')
   return (
      <p className={className}>
         {kind === 'edited' ? 'updated' : 'replaced'} at: {updatedAt}
      </p>
   )
}

export const messageConfig: Record<MessageType, (props: MessageProps) => JSX.Element> = {
   text: ({
      id,
      message,
      username,
      updatedAt,
      userId,
      fullPath,
      isUpdated,
      changeKind,
      messageUserId,
      createdAt,
      contextMenuFn,
      fileName,
      fileSize,
      type,
      showNickname,
   }: MessageProps) => {
      return (
         <div
            onContextMenu={(event) => contextMenuFn(event, message, id, String(messageUserId), type, String(fullPath), fileName, fileSize, isUpdated)}
            className={`${userId === Number(messageUserId) ? msgStyles.my_message : msgStyles.message} ${!showNickname ? 'pt-[13px]!' : ''}`}
         >
            {showNickname && <p className={`${msgStyles.nickname} text-green-400`}>{username}</p>}
            <p className={`${styles.authorized__text} whitespace-pre-line break-all`}>{message}</p>
            <MessageTime
               createdAt={createdAt}
               updatedAt={updatedAt}
               isUpdated={isUpdated}
               changeKind={changeKind}
               type={type}
               className={'mt-2 ml-auto text-gray-300! leading-[100%] font-normal text-[12px] px-[10px]'}
            />
         </div>
      )
   },
   image: ({
      id,
      message,
      userId,
      fullPath,
      scrollFn,
      contextMenuFn,
      messageUserId,
      type,
      username,
      createdAt,
      updatedAt,
      isUpdated,
      changeKind,
      elementRef,
      timeOutRef,
      fileName,
      fileSize,
      showNickname,
   }: MessageProps) => {
      return (
         <div
            className={`p-0! bg-none! bg-transparent! ${userId === Number(messageUserId) ? msgStyles.my_message : msgStyles.message}`}
            onContextMenu={(event) => contextMenuFn(event, message, id, String(messageUserId), type, String(fullPath), fileName, fileSize, isUpdated)}
         >
            {showNickname && <p className={`${msgStyles.nickname} text-green-400`}>{username}</p>}
            <div className={`relative ${!showNickname ? 'pt-[13px]!' : ''}`}>
               <img onLoad={() => scrollFn?.(timeOutRef, elementRef)} className={'w-fit h-fit' + ' rounded-[10px]'} src={message} alt={message} />
               <MessageTime
                  createdAt={createdAt}
                  updatedAt={updatedAt}
                  isUpdated={isUpdated}
                  changeKind={changeKind}
                  type={type}
                  className={
                     'absolute bottom-[13px] bg-[#343144] px-[8px] py-[3px] rounded-[10px]' +
                     ' right-[10px] text-gray-300! leading-[100%] font-normal text-[12px]'
                  }
               />
            </div>
         </div>
      )
   },
   video: ({
      id,
      message,
      userId,
      scrollFn,
      fullPath,
      contextMenuFn,
      messageUserId,
      username,
      type,
      createdAt,
      updatedAt,
      isUpdated,
      changeKind,
      elementRef,
      timeOutRef,
      fileName,
      fileSize,
      showNickname,
   }: MessageProps) => {
      return (
         <div
            className={`p-0! bg-none! bg-transparent! ${userId === Number(messageUserId) ? msgStyles.my_message : msgStyles.message} `}
            onContextMenu={(event) => contextMenuFn(event, message, id, String(messageUserId), type, String(fullPath), fileName, fileSize, isUpdated)}
         >
            {showNickname && <p className={`${msgStyles.nickname} text-green-400`}>{username}</p>}
            <div className={`relative ${!showNickname ? 'pt-[13px]!' : ''}`}>
               <video onLoadedData={() => scrollFn?.(timeOutRef, elementRef)} controls className={'w-fit h-fit' + ' rounded-[10px]'}>
                  <source src={message} />
               </video>
               <MessageTime
                  createdAt={createdAt}
                  updatedAt={updatedAt}
                  isUpdated={isUpdated}
                  changeKind={changeKind}
                  type={type}
                  className={
                     'absolute bottom-[70px] bg-[#343144] px-[8px] py-[3px] rounded-[10px]' +
                     ' right-[10px] text-gray-300! leading-[100%] font-normal text-[12px]'
                  }
               />
            </div>
         </div>
      )
   },
   voice: ({
      id,
      message,
      userId,
      scrollFn,
      fullPath,
      elementRef,
      timeOutRef,
      contextMenuFn,
      messageUserId,
      username,
      type,
      createdAt,
      updatedAt,
      isUpdated,
      changeKind,
      fileName,
      fileSize,
      showNickname,
   }: MessageProps) => {
      return (
         <div
            className={`px-[13px]! min-w-[340px] ${!showNickname ? 'pt-[13px]!' : ''} ${
               userId === Number(messageUserId) ? msgStyles.my_message : msgStyles.message
            } `}
            onContextMenu={(event) => contextMenuFn(event, message, id, String(messageUserId), type, String(fullPath), fileName, fileSize, isUpdated)}
         >
            {showNickname && <p className={`${msgStyles.nickname} pl-0! text-green-400`}>{username}</p>}
            <audio onLoadedData={() => scrollFn?.(timeOutRef, elementRef)} controls className={'w-full rounded-b-[20px]'}>
               <source src={message} />
            </audio>
            <MessageTime
               createdAt={createdAt}
               updatedAt={updatedAt}
               isUpdated={isUpdated}
               changeKind={changeKind}
               type={type}
               className={'mt-2 ml-auto text-gray-300! leading-[100%] font-normal text-[12px] pl-[10px]'}
            />
         </div>
      )
   },
   file: ({
      id,
      message,
      username,
      userId,
      fullPath,
      messageUserId,
      contextMenuFn,
      type,
      fileName,
      createdAt,
      updatedAt,
      isUpdated,
      changeKind,
      fileSize,
      showNickname,
   }: MessageProps) => {
      return (
         <div
            onContextMenu={(event) => contextMenuFn(event, message, id, String(messageUserId), type, String(fullPath), fileName, fileSize, isUpdated)}
            className={`${userId === Number(messageUserId) ? msgStyles.my_message : msgStyles.message} ${!showNickname ? 'pt-[13px]!' : ''}`}
         >
            {showNickname && <p className={`${msgStyles.nickname} text-green-400`}>{username}</p>}
            <a href={message} download={message} className={'flex h-full items-stretch gap-[10px] px-[10px]'}>
               <span className={`${userId === Number(messageUserId) ? 'bg-[#0C36B6FF]' : 'bg-[#222030FF]'} h-full rounded-full p-[10px] w-fit`}>
                  <File />
               </span>
               <div className={'flex-1 flex flex-col justify-between gap-[5px] h-full'}>
                  <p className={`${styles.authorized__text} font-medium! px-0! pt-[5px]! mt-0! whitespace-pre-line`}>{fileName}</p>
                  <div className={'flex items-center'}>
                     <p className={'leading-[100%] text-white/70 text-[15px]'}>{fileSize}</p>
                     <MessageTime
                        createdAt={createdAt}
                        updatedAt={updatedAt}
                        isUpdated={isUpdated}
                        changeKind={changeKind}
                        type={type}
                        className={'mt-[10px] ml-auto text-gray-300! leading-[100%] font-normal text-[12px] pl-[10px]'}
                     />
                  </div>
               </div>
            </a>
         </div>
      )
   },
}
