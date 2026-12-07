import dayjs from 'dayjs'

export const formatMessageDate = (date: string | Date) => dayjs(date).format('MMM D, YYYY HH:mm')
