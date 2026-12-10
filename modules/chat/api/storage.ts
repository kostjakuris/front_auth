import { deleteObject, getDownloadURL, listAll, ref, uploadBytes, UploadMetadata } from '@firebase/storage'
import { v4 } from 'uuid'

import { storage } from '@/firebase'

export type StorageFolder = 'images' | 'videos' | 'files' | 'voices'

const upload = async (path: string, file: Blob, metadata?: UploadMetadata) => {
   const fileRef = ref(storage, path)
   await uploadBytes(fileRef, file, metadata)
   const url = await getDownloadURL(fileRef)
   return { url, fullPath: fileRef.fullPath }
}

/** Folder of a room's files. Keyed by id, not name: names can repeat and change. */
const getRoomFolder = (roomId: number) => {
   // Without a valid id the path would point at the bucket root.
   if (!Number.isInteger(roomId) || roomId <= 0) {
      throw new Error(`Invalid room id: ${roomId}`)
   }
   return `rooms/${roomId}`
}

export const uploadToStorage = (roomId: number, folder: StorageFolder, fileName: string, file: Blob, metadata?: UploadMetadata) =>
   upload(`${getRoomFolder(roomId)}/${folder}/${fileName + v4()}`, file, metadata)

/** Uploads the avatar into the room folder, so deleting the room removes it too. */
export const uploadRoomAvatar = async (roomId: number, file: File) => {
   const { url } = await upload(`${getRoomFolder(roomId)}/avatar/${file.name + v4()}`, file, {
      contentType: file.type,
      contentDisposition: file.name,
   })
   return url
}

/** Deletes a file by its download URL. Only logs failures: a leftover file must not break the action. */
export const deleteFileByUrl = async (url: string) => {
   // An empty URL would reference the bucket root.
   if (!url) return
   try {
      await deleteObject(ref(storage, url))
   } catch (error) {
      console.error('Failed to delete file', url, error)
   }
}

export const deleteFiles = (paths: string[]) => Promise.allSettled(paths.map((path) => deleteObject(ref(storage, path))))

const deleteFolder = (folderPath: string) => {
   const folderRef = ref(storage, folderPath)
   listAll(folderRef).then((result) => {
      result.prefixes.forEach((subFolderRef) => {
         deleteFolder(subFolderRef.fullPath)
      })
      result.items.forEach((itemRef) => {
         deleteObject(itemRef)
      })
   })
}

export const deleteRoomFolder = (roomId: number) => deleteFolder(getRoomFolder(roomId))
