
type ROLE = 'attendee'| 'organizer'

export interface AuthUser {
    name : string,
    email : string,
    password: string, 
    role ?: ROLE,
}