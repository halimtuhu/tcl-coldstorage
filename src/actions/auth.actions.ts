"use server";

import { authService } from "@/services/auth.service";
import { CreateUserInput } from "@/domain/entities/user.entity";

export async function registerAction(input: CreateUserInput) {
  return await authService.register(input);
}
