'use client'
import { useEffect } from 'react'

import { useAppDispatch, useAppSelector } from '@/shared/lib'

import { useGetAllRoomsQuery, useSearchRoomsQuery } from '../../api/roomApi'
import { setRooms } from './roomsSlice'

/** Room list for the sidebar: all rooms, or search results while `searchText` is not empty. */
export const useRooms = (searchText: string) => {
   const dispatch = useAppDispatch()
   const { rooms } = useAppSelector((state) => state.rooms)
   const { data } = useGetAllRoomsQuery(undefined, { refetchOnMountOrArgChange: true })
   const { data: searchResults } = useSearchRoomsQuery(searchText, { skip: searchText.length < 1 })

   useEffect(() => {
      if (data) {
         dispatch(setRooms(data))
      }
   }, [data])

   return { rooms: searchText.length >= 1 ? searchResults : rooms }
}
