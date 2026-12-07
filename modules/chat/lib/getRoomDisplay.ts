import type { Room } from '../model/types'

/**
 * Display name and avatar initials for a room.
 * Public rooms use the room name; direct rooms use the other participant's username
 * (or `room.username` for a direct room that has not been created yet).
 */
export const getRoomDisplay = (room: Room | null, currentUserId?: number) => {
   if (!room) return { name: undefined, initials: '' }

   const name = room.type === 'public' ? room.name : room.users?.find((user) => user.id !== currentUserId)?.username
   const source = name || room.username || ''
   const initials = source ? source.slice(0, 1).toUpperCase() + source.slice(-1).toUpperCase() : ''

   return { name: name ?? room.username, initials }
}
