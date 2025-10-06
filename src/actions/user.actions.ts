"use server";

import { userService } from "@/services/user.service";
import { Role } from "@/domain/entities/user.entity";

export async function getUsersAction() {
  try {
    const data = await userService.list();
    return { success: true, data, message: "" };
  } catch (err: unknown) {
    return { success: false, message: err instanceof Error ? err.message : "Unknown error", data: [] };
  }
}

export async function createUserAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as Role;

  try {
    const data = await userService.create({ email, password, role });
    return { success: true, data, message: "User created successfully" };
  } catch (err: unknown) {
    return { success: false, message: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function deleteUserAction(id: string) {
  try {
    await userService.remove(id);
    return { success: true, message: "User deleted successfully" };
  } catch (err: unknown) {
    return { success: false, message: err instanceof Error ? err.message : "Unknown error" };
  }
}
