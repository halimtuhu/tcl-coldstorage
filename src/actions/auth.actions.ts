"use server";

import { authService } from "@/services/auth.service";
import { CreateUserInput } from "@/domain/entities/user.entity";
import { signToken } from "@/lib/jwt";

export async function loginAction(email: string, password: string) {
  try {
    const result = await authService.login(email, password);

    if (!result.success || !result.user) {
      return { success: false, message: result.message };
    }

    const token = await signToken({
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
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      message: "Terjadi kesalahan saat login. Silakan coba lagi."
    };
  }
}

export async function registerAction(input: CreateUserInput) {
  return await authService.register(input);
}
