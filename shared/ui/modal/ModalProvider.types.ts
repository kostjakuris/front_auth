import { ReactNode } from 'react'

/** Public API returned by `useModal()`. */
export interface ModalContextProps {
   /** Opens a modal on top of the already open ones. Pass an element (`<SomeModal />`), not a component. */
   openModal: (content: ReactNode) => void
   /** Inside a modal closes that modal (and everything opened above it); outside any modal closes the top one. */
   closeModal: () => void
   closeAllModals: () => void
}

/** Internal provider API: `closeLayer(id)` closes the layer `id` and every layer above it, without `id` — the top one. */
export interface ModalStackContextProps extends Omit<ModalContextProps, 'closeModal'> {
   closeLayer: (id?: number) => void
}

export interface ModalEntry {
   id: number
   content: ReactNode
}
