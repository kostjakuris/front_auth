'use client'
import { useAppSelector } from '@/shared/lib'

import { useDeleteMessageMutation } from '../../api/roomApi'
import { deleteFiles } from '../../api/storage'

/**
 * Deletes the selected message (`currentMessageId`).
 * The backend checks permissions, deletes the message with its versions, notifies the room via `getDeletedId`
 * and returns the files of all versions. They are removed from storage only after the backend succeeded.
 */
export const useDeleteMessage = () => {
   const [deleteMessageMutation] = useDeleteMessageMutation()
   const { currentMessageId } = useAppSelector((state) => state.messages)

   const deleteMessage = async () => {
      if (!currentMessageId) return
      const { fullPaths } = await deleteMessageMutation({ messageId: currentMessageId }).unwrap()
      if (fullPaths.length > 0) {
         await deleteFiles(fullPaths)
      }
   }

   return { deleteMessage }
}
