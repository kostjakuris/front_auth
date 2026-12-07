import { ReactNode } from 'react'

export interface ModalContextProps {
   /** Pass an element (`<SomeModal />`), not a component. */
   openModal: (content: ReactNode) => void
   closeModal: () => void
}
