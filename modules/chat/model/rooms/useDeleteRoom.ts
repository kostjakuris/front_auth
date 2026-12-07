'use client'
import { useAppSelector } from '@/shared/lib'

import { useDeleteRoomMutation } from '../../api/roomApi'
import { deleteFolder } from '../../api/storage'
import { useCloseRoom } from './useCloseRoom'

/** Deletes `chosenRoom` together with its files, and closes it if it is currently open. */
export const useDeleteRoom = () => {
   const [deleteRoom] = useDeleteRoomMutation()
   const { currentRoom, chosenRoom } = useAppSelector((state) => state.rooms)
   const { closeRoom } = useCloseRoom()

   const deleteChosenRoom = async () => {
      await deleteRoom({ id: Number(chosenRoom?.id), ownerId: Number(chosenRoom?.ownerId), roomType: chosenRoom?.type })
      deleteFolder(String(chosenRoom?.name))
      if (chosenRoom?.id === currentRoom?.id) {
         closeRoom()
      }
   }

   return { deleteChosenRoom }
}
