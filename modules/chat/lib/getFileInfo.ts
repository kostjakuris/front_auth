import type { MessageType } from '../model/types'

export const resolveMessageType = (mimeType: string): Exclude<MessageType, 'text' | 'voice'> => {
   if (mimeType.startsWith('image/')) return 'image'
   if (mimeType.startsWith('video/')) return 'video'
   return 'file'
}

export const formatFileSize = (bytes: number): string => {
   if (bytes < 1024) return `${bytes}B`
   if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)}KB`
   if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)}MB`
   return `${(bytes / 1024 ** 3).toFixed(1)}GB`
}
