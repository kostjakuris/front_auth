'use client'
import { useAppSelector } from '@/shared/lib'

import { useDeleteMessageVersionMutation } from '../../api/roomApi'
import { deleteFiles } from '../../api/storage'

/**
 * Deletes one previous version of the selected message (`currentMessageId`).
 * The backend returns the version's file only when nothing else uses it, so only then it is removed from storage.
 * If it was the last previous version, the backend updates the message for the whole room via `getUpdatedMessage`.
 */
export const useDeleteMessageVersion = () => {
   const [deleteVersion] = useDeleteMessageVersionMutation()
   const { currentMessageId } = useAppSelector((state) => state.messages)

   const deleteMessageVersion = async (versionId: string) => {
      if (!currentMessageId) return
      const { unusedFullPath } = await deleteVersion({ versionId, messageId: currentMessageId }).unwrap()
      if (unusedFullPath) {
         await deleteFiles([unusedFullPath])
      }
   }

   return { deleteMessageVersion }
}
