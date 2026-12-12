'use client'
import Image from 'next/image'
import React, { FC, useEffect, useState } from 'react'

import { motion } from 'framer-motion'
import { showToast } from 'nextjs-toast-notify'
import { ClipLoader } from 'react-spinners'

import { useAppDispatch, useAppSelector } from '@/shared/lib'
import { useModal } from '@/shared/ui'

import File from '@/public/images/File'

import { formatFileSize, resolveMessageType } from '../../lib/getFileInfo'
import { setIsReplaceMessage } from '../../model/messages/messagesSlice'
import { useSendMessage } from '../../model/messages/useSendMessage'

import styles from './modals.module.scss'

interface SendImageModalProps {
   selectedFile: EventTarget & HTMLInputElement
}

const SendModal: FC<SendImageModalProps> = ({ selectedFile }) => {
   const { closeModal } = useModal()
   const { isReplaceMessage } = useAppSelector((state) => state.messages)
   const dispatch = useAppDispatch()
   const [chosenFile, setChosenFile] = useState<File | null>(null)
   const [selectedImage, setSelectedImage] = useState<string | null>(null)
   const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
   const { sendFile } = useSendMessage()
   const [isSendingFile, setIsSendingFile] = useState(false)
   const handleFile = () => {
      if (selectedFile.files && selectedFile.files[0]) {
         const file = selectedFile.files[0]

         if (file.size > 1000000000) {
            closeModal()
            showToast.success('File size is too big. Max size is 1GB.', {
               duration: 3000,
               position: 'bottom-right',
               transition: 'bounceIn',
               icon: '<svg id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 50 50" xml:space="preserve" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <circle style="fill:#D75A4A;" cx="25" cy="25" r="25"></circle> <polyline style="fill:none;stroke:#FFFFFF;stroke-width:2;stroke-linecap:round;stroke-miterlimit:10;" points="16,34 25,25 34,16 "></polyline> <polyline style="fill:none;stroke:#FFFFFF;stroke-width:2;stroke-linecap:round;stroke-miterlimit:10;" points="16,16 25,25 34,34 "></polyline> </g></svg>',
               sound: false,
               progress: true,
            })
            selectedFile.value = ''
            return
         }

         setChosenFile(file)

         const reader = new FileReader()
         const fileUrl = URL.createObjectURL(file)

         reader.onload = () => {
            if (file.type.startsWith('image/')) {
               setSelectedImage(reader.result as string)
            } else if (file.type.startsWith('video/')) {
               setSelectedVideo(fileUrl)
            }
         }

         reader.readAsDataURL(file)
      }

      selectedFile.value = ''
   }

   const submitFile = async () => {
      if (!chosenFile) return
      const type = resolveMessageType(chosenFile.type)
      const folder = type === 'image' ? 'images' : type === 'video' ? 'videos' : 'files'
      try {
         setIsSendingFile(true)
         await sendFile({
            file: chosenFile,
            folder,
            storageName: chosenFile.name,
            type,
            metadata: {
               contentType: chosenFile.type,
               contentDisposition: chosenFile.name,
            },
            fileName: chosenFile.name,
            fileSize: formatFileSize(chosenFile.size),
         })
         setChosenFile(null)
         closeModal()
      } catch {
         setIsSendingFile(false)
      } finally {
         setIsSendingFile(false)
      }
   }

   const formatFileName = (name: string): string => {
      if (name.length < 30) return name
      return `${name.slice(0, 10)}...${name.slice(-10)}`
   }

   useEffect(() => {
      handleFile()
   }, [selectedFile.files])
   return (
      <motion.div className={styles.send} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4 }}>
         {selectedImage && <Image src={selectedImage} className={styles.send__image} alt={'selected image'} width={330} height={300} />}
         {selectedVideo && (
            <video controls width="330" height="300" className={styles.send__image}>
               <source src={selectedVideo} type={chosenFile?.type} />
            </video>
         )}
         {chosenFile && !selectedImage && !selectedVideo && (
            <div className={'flex items-end gap-[15px]'}>
               <span className={'bg-[#3a5bbf] rounded-full p-[10px]'}>
                  <File />
               </span>
               <div>
                  <p className={`${styles.send__text} mt-0! text-left! font-medium!`}>{formatFileName(chosenFile.name)}</p>
                  <p className={'mt-[5px] leading-[100%] text-white/70 text-[16px]'}>{formatFileSize(chosenFile.size)}</p>
               </div>
            </div>
         )}
         <div className={'flex justify-between items-center mt-6 gap-[20px]'}>
            <button
               className={styles.send__cancelButton}
               onClick={() => {
                  closeModal()
                  setChosenFile(null)
                  if (isReplaceMessage) dispatch(setIsReplaceMessage(false))
               }}
            >
               Cancel
            </button>
            <button className={styles.send__deleteButton} onClick={submitFile} disabled={isSendingFile}>
               <span className={isSendingFile ? 'invisible' : undefined}>{isReplaceMessage ? 'Replace' : 'Send'}</span>
               {isSendingFile && <ClipLoader size={18} color={'white'} cssOverride={{ display: 'block' }} />}
            </button>
         </div>
      </motion.div>
   )
}

export default SendModal
