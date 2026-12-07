'use client'
import { useAppSelector } from '@/shared/lib'

import { getSocket } from '../../api/socket'

export const useKickUser = () => {
   const { currentRoom } = useAppSelector((state) => state.rooms)

   const kickUser = (userId: number) => {
      getSocket().emit('kickUserFromRoom', { roomName: currentRoom?.name, roomId: currentRoom?.id, userId })
   }

   return { kickUser }
}
