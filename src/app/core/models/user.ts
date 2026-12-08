
export interface User {
    _id?: string;
    name: string;
    email: string;
}

// Data required when registering a new user, including their password.
export interface RegisterUserDto {
    name: string;
    email: string;
    password: string;
}

// Data required when logging in to an existing account.
export interface LoginUserDto {
    email: string;
    password: string;
}
