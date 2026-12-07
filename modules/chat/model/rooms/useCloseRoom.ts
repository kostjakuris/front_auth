'use client'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { setCurrentRoom, setIsUsersList } from './roomsSlice'

export const useCloseRoom = () => {
   const dispatch = useAppDispatch()
   const { isUsersList } = useAppSelector((state) => state.rooms)
   const closeRoom = () => {
      if (isUsersList) {
         dispatch(setIsUsersList(false))
      } else {
         dispatch(setCurrentRoom(null))
      }
   }
   return {
      closeRoom,
   }
}
