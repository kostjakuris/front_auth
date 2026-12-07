'use client'
import { useState } from 'react'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { useCreateNewRoomMutation, useEditRoomMutation } from '../../api/roomApi'
import { uploadRoomAvatar } from '../../api/storage'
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

   const saveRoom = async (name: string, avatarFile: File | null) => {
      let avatar = chosenRoom?.avatar || ''
      try {
         setIsLoading(true)
         if (avatarFile) {
            avatar = await uploadRoomAvatar(avatarFile)
         }
         if (isEditRoom) {
            await editRoom({ id: Number(chosenRoom?.id), name, ownerId: Number(chosenRoom?.ownerId), avatar })
         } else {
            await createNewRoom({ name, ownerId: currentUserId, avatar })
         }
         dispatch(setRoomName(''))
         dispatch(setChosenRoom(null))
         dispatch(setIsEditRoom(false))
         onSaved?.()
      } catch (error) {
         console.error('Error uploading file:', error)
      } finally {
         setIsLoading(false)
      }
   }

   return { saveRoom, isLoading, isEditRoom, chosenRoom }
}
