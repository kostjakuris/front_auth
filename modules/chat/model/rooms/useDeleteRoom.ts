'use client'
import { useAppSelector } from '@/shared/lib'

import { useDeleteRoomMutation } from '../../api/roomApi'
import { deleteRoomFolder } from '../../api/storage'
import { useCloseRoom } from './useCloseRoom'

/** Deletes `chosenRoom` together with its files, and closes it if it is currently open. */
export const useDeleteRoom = () => {
   const [deleteRoom] = useDeleteRoomMutation()
   const { currentRoom, chosenRoom } = useAppSelector((state) => state.rooms)
   const { closeRoom } = useCloseRoom()

   const deleteChosenRoom = async () => {
      try {
         await deleteRoom({ id: Number(chosenRoom?.id), ownerId: Number(chosenRoom?.ownerId), roomType: chosenRoom?.type }).unwrap()
      } catch (error) {
         // The room still exists on the backend, so its files must stay too.
         console.error('Failed to delete room', error)
         return
      }
      deleteRoomFolder(Number(chosenRoom?.id))
      if (chosenRoom?.id === currentRoom?.id) {
         closeRoom()
      }
   }

   return { deleteChosenRoom }
}
