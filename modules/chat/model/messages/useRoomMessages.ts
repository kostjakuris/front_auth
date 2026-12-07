'use client'
import { useEffect } from 'react'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { useGetAllMessagesQuery } from '../../api/roomApi'
import { formatMessageDate } from '../../lib/formatMessageDate'
import { setMessages } from './messagesSlice'

/** Loads messages of the current room into the store; real-time updates arrive via socket events. */
export const useRoomMessages = () => {
   const dispatch = useAppDispatch()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { messages } = useAppSelector((state) => state.messages)
   console.log(currentRoom?.id, 'id')
   const { data: messageData } = useGetAllMessagesQuery(currentRoom?.id ? String(currentRoom?.id) : '', {
      skip: !currentRoom?.id,
      refetchOnMountOrArgChange: true,
   })

   useEffect(() => {
      if (messageData) {
         const modifiedData = messageData.map((element: any) => ({
            ...element,
            createdAt: formatMessageDate(element.createdAt),
            updatedAt: formatMessageDate(element.updatedAt),
         }))
         dispatch(setMessages(modifiedData))
      }
   }, [messageData])

   return { messages }
}
