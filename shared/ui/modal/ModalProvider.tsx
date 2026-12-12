'use client'
import React, { createContext, FC, ReactNode, useCallback, useMemo, useRef, useState } from 'react'

import { ModalEntry, ModalStackContextProps } from './ModalProvider.types'

import styles from './modal.module.scss'

export const ModalContext = createContext<ModalStackContextProps | undefined>(undefined)

/** Id of the modal layer the component is rendered in; `null` outside any modal. */
export const ModalLayerContext = createContext<number | null>(null)

const ModalProvider: FC<{ children: ReactNode }> = ({ children }) => {
   const [stack, setStack] = useState<ModalEntry[]>([])
   const nextIdRef = useRef(0)

   const openModal = useCallback((content: ReactNode) => {
      const id = ++nextIdRef.current
      setStack((prev) => [...prev, { id, content }])
   }, [])

   const closeLayer = useCallback((id?: number) => {
      setStack((prev) => {
         if (id === undefined) return prev.slice(0, -1)
         const index = prev.findIndex((entry) => entry.id === id)
         // The layer may be gone already, e.g. closed while an async action of the modal was running
         return index === -1 ? prev : prev.slice(0, index)
      })
   }, [])

   const closeAllModals = useCallback(() => {
      setStack([])
   }, [])

   // Stable value: opening/closing a modal doesn't re-render every useModal() consumer
   const value = useMemo(() => ({ openModal, closeLayer, closeAllModals }), [openModal, closeLayer, closeAllModals])

   return (
      <ModalContext value={value}>
         {children}
         {stack.length > 0 ? (
            // Own stacking context: layer z-indexes below are compared only with each other
            <div className={styles.modalRoot}>
               {stack.map((entry, index) => (
                  <div
                     key={entry.id}
                     className={`${styles.modal} ${index === stack.length - 1 ? styles.modal_top : ''}`}
                     style={{ zIndex: index + 1 }}
                     onClick={() => closeLayer(entry.id)}
                  >
                     <div onClick={(e) => e.stopPropagation()}>
                        <ModalLayerContext value={entry.id}>{entry.content}</ModalLayerContext>
                     </div>
                  </div>
               ))}
            </div>
         ) : null}
      </ModalContext>
   )
}

export default ModalProvider
