import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { CreateUserInput } from "@/domain/entities/user.entity";

export const userService = {
  async list() {
    return userRepository.findAll();
  },

  async create(input: CreateUserInput) {
    if (!input.email || !input.password) {
      throw new Error("Email & password required");
    }

    const hashed = await bcrypt.hash(input.password, 10);
    return userRepository.create({
      email: input.email,
      password: hashed,
      role: input.role || "VIEWER",
    });
  },

  async remove(id: string, currentUserId?: string) {
    if (currentUserId && id === currentUserId) {
      throw new Error("Cannot delete yourself");
    }
    return userRepository.delete(id);
  },
};
