'use client'
import { UploadMetadata } from '@firebase/storage'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { getSocket } from '../../api/socket'
import { StorageFolder, uploadToStorage } from '../../api/storage'
import { useChatContext } from '../chatContext'
import { ResolvedRoom, useResolveRoomData } from '../rooms/useResolveRoomData'
import type { MessageChangeMode, MessageType } from '../types'
import { setIsReplaceMessage } from './messagesSlice'

interface MessagePayload {
   content: string
   type: MessageType
   fileName?: string
   fileSize?: string
   fullPath?: string
}

interface SendFileParams {
   file: Blob
   folder: StorageFolder
   /** Name used for the storage object (a uuid is appended). */
   storageName: string
   type: MessageType
   metadata?: UploadMetadata
   /** Shown in the message; omitted for voice messages. */
   fileName?: string
   fileSize?: string
}

/**
 * Sends a new message, or edits/replaces the selected one when edit or replace mode is on.
 * Text goes as `edit` in edit mode and as `replace` in replace mode; files are only sent as `replace`.
 * `mode` tells the backend which action the user took, so it can store the right `changeKind`.
 */
export const useSendMessage = () => {
   const dispatch = useAppDispatch()
   const { isEditMessage, isReplaceMessage, currentMessageId, messageUserId } = useAppSelector((state) => state.messages)
   const { currentUserId, currentUsername } = useChatContext()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { resolveRoomData } = useResolveRoomData()

   const emitMessage = ({ roomName, roomId }: ResolvedRoom, payload: MessagePayload, mode: MessageChangeMode | null) => {
      const socket = getSocket()
      if (mode) {
         socket.emit('editMessage', {
            mode,
            messageUserId,
            ownerId: currentRoom?.ownerId,
            currentMessageId,
            userId: currentUserId,
            roomName,
            roomId,
            username: currentUsername,
            ...payload,
         })
      } else {
         socket.emit('sendMessage', {
            userId: currentUserId,
            roomName,
            roomId,
            username: currentUsername,
            ...payload,
         })
      }
   }

   const sendText = async (content: string) => {
      const room = await resolveRoomData()
      const mode: MessageChangeMode | null = isEditMessage ? 'edit' : isReplaceMessage ? 'replace' : null
      emitMessage(room, { content, type: 'text' }, mode)
   }

   const sendFile = async ({ file, folder, storageName, type, metadata, fileName, fileSize }: SendFileParams) => {
      const room = await resolveRoomData()
      const { url, fullPath } = await uploadToStorage(room.roomName ?? '', folder, storageName, file, metadata)
      emitMessage(room, { content: url, type, fullPath, fileName, fileSize }, isReplaceMessage ? 'replace' : null)
      if (isReplaceMessage) {
         dispatch(setIsReplaceMessage(false))
      }
   }

   return { sendText, sendFile }
}
