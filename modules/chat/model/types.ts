export type MessageType = 'text' | 'image' | 'video' | 'voice' | 'file'

/** What the user did to a message last: "Edit" (text → text) or "Replace". Set by the backend. */
export type MessageChangeKind = 'edited' | 'replaced'

/** Sent with `editMessage` so the backend knows which action the user took. */
export type MessageChangeMode = 'edit' | 'replace'

export interface LastMessage {
   type: MessageType
   message: string
   fileName?: string
   username: string
}

export interface Room {
   id: number
   name: string
   ownerId: number
   avatar?: string
   username?: string
   type: 'direct' | 'public'
   users?: {
      id: number
      username: string
   }[]
   lastMessage?: LastMessage | null
}

export interface CreateRoomFields {
   name: string
   ownerId: number
   avatar?: string
}

export interface ChangeCurrentMessageVersionFields {
   messageId: string
   message: string
   userId: number
}

export interface CreateDirectRoomFields {
   targetUserId: number
}

export interface EditRoomFields extends CreateRoomFields {
   id: number
}

export interface DeleteRoomFields {
   id: number
   ownerId: number
   roomType?: 'public' | 'direct'
}

export interface CreateRoomFormFields {
   roomName: string
}
