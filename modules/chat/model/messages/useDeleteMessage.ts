'use client'
import { useAppSelector } from '@/shared/lib'

import { useGetAllMessageVersionsQuery } from '../../api/roomApi'
import { getSocket } from '../../api/socket'
import { deleteFiles } from '../../api/storage'
import { useChatContext } from '../chatContext'

interface DeleteMessageParams {
   type?: string
   fullPath?: string
   isUpdated?: boolean
}

/** Deletes the selected message and the stored files of all its versions. */
export const useDeleteMessage = ({ type, fullPath, isUpdated }: DeleteMessageParams) => {
   const { currentUserId } = useChatContext()
   const { currentRoom } = useAppSelector((state) => state.rooms)
   const { currentMessageId, messageUserId } = useAppSelector((state) => state.messages)
   const { data: versions } = useGetAllMessageVersionsQuery(currentMessageId ?? '', {
      skip: !isUpdated,
   })

   const deleteMessage = async () => {
      const pathsToDelete = new Set<string>()

      if (type !== 'text' && fullPath) {
         pathsToDelete.add(fullPath)
      }

      if (isUpdated && versions) {
         versions.filter((version: any) => version.type !== 'text' && version.fullPath).forEach((version: any) => pathsToDelete.add(version.fullPath))
      }

      if (pathsToDelete.size > 0) {
         await deleteFiles(Array.from(pathsToDelete))
      }

      getSocket().emit('deleteMessage', {
         messageUserId,
         ownerId: currentRoom?.ownerId,
         userId: currentUserId,
         messageId: currentMessageId,
         roomName: currentRoom?.name,
         roomId: Number(currentRoom?.id),
      })
   }

   return { deleteMessage }
}
