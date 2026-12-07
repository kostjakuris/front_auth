'use client'
import React from 'react'

import { selectCurrentUser, useLogout } from '@/modules/auth'
import { Chat } from '@/modules/chat'

import { useAppSelector } from '@/shared/lib'

/** Connects auth and chat: passes the current user and logout into the chat module. */
const ChatSection = () => {
   const user = useAppSelector(selectCurrentUser)
   const { logout } = useLogout()

   // Rendered inside AuthGuard, so the user is always known here; the check only narrows the type
   if (!user) return null

   return <Chat currentUserId={user.userId} currentUsername={user.username} onLogout={logout} />
}

export default ChatSection
