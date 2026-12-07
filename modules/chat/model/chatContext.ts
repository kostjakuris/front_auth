'use client'
import { createContext, useContext } from 'react'

/** Everything the chat gets from outside the module. Provided by `Chat` from its props. */
export interface ChatContextValue {
   currentUserId: number
   currentUsername: string
   onLogout: () => void
}

export const ChatContext = createContext<ChatContextValue | undefined>(undefined)

export const useChatContext = () => {
   const context = useContext(ChatContext)
   if (!context) {
      throw new Error('useChatContext must be used within Chat')
   }
   return context
}
