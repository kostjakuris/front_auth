'use client'
import { useEffect, useRef } from 'react'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { roomApi, useGetAllRoomsQuery, useGetCurrentRoomInfoQuery, useIsUserJoinedQuery } from '../../api/roomApi'
import { getSocket } from '../../api/socket'
import { formatMessageDate } from '../../lib/formatMessageDate'
import { useChatContext } from '../chatContext'
import { deleteMessageById, setNewMessage, updateMessage } from '../messages/messagesSlice'
import { setRooms, updateRoomLastMessage, updateRoomList } from '../rooms/roomsSlice'
import { useCloseRoom } from '../rooms/useCloseRoom'
import { LastMessage } from '../types'

/**
 * Subscribes to real-time chat events. Must be mounted exactly once (in `Chat`):
 * the cleanup calls `socket.off(event)`, which removes every listener of that event.
 */
export const useSocketEvents = () => {
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { currentUserId } = useChatContext()
   const dispatch = useAppDispatch()
   const { refetch: refetchRoomData } = useGetAllRoomsQuery(undefined, { refetchOnMountOrArgChange: true })

   const { refetch } = useGetCurrentRoomInfoQuery(currentRoom?.id ? String(currentRoom?.id) : '', {
      skip: !currentRoom?.id || !!currentRoom?.username,
      refetchOnMountOrArgChange: true,
   })

   const { data: userData, refetch: refetchIsUserJoin } = useIsUserJoinedQuery(currentRoom?.id ? String(currentRoom?.id) : '')
   const { closeRoom } = useCloseRoom()

   const currentUserIdRef = useRef(currentUserId)
   currentUserIdRef.current = currentUserId

   const currentRoomRef = useRef(currentRoom)
   currentRoomRef.current = currentRoom

   useEffect(() => {
      const socket = getSocket()
      socket.on('getMessage', (data) => {
         dispatch(
            setNewMessage({
               ...data,
               createdAt: formatMessageDate(data.createdAt),
            })
         )
      })
      socket.on('getUpdatedMessage', (data) => {
         dispatch(roomApi.util.invalidateTags([{ type: 'MessageVersions', id: data._id }]))
         dispatch(
            updateMessage({
               _id: data._id,
               message: data.message,
               updatedAt: formatMessageDate(data.updatedAt),
               isUpdated: data.isUpdated,
               changeKind: data.changeKind ?? null,
               ...(data.type !== undefined ? { type: data.type } : {}),
               ...(data.fileName !== undefined ? { fileName: data.fileName } : {}),
               ...(data.fileSize !== undefined ? { fileSize: data.fileSize } : {}),
               ...(data.fullPath !== undefined ? { fullPath: data.fullPath } : {}),
            })
         )
      })
      socket.on('getDeletedId', (data) => {
         dispatch(deleteMessageById(data.id))
         if (data.roomId) {
            dispatch(updateRoomLastMessage({ roomId: data.roomId, lastMessage: data.lastMessage ?? null }))
         }
      })
      socket.on('getKickedUser', (data) => {
         if (data.userId === currentUserIdRef.current) {
            refetchRoomData()
            if (userData) {
               refetch()
            }
            refetchIsUserJoin()
            if (data.roomId === currentRoomRef.current?.id) {
               closeRoom()
            }
         }
      })
      socket.on('getJoinedUser', (data) => {
         if (data.userId === currentUserIdRef.current) {
            refetchRoomData()
         }
         refetch()
         refetchIsUserJoin()
      })
      socket.on('getLastMessage', (data) => {
         if (data.roomId) {
            const lastMessage: LastMessage = {
               type: data.type,
               message: data.message,
               fileName: data.fileName,
               username: data.username,
            }
            dispatch(updateRoomLastMessage({ roomId: data.roomId, lastMessage }))
         }
      })
      socket.on('getAllRooms', (data) => {
         dispatch(setRooms(data.rooms))
         if (data.roomId === currentRoomRef.current?.id && data.userId === currentUserIdRef.current) {
            closeRoom()
         }
      })
      socket.on('getKickedFromRoom', (data) => {
         dispatch(updateRoomList(data.roomId))
      })
      socket.on('getDeletedRoom', (data) => {
         dispatch(updateRoomList(data.roomId))
         if (data.roomId === currentRoomRef.current?.id) {
            closeRoom()
         }
      })
      return () => {
         socket.off('getMessage')
         socket.off('getUpdatedMessage')
         socket.off('getDeletedId')
         socket.off('getKickedUser')
         socket.off('getJoinedUser')
         socket.off('getLastMessage')
         socket.off('getAllRooms')
         socket.off('getKickedFromRoom')
         socket.off('getDeletedRoom')
      }
   }, [])
}
