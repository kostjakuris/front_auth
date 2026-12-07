import React, { FC } from 'react'

import styles from './input.module.scss'

interface InputProps {
   name: string
   placeholder?: string
   type: string
   value: string
   onChangeFn: (e: React.ChangeEvent<HTMLInputElement>) => void
   onBlurFn?: (e: React.ChangeEvent<HTMLInputElement>) => void
   class_name?: string
   isTouched?: boolean | undefined
   isErrorHidden?: boolean
   error?: string | undefined
}

const Input: FC<InputProps> = ({ name, placeholder, type, value, onChangeFn, onBlurFn, isTouched, class_name, error, isErrorHidden = false }) => {
   return (
      <>
         <input
            className={class_name ? class_name : styles.field}
            name={name}
            placeholder={placeholder}
            type={type}
            value={value}
            onChange={onChangeFn}
            onBlur={onBlurFn}
         />
         {!isErrorHidden && <div className={`${styles.error} ${isTouched && error ? styles.open : ''}`}>{error}</div>}
      </>
   )
}

export default Input
