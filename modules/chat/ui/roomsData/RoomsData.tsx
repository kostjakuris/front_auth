'use client'
import React, { useState } from 'react'

import { useAppDispatch, useAppSelector, useContextMenu } from '@/shared/lib'
import { ContextMenu, ContextMenuButton, Input, useModal } from '@/shared/ui'

import { Create } from '@/public/images/Create'
import { Delete } from '@/public/images/Delete'
import { Edit } from '@/public/images/Edit'
import Logout from '@/public/images/Logout'
import Search from '@/public/images/Search'
import Settings from '@/public/images/Settings'

import { useChatContext } from '../../model/chatContext'
import { setChosenRoom, setIsEditRoom } from '../../model/rooms/roomsSlice'
import { useOpenRoom } from '../../model/rooms/useOpenRoom'
import { useRooms } from '../../model/rooms/useRooms'
import { Room } from '../../model/types'
import ChatRoom from '../chatRoom/ChatRoom'
import CreateAndEditRoomModal from '../modals/CreateAndEditRoomModal'
import DeleteModal from '../modals/DeleteModal'
import RoomItem from './RoomItem'

import sendStyles from '../sendComponent/sendComponent.module.scss'
import roomsStyles from './roomsData.module.scss'

const RoomsData = () => {
   const dispatch = useAppDispatch()
   const { currentUserId, onLogout } = useChatContext()
   const { currentRoom, chosenRoom } = useAppSelector((state) => state.rooms)
   const { openModal } = useModal()
   const [text, setText] = useState('')
   const { rooms: roomsToDisplay } = useRooms(text)
   const { openRoom } = useOpenRoom()
   const { contextMenu, handleContextMenu, closeContextMenu } = useContextMenu<{ isSettings: boolean }>({ isSettings: false })

   const onRoomContextMenu = (event: React.MouseEvent<HTMLDivElement>, room: Room) => {
      handleContextMenu(event, { isSettings: false })
      dispatch(setChosenRoom({ ...room }))
   }

   const onRoomMouseDown = (room: Room, event: React.MouseEvent<HTMLDivElement>) => {
      event.stopPropagation()
      if (event.button !== 0) return
      setText('')
      openRoom(room)
   }

   const isOwner = currentUserId === currentRoom?.ownerId || currentUserId === chosenRoom?.ownerId

   const roomButtons: ContextMenuButton[] =
      (isOwner || chosenRoom?.type === 'direct') && !contextMenu.isSettings
         ? [
              ...(chosenRoom?.type === 'public'
                 ? [
                      {
                         label: 'Edit',
                         icon: <Edit className={'w-[20px] h-[20px] mr-2 mb-0.5'} />,
                         onClick: () => {
                            dispatch(setIsEditRoom(true))
                            openModal(<CreateAndEditRoomModal />)
                            closeContextMenu()
                         },
                      },
                   ]
                 : []),
              {
                 label: 'Delete',
                 icon: <Delete className={'w-[20px] h-[20px] mr-2 mb-0.5'} />,
                 onClick: () => {
                    openModal(<DeleteModal location="room" />)
                    closeContextMenu()
                 },
              },
           ]
         : []

   const settingsButtons: ContextMenuButton[] = contextMenu.isSettings
      ? [
           {
              label: 'Logout',
              icon: <Logout className={'w-[25px] h-[25px] fill-white mr-2 mb-0.5'} />,
              onClick: () => onLogout(),
           },
           {
              label: 'Create room',
              icon: <Create className={'w-[25px] h-[25px] mr-2 mb-0.5'} />,
              onClick: () => {
                 dispatch(setIsEditRoom(false))
                 dispatch(setChosenRoom(null))
                 openModal(<CreateAndEditRoomModal />)
              },
           },
        ]
      : []

   return (
      <div
         onClick={() => contextMenu.visible && closeContextMenu()}
         onContextMenu={() => contextMenu.visible && closeContextMenu()}
         className={roomsStyles.chat_container}
      >
         <div className={roomsStyles.chat__rooms}>
            <div className={'flex items-center justify-end gap-[15px] px-[15px] mb-[25px] sticky top-0 z-10 left-0'}>
               <div className={'relative w-full'}>
                  <span className={'absolute top-[10px] left-0'}>
                     <Search />
                  </span>
                  <Input
                     isErrorHidden
                     name="message"
                     placeholder="Search"
                     type={'text'}
                     value={text}
                     onChangeFn={(event) => setText(event.target.value)}
                     class_name={`${sendStyles.input} px-[35px]!`}
                  />
               </div>
               <div className={'relative'}>
                  <button
                     className={'cursor-pointer'}
                     onClick={(e) => {
                        e.stopPropagation()
                        handleContextMenu(e, { isSettings: true })
                     }}
                  >
                     <Settings />
                  </button>
                  <ContextMenu contextMenu={contextMenu} buttons={settingsButtons} closeContextMenu={closeContextMenu} />
               </div>
            </div>
            <div className={roomsStyles.chat__scrollContainer}>
               {roomsToDisplay?.length === 0 ? (
                  <div className={'h-full flex items-center justify-center flex-1'}>
                     <p className={'text-center text-[16px] text-white mt-5 font-medium text-xl'}>Please create new room to start messaging!</p>
                  </div>
               ) : (
                  roomsToDisplay?.map((room) => (
                     <RoomItem
                        key={room.id}
                        room={room}
                        isActive={currentRoom?.id === room.id}
                        onContextMenu={onRoomContextMenu}
                        onMouseDown={(event) => onRoomMouseDown(room, event)}
                     />
                  ))
               )}
               <ContextMenu contextMenu={contextMenu} buttons={roomButtons} closeContextMenu={closeContextMenu} />
            </div>
         </div>
         {currentRoom ? (
            <ChatRoom />
         ) : (
            <div className={'h-full flex items-center justify-center flex-1'}>
               <p className={'text-center text-[16px] text-white mt-5 font-medium text-xl'}>Please select a chat to start messaging!</p>
            </div>
         )}
      </div>
   )
}

export default RoomsData
