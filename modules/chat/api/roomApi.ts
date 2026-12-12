import { createApi } from '@reduxjs/toolkit/query/react'

import { baseQueryWithReauth } from '@/shared/api'

import { CreateDirectRoomFields, CreateRoomFields, DeleteRoomFields, EditRoomFields, Room } from '../model/types'

export const roomApi = createApi({
   reducerPath: 'roomApi',
   baseQuery: baseQueryWithReauth,
   tagTypes: ['Room', 'MessageVersions'],
   endpoints: (build) => ({
      getAllRooms: build.query<Room[], void>({
         query: () => ({
            url: '/room/all',
         }),
         providesTags: (result) =>
            result ? [...result.map(({ id }) => ({ type: 'Room' as const, id })), { type: 'Room', id: 'LIST' }] : [{ type: 'Room', id: 'LIST' }],
      }),
      getAllMessages: build.query({
         query: (id: string) => ({
            url: `/message/all?id=${id}`,
         }),
      }),
      getAllMessageVersions: build.query({
         query: (id: string) => ({
            url: `/message/all-versions?messageId=${id}`,
         }),
         providesTags: (result, error, id) => [{ type: 'MessageVersions', id }],
      }),
      deleteMessage: build.mutation<{ messageId: string; fullPaths: string[] }, { messageId: string }>({
         query: ({ messageId }) => ({
            url: '/message',
            method: 'DELETE',
            body: { messageId },
         }),
      }),
      deleteMessageVersion: build.mutation<{ messageId: string; unusedFullPath: string | null }, { versionId: string; messageId: string }>({
         query: ({ versionId }) => ({
            url: '/message/version',
            method: 'DELETE',
            body: { versionId },
         }),
         invalidatesTags: (result, error, { messageId }) => [{ type: 'MessageVersions', id: messageId }],
      }),
      getCurrentRoomInfo: build.query({
         query: (id: string) => ({
            url: `/room/current-room?id=${id}`,
         }),
      }),
      createNewRoom: build.mutation({
         query: ({ name, ownerId, avatar }: CreateRoomFields) => ({
            url: '/room/create',
            method: 'POST',
            body: { name, ownerId, avatar },
         }),
         invalidatesTags: ['Room'],
      }),
      createNewDirectRoom: build.mutation({
         query: ({ targetUserId }: CreateDirectRoomFields) => ({
            url: '/room/direct',
            method: 'POST',
            body: { targetUserId },
         }),
         invalidatesTags: ['Room'],
      }),
      editRoom: build.mutation({
         query: ({ id, name, ownerId, avatar }: EditRoomFields) => ({
            url: '/room/edit',
            method: 'PATCH',
            body: { id, name, ownerId, avatar },
         }),
         invalidatesTags: ['Room'],
      }),
      deleteRoom: build.mutation({
         query: ({ id, ownerId, roomType }: DeleteRoomFields) => ({
            url: '/room/delete',
            method: 'DELETE',
            body: { id, ownerId, roomType },
         }),
         invalidatesTags: ['Room'],
      }),
      isUserJoined: build.query({
         query: (id: string) => ({
            url: `/room/check?id=${id}`,
            responseHandler: 'text',
         }),
         providesTags: ['Room'],
      }),
      searchRooms: build.query<Room[], string>({
         query: (q) => ({
            url: `/room/search?q=${encodeURIComponent(q)}`,
         }),
         providesTags: ['Room'],
      }),
   }),
})

export const {
   useGetAllRoomsQuery,
   useCreateNewRoomMutation,
   useGetAllMessagesQuery,
   useIsUserJoinedQuery,
   useDeleteRoomMutation,
   useEditRoomMutation,
   useGetCurrentRoomInfoQuery,
   useSearchRoomsQuery,
   useCreateNewDirectRoomMutation,
   useGetAllMessageVersionsQuery,
   useDeleteMessageMutation,
   useDeleteMessageVersionMutation,
} = roomApi
