export enum Role {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  VIEWER = "VIEWER",
}

export interface UserEntity {
  id: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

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
