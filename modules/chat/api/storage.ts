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

export const uploadToStorage = (roomName: string, folder: StorageFolder, fileName: string, file: Blob, metadata?: UploadMetadata) =>
   upload(`${roomName}/${folder}/${fileName + v4()}`, file, metadata)

export const uploadRoomAvatar = async (file: File) => {
   const { url } = await upload(`/rooms/avatars/${file.name + v4()}`, file, {
      contentType: file.type,
      contentDisposition: file.name,
   })
   return url
}

export const deleteFiles = (paths: string[]) => Promise.allSettled(paths.map((path) => deleteObject(ref(storage, path))))

export const deleteFolder = (folderPath: string) => {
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
