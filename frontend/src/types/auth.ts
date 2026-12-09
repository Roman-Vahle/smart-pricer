
export type User = {
    userId: number
    userName: string
    userEmail: string
}

export type LoginResponse = {
    token: string
    user: User
}
