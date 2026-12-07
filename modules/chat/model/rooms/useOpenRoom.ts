'use client'
import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { getSocket } from '../../api/socket'
import { useChatContext } from '../chatContext'
import { setChatMessage, setIsEditMessage } from '../messages/messagesSlice'
import type { Room } from '../types'
import { setCurrentRoom, setIsUsersList } from './roomsSlice'

export const useOpenRoom = () => {
   const dispatch = useAppDispatch()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { currentUserId } = useChatContext()

   const openRoom = (room: Room) => {
      dispatch(setCurrentRoom({ ...room }))
      dispatch(setIsEditMessage(false))
      dispatch(setIsUsersList(false))
      dispatch(setChatMessage(''))
      if (!room.username) {
         getSocket().emit('joinRoom', { roomName: room.name })
      }
   }

   /** Join the currently opened room as a member. */
   const joinRoom = () => {
      getSocket().emit('joinRoom', { roomName: currentRoom?.name, roomId: currentRoom?.id, userId: currentUserId })
   }

   return { openRoom, joinRoom }
}
