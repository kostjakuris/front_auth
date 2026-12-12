'use client'
import React, { FC, useState } from 'react'

import { motion } from 'framer-motion'
import { ClipLoader } from 'react-spinners'

import { useModal } from '@/shared/ui'

import { useDeleteMessage } from '../../model/messages/useDeleteMessage'
import { useDeleteMessageVersion } from '../../model/messages/useDeleteMessageVersion'
import { useDeleteRoom } from '../../model/rooms/useDeleteRoom'

import styles from './modals.module.scss'

interface DeleteModalProps {
   location: 'room' | 'message' | 'version'
   /** Required for `location="version"`. */
   versionId?: string
}

const DeleteModal: FC<DeleteModalProps> = ({ location, versionId }) => {
   const { closeModal } = useModal()
   const { deleteMessage } = useDeleteMessage()
   const { deleteChosenRoom } = useDeleteRoom()
   const { deleteMessageVersion } = useDeleteMessageVersion()
   const [isDeleting, setIsDeleting] = useState(false)

   const deleteOneMessage = async () => {
      try {
         setIsDeleting(true)
         await deleteMessage()
         closeModal()
      } catch (error) {
         setIsDeleting(false)
         console.error('Failed to delete message', error)
      } finally {
         setIsDeleting(false)
      }
   }

   const deleteOneRoom = async () => {
      try {
         setIsDeleting(true)
         await deleteChosenRoom()
         closeModal()
      } catch (error) {
         setIsDeleting(false)
         console.error('Failed to delete room', error)
      } finally {
         setIsDeleting(false)
      }
   }

   const deleteOneVersion = async () => {
      if (!versionId) return
      try {
         setIsDeleting(true)
         await deleteMessageVersion(versionId)
         closeModal()
      } catch (error) {
         setIsDeleting(false)
         console.error('Failed to delete message version', error)
      } finally {
         setIsDeleting(false)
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
            <button className={styles.delete__deleteButton} onClick={onDelete} disabled={isDeleting}>
               <span className={isDeleting ? 'invisible' : undefined}>Delete</span>
               {isDeleting && <ClipLoader size={18} color={'white'} cssOverride={{ display: 'block' }} />}
            </button>
         </div>
      </motion.div>
   )
}

export default DeleteModal
