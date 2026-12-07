import * as Yup from 'yup'

export const createRoomSchema = Yup.object().shape({
   roomName: Yup.string().trim().required('Room name is required.'),
})
