'use client'
import React from 'react'

import { useAppDispatch, useAppSelector } from '@/shared/lib'
import { Input, InputFile, useModal } from '@/shared/ui'

import Attach from '@/public/images/Attach'
import Close from '@/public/images/Close'
import Microphone from '@/public/images/Microphone'
import Send from '@/public/images/Send'

import { setChatMessage, setIsEditMessage, setIsReplaceMessage } from '../../model/messages/messagesSlice'
import { useSendMessage } from '../../model/messages/useSendMessage'
import { useVoiceRecording } from '../../model/messages/useVoiceRecording'
import SendModal from '../modals/SendModal'

import styles from '../chat.module.scss'
import sendStyles from './sendComponent.module.scss'

const SendComponent = () => {
   const dispatch = useAppDispatch()
   const { isEditMessage, isReplaceMessage, chatMessage } = useAppSelector((state) => state.messages)
   const { openModal } = useModal()
   const { isRecording, startRecording, stopRecording } = useVoiceRecording()
   const { sendText } = useSendMessage()

   const closeEditBlock = () => {
      dispatch(setChatMessage(''))
      dispatch(setIsEditMessage(false))
   }

   const submitMessage = async (event: any) => {
      event.preventDefault()
      if (chatMessage) {
         await sendText(chatMessage)
      }
      dispatch(setChatMessage(''))
      dispatch(setIsEditMessage(false))
      dispatch(setIsReplaceMessage(false))
   }

   return (
      <>
         <div className={!isEditMessage ? 'hidden' : sendStyles.edit}>
            <p className={styles.authorized__text}>{chatMessage}</p>
            <button className={'cursor-pointer'} onClick={closeEditBlock}>
               <Close />
            </button>
         </div>
         <div className={!isReplaceMessage ? 'hidden' : sendStyles.edit}>
            <p className={styles.authorized__text}>Pick a new attachment, write some text or hold the mic to replace this message</p>
            <button className={'cursor-pointer'} onClick={() => dispatch(setIsReplaceMessage(false))}>
               <Close />
            </button>
         </div>
         <div className={'w-full h-[8px] bg-[#292634] border-t-[2px] border-b-[2px] border-[#221f2d]'} />
         <form
            onSubmit={submitMessage}
            onKeyDown={(event) => event.key === 'Enter' && submitMessage(event)}
            className={`${sendStyles.form} mt-[25px]`}
         >
            <div className={'flex items-center w-full mb-[25px] px-[30px]'}>
               <Input
                  isErrorHidden
                  name="message"
                  placeholder="Send message"
                  type={'text'}
                  value={chatMessage ? chatMessage : ''}
                  onChangeFn={(event) => dispatch(setChatMessage(event.target.value))}
                  class_name={sendStyles.input}
               />
               <div className={'flex items-center gap-[30px] justify-between'}>
                  <button
                     type={'button'}
                     className={`${isRecording ? 'bg-[#3a5bbf] scale-116' : ''} transition-all cursor-pointer rounded-full flex-1 px-[6px] h-full`}
                     onMouseDown={startRecording}
                     onMouseUp={(event) => {
                        event.preventDefault()
                        stopRecording()
                     }}
                     onMouseLeave={(event) => {
                        event.preventDefault()
                        stopRecording()
                     }}
                  >
                     <Microphone className={'drop-shadow-[0_0_3px_#2242b4]'} stroke={isRecording ? '#fff' : '#2242b4'} />
                  </button>
                  <InputFile
                     buttonImage={<Attach className={'drop-shadow-[0_0_3px_#2242b4]'} />}
                     onChangeFn={(event) => openModal(<SendModal selectedFile={event.target} />)}
                  />
                  <button disabled={!chatMessage} className={sendStyles.send} type="submit">
                     <Send className={'drop-shadow-[0_0_3px_#2242b4]'} />
                  </button>
               </div>
            </div>
         </form>
      </>
   )
}

export default SendComponent
