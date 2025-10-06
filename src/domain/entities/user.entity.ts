import { Role, User } from "@prisma/client";

export type UserEntity = User;

export interface CreateUserInput {
  email: string;
  password: string;
  role?: Role;
}

export interface UpdateUserInput {
  email?: string;
  password?: string;
  role?: Role;
}

export { Role };
