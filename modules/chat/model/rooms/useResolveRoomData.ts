'use client'
import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { useCreateNewDirectRoomMutation } from '../../api/roomApi'
import { getSocket } from '../../api/socket'
import { useChatContext } from '../chatContext'
import { setCurrentRoom } from './roomsSlice'

export interface ResolvedRoom {
   roomName: string | undefined
   roomId: number
}

/**
 * Returns the room a message should be sent to.
 * A direct room that exists only as a search result (`currentRoom.username`) is created on first use.
 */
export const useResolveRoomData = () => {
   const [createDirectRoom] = useCreateNewDirectRoomMutation()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { currentUserId } = useChatContext()
   const dispatch = useAppDispatch()

   const resolveRoomData = async (): Promise<ResolvedRoom> => {
      if (currentRoom?.username) {
         const socket = getSocket()
         const directRoom = await createDirectRoom({ targetUserId: currentRoom?.id }).unwrap()
         dispatch(setCurrentRoom(directRoom))
         socket.emit('joinRoom', { roomName: directRoom.name })
         socket.emit('getDirectRoom', {
            userId: String(directRoom.users.find((user: any) => user.id !== currentUserId)?.id),
            roomId: directRoom.id,
         })
         return { roomName: directRoom.name, roomId: directRoom.id }
      }
      return { roomName: currentRoom?.name, roomId: Number(currentRoom?.id) }
   }

   return { resolveRoomData }
}
