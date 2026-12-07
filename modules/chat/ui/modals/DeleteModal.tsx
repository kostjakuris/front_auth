'use client'
import React, { FC } from 'react'

import { motion } from 'framer-motion'

import { useModal } from '@/shared/ui'

import { useDeleteMessage } from '../../model/messages/useDeleteMessage'
import { useDeleteRoom } from '../../model/rooms/useDeleteRoom'

import styles from './modals.module.scss'

interface DeleteModalProps {
   location: 'room' | 'message'
   type?: string
   fullPath?: string
   isUpdated?: boolean
}

const DeleteModal: FC<DeleteModalProps> = ({ location, type, fullPath, isUpdated }) => {
   const { closeModal } = useModal()
   const { deleteMessage } = useDeleteMessage({ type, fullPath, isUpdated })
   const { deleteChosenRoom } = useDeleteRoom()

   const deleteOneMessage = async () => {
      await deleteMessage()
      closeModal()
   }

   const deleteOneRoom = async () => {
      await deleteChosenRoom()
      closeModal()
   }

   return (
      <motion.div className={styles.delete} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4 }}>
         <p className={styles.delete__text}>Are you sure you want to delete?</p>
         <div className={'flex justify-around items-center mt-10 gap-[20px]'}>
            <button className={styles.delete__cancelButton} onClick={closeModal}>
               Cancel
            </button>
            <button className={styles.delete__deleteButton} onClick={location === 'message' ? deleteOneMessage : deleteOneRoom}>
               Delete
            </button>
         </div>
      </motion.div>
   )
}

export default DeleteModal
