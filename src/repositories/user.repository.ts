import { prisma } from "@/lib/prisma";
import { CreateUserInput, UpdateUserInput, UserEntity } from "@/domain/entities/user.entity";

export interface IUserRepository {
  create(input: CreateUserInput): Promise<UserEntity>;
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findAll(): Promise<UserEntity[]>;
  update(id: string, input: UpdateUserInput): Promise<UserEntity>;
  delete(id: string): Promise<void>;
}

export class UserRepository implements IUserRepository {
  async create(input: CreateUserInput): Promise<UserEntity> {
    return await prisma.user.create({
      data: input,
    });
  }

  async findById(id: string): Promise<UserEntity | null> {
    return await prisma.user.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findAll(): Promise<UserEntity[]> {
    return await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async update(id: string, input: UpdateUserInput): Promise<UserEntity> {
    return await prisma.user.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }
}

export const userRepository = new UserRepository();
