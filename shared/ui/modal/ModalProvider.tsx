'use client'
import React, { createContext, FC, ReactNode, useCallback, useMemo, useState } from 'react'

import { ModalContextProps } from './ModalProvider.types'

import styles from './modal.module.scss'

export const ModalContext = createContext<ModalContextProps | undefined>(undefined)

const ModalProvider: FC<{ children: ReactNode }> = ({ children }) => {
   const [modalContent, setModalContent] = useState<ReactNode | null>(null)

   const openModal = useCallback((content: ReactNode) => {
      setModalContent(content)
   }, [])
   const closeModal = useCallback(() => {
      setModalContent(null)
   }, [])

   // Stable value: opening/closing a modal doesn't re-render every useModal() consumer
   const value = useMemo(() => ({ openModal, closeModal }), [openModal, closeModal])

   return (
      <ModalContext.Provider value={value}>
         {children}
         {modalContent ? (
            <div className={styles.modal} onClick={closeModal}>
               <div onClick={(e) => e.stopPropagation()}>{modalContent}</div>
            </div>
         ) : null}
      </ModalContext.Provider>
   )
}

export default ModalProvider
