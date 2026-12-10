'use client'
import { useState } from 'react'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { useCreateNewRoomMutation, useEditRoomMutation } from '../../api/roomApi'
import { deleteFileByUrl, uploadRoomAvatar } from '../../api/storage'
import { useChatContext } from '../chatContext'
import { setChosenRoom, setIsEditRoom, setRoomName } from './roomsSlice'

interface UseSaveRoomOptions {
   /** Called after a successful save, while the loading state is still on (e.g. to close the modal). */
   onSaved?: () => void
}

/** Creates a new room or edits `chosenRoom`, depending on `isEditRoom`. */
export const useSaveRoom = ({ onSaved }: UseSaveRoomOptions = {}) => {
   const dispatch = useAppDispatch()
   const [createNewRoom] = useCreateNewRoomMutation()
   const [editRoom] = useEditRoomMutation()
   const [isLoading, setIsLoading] = useState(false)
   const { currentUserId } = useChatContext()
   const { isEditRoom, chosenRoom } = useAppSelector((state) => state.rooms)

   /** Uploads the avatar into the room folder and saves its URL; removes the upload if saving fails. */
   const saveAvatar = async (id: number, name: string, ownerId: number, avatarFile: File) => {
      const avatar = await uploadRoomAvatar(id, avatarFile)
      try {
         await editRoom({ id, name, ownerId, avatar }).unwrap()
      } catch (error) {
         await deleteFileByUrl(avatar)
         throw error
      }
   }

   const updateRoom = async (name: string, avatarFile: File | null) => {
      const id = Number(chosenRoom?.id)
      const ownerId = Number(chosenRoom?.ownerId)
      const oldAvatar = chosenRoom?.avatar || ''
      if (!avatarFile) {
         await editRoom({ id, name, ownerId, avatar: oldAvatar }).unwrap()
         return
      }
      await saveAvatar(id, name, ownerId, avatarFile)
      // Only after the new URL is saved, so the room never points at a deleted file.
      await deleteFileByUrl(oldAvatar)
   }

   const createRoom = async (name: string, avatarFile: File | null) => {
      // The room is created first: the avatar is stored in its folder, which needs the id.
      const room = await createNewRoom({ name, ownerId: currentUserId, avatar: '' }).unwrap()
      if (!avatarFile) return
      try {
         await saveAvatar(Number(room.id), name, currentUserId, avatarFile)
      } catch (error) {
         // Not rethrown: the room already exists, and a retry from the still open modal would create a duplicate.
         console.error('Room was created, but its avatar was not saved', error)
      }
   }

   const saveRoom = async (name: string, avatarFile: File | null) => {
      try {
         setIsLoading(true)
         if (isEditRoom) {
            await updateRoom(name, avatarFile)
         } else {
            await createRoom(name, avatarFile)
         }
         dispatch(setRoomName(''))
         dispatch(setChosenRoom(null))
         dispatch(setIsEditRoom(false))
         onSaved?.()
      } catch (error) {
         console.error('Failed to save room', error)
      } finally {
         setIsLoading(false)
      }
   }

   return { saveRoom, isLoading, isEditRoom, chosenRoom }
}
