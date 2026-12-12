import { useContext, useMemo } from 'react'

import { ModalContext, ModalLayerContext } from './ModalProvider'
import { ModalContextProps } from './ModalProvider.types'

export const useModal = (): ModalContextProps => {
   const context = useContext(ModalContext)
   const layerId = useContext(ModalLayerContext)
   if (!context) {
      throw new Error('useModal must be used within a ModalProvider')
   }
   const { openModal, closeLayer, closeAllModals } = context

   // closeModal ignores its arguments, so `onClick={closeModal}` doesn't pass the event as a layer id
   return useMemo(
      () => ({ openModal, closeModal: () => closeLayer(layerId ?? undefined), closeAllModals }),
      [openModal, closeAllModals, closeLayer, layerId]
   )
}
