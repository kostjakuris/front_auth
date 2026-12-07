'use client'
import { useEffect } from 'react'

import { getSocket } from '../../api/socket'
import { useChatContext } from '../chatContext'

/** Joins the user's personal socket room, used by the server for direct notifications. */
export const useJoinUserRoom = () => {
   const { currentUserId } = useChatContext()

   useEffect(() => {
      getSocket().emit('joinUserRoom', { userId: String(currentUserId) })
   }, [currentUserId])
}
