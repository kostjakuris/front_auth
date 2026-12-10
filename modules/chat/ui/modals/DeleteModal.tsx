'use client'
import React, { FC } from 'react'

import { motion } from 'framer-motion'

import { useModal } from '@/shared/ui'

import { useDeleteMessage } from '../../model/messages/useDeleteMessage'
import { useDeleteMessageVersion } from '../../model/messages/useDeleteMessageVersion'
import { useDeleteRoom } from '../../model/rooms/useDeleteRoom'

import styles from './modals.module.scss'

interface DeleteModalProps {
   location: 'room' | 'message' | 'version'
   type?: string
   fullPath?: string
   isUpdated?: boolean
   /** Required for `location="version"`. */
   versionId?: string
}

const DeleteModal: FC<DeleteModalProps> = ({ location, type, fullPath, isUpdated, versionId }) => {
   const { closeModal } = useModal()
   const { deleteMessage } = useDeleteMessage({ type, fullPath, isUpdated })
   const { deleteChosenRoom } = useDeleteRoom()
   const { deleteMessageVersion } = useDeleteMessageVersion()

   const deleteOneMessage = async () => {
      await deleteMessage()
      closeModal()
   }

   const deleteOneRoom = async () => {
      await deleteChosenRoom()
      closeModal()
   }

   const deleteOneVersion = async () => {
      if (!versionId) return
      try {
         await deleteMessageVersion(versionId)
         closeModal()
      } catch (error) {
         console.error('Failed to delete message version', error)
      }
   }

   const onDelete = { message: deleteOneMessage, room: deleteOneRoom, version: deleteOneVersion }[location]

   return (
      <motion.div className={styles.delete} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4 }}>
         <p className={styles.delete__text}>Are you sure you want to delete?</p>
         <div className={'flex justify-around items-center mt-10 gap-[20px]'}>
            <button className={styles.delete__cancelButton} onClick={closeModal}>
               Cancel
            </button>
            <button className={styles.delete__deleteButton} onClick={onDelete}>
               Delete
            </button>
         </div>
      </motion.div>
   )
}

export default DeleteModal
