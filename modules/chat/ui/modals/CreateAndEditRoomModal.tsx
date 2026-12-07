'use client'
import React, { useState } from 'react'

import { useFormik } from 'formik'
import { motion } from 'framer-motion'
import { FadeLoader } from 'react-spinners'

import { useAppDispatch } from '@/shared/lib'
import { Input, InputFile, useModal } from '@/shared/ui'

import Camera from '@/public/images/Camera'

import { setChosenRoom } from '../../model/rooms/roomsSlice'
import { createRoomSchema } from '../../model/rooms/schemas'
import { useSaveRoom } from '../../model/rooms/useSaveRoom'
import { CreateRoomFormFields } from '../../model/types'

import styles from './modals.module.scss'

const CreateAndEditRoomModal = () => {
   const dispatch = useAppDispatch()
   const { closeModal } = useModal()
   const [chosenFile, setChosenFile] = useState<File | null>(null)
   const [selectedImage, setSelectedImage] = useState<string | null>(null)
   const { saveRoom, isLoading, isEditRoom, chosenRoom } = useSaveRoom({
      onSaved: () => {
         setChosenFile(null)
         closeModal()
      },
   })

   const formik = useFormik<CreateRoomFormFields>({
      initialValues: {
         roomName: chosenRoom?.name ?? '',
      },
      validationSchema: createRoomSchema,
      onSubmit: async (values: CreateRoomFormFields) => {
         await saveRoom(values.roomName, chosenFile)
      },
   })

   const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files[0]) {
         const file = event.target.files[0]

         setChosenFile(file)

         const reader = new FileReader()

         reader.onload = () => {
            setSelectedImage(reader.result as string)
         }

         reader.readAsDataURL(file)
      }

      event.target.value = ''
   }

   if (isLoading) {
      return (
         <div className={'w-full h-full flex items-center justify-center'}>
            <FadeLoader color={'white'} loading={true} />
         </div>
      )
   }

   return (
      <motion.div className={styles.createModal} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4 }}>
         <p className={'text-white text-center mb-[20px]'}>{isEditRoom ? 'Edit selected room' : 'Create new room'}</p>
         <form onSubmit={formik.handleSubmit}>
            <div className={'flex justify-center items-center mb-[20px]'}>
               <InputFile
                  buttonImage={
                     <div>
                        {selectedImage || chosenRoom?.avatar ? (
                           <img
                              src={selectedImage || chosenRoom?.avatar}
                              className={'rounded-full w-[80px] h-[80px] object-cover object-center'}
                              alt={'selected image'}
                           />
                        ) : (
                           <Camera className={'w-[50px] h-[50px]'} />
                        )}
                     </div>
                  }
                  onChangeFn={(event) => handleFile(event)}
               />
            </div>
            <Input
               name="roomName"
               placeholder="Room name"
               type={'text'}
               class_name={styles.createModal__input}
               value={formik.values.roomName}
               onChangeFn={formik.handleChange}
               onBlurFn={formik.handleBlur}
               isTouched={formik.touched.roomName}
               error={formik.errors.roomName}
            />
            <div className={'flex justify-around items-center mt-[20px] gap-[20px]'}>
               <button
                  className={styles.delete__cancelButton}
                  onClick={() => {
                     closeModal()
                     dispatch(setChosenRoom(null))
                  }}
               >
                  Cancel
               </button>
               <button className={styles.createModal__submit} type="submit">
                  {isEditRoom ? 'Save' : 'Create'}
               </button>
            </div>
         </form>
      </motion.div>
   )
}

export default CreateAndEditRoomModal
