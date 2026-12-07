import { createApi } from '@reduxjs/toolkit/query/react'

import { baseQueryWithReauth } from '@/shared/api'

import { User } from '../model/authSlice'
import { LoginFormFields, RegisterFormFields } from '../model/types'

export const userApi = createApi({
   reducerPath: 'userApi',
   baseQuery: baseQueryWithReauth,
   tagTypes: ['User'],
   endpoints: (build) => ({
      register: build.mutation({
         query: ({ username, email, password }: RegisterFormFields) => ({
            url: '/auth/register',
            method: 'POST',
            body: { username, email, password },
         }),
         invalidatesTags: ['User'],
      }),
      login: build.mutation({
         query: ({ email, password }: LoginFormFields) => ({
            url: '/auth/login',
            method: 'POST',
            body: { email, password },
         }),
         invalidatesTags: ['User'],
      }),
      regenerateToken: build.mutation({
         query: (refreshToken: string) => ({
            url: '/auth/regenerate-token',
            method: 'POST',
            body: { refreshToken },
         }),
         invalidatesTags: ['User'],
      }),
      getUserInfo: build.query<User, void>({
         query: () => ({
            url: '/auth/user',
         }),
         providesTags: ['User'],
      }),
   }),
})
export const { useGetUserInfoQuery, useLoginMutation, useRegisterMutation } = userApi
