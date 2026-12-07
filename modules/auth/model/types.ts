export interface LoginFormFields {
   email: string
   password: string
}

export interface ForgotFormFields {
   email: string
}

export interface ResetFormFields {
   password: string
}

export interface RegisterFormFields extends LoginFormFields {
   username: string
}

export interface ResetPasswordParams {
   token: string
   password: string
}
