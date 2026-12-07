'use client'
import React, { useCallback, useState } from 'react'

type ContextMenuPosition = {
   visible: boolean
   x: number
   y: number
}

type ContextMenuState<T extends object> = ContextMenuPosition & T

export function useContextMenu<T extends object = object>(initialData: T = {} as T) {
   const [contextMenu, setContextMenu] = useState<ContextMenuState<T>>({
      visible: false,
      x: 0,
      y: 0,
      ...initialData,
   })
   const handleContextMenu = (event: React.MouseEvent, data?: Partial<T>) => {
      event.preventDefault()
      event.stopPropagation()
      setContextMenu({
         visible: true,
         x: event.clientX,
         y: event.clientY,
         ...initialData,
         ...data,
      })
   }

   const closeContextMenu = useCallback(() => {
      setContextMenu((prev) => ({ ...prev, visible: false }))
   }, [])

   return {
      contextMenu,
      setContextMenu,
      handleContextMenu,
      closeContextMenu,
   }
}
