"use server";

import { authService } from "@/services/auth.service";
import { CreateUserInput } from "@/domain/entities/user.entity";
import { signToken } from "@/lib/jwt";

export async function loginAction(email: string, password: string) {
  const result = await authService.login(email, password);

  if (!result.success || !result.user) {
    return { success: false, message: result.message };
  }

  const token = signToken({
    userId: result.user.id,
    email: result.user.email,
    role: result.user.role,
  });

  return {
    success: true,
    message: result.message,
    token,
    role: result.user.role,
  };
}

export async function registerAction(input: CreateUserInput) {
  return await authService.register(input);
}
