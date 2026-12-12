'use client'
import React, { useState } from 'react'

import { motion } from 'framer-motion'
import { ClipLoader } from 'react-spinners'

import { useAppSelector } from '@/shared/lib'
import { useModal } from '@/shared/ui'

import { getSocket } from '../../api/socket'
import { useChatContext } from '../../model/chatContext'

import styles from './modals.module.scss'

interface ChangeMessageVersionModalProps {
   message: string
   type: string
   fileName: string
   fileSize: string
   fullPath: string
}

const ChangeMessageVersionModal = ({ message, type, fullPath, fileName, fileSize }: ChangeMessageVersionModalProps) => {
   const { closeAllModals, closeModal } = useModal()
   const { currentMessageId } = useAppSelector((state) => state.messages)
   const { currentUserId } = useChatContext()
   const socket = getSocket()
   const [isChangingVersion, setIsChangingVersion] = useState(false)

   const { currentRoom } = useAppSelector((state) => state.rooms)
   const changeMessageVersion = () => {
      try {
         setIsChangingVersion(true)
         socket.emit('changeMessageVersion', {
            messageId: currentMessageId,
            userId: currentUserId,
            roomName: currentRoom?.name,
            message,
            type,
            fullPath,
            fileName,
            fileSize,
         })
         closeAllModals()
      } catch {
         setIsChangingVersion(false)
      } finally {
         setIsChangingVersion(false)
      }
   }

   return (
      <motion.div className={styles.delete} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4 }}>
         <p className={styles.delete__text}>This version will become current one</p>
         <div className={'flex justify-around items-center mt-10 gap-[20px]'}>
            <button className={styles.delete__cancelButton} onClick={closeModal}>
               Cancel
            </button>
            <button className={styles.delete__deleteButton} onClick={changeMessageVersion} disabled={isChangingVersion}>
               <span className={isChangingVersion ? 'invisible' : undefined}>OK</span>
               {isChangingVersion && <ClipLoader size={18} color={'white'} cssOverride={{ display: 'block' }} />}
            </button>
         </div>
      </motion.div>
   )
}

export default ChangeMessageVersionModal
