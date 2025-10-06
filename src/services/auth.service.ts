import bcrypt from "bcryptjs";
import { userRepository, IUserRepository } from "@/repositories/user.repository";
import { CreateUserInput, UserEntity } from "@/domain/entities/user.entity";

export interface LoginResult {
  success: boolean;
  message: string;
  user?: Omit<UserEntity, "password">;
}

export interface RegisterResult {
  success: boolean;
  message: string;
  user?: Omit<UserEntity, "password">;
}

export class AuthService {
  constructor(private userRepo: IUserRepository) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.userRepo.findByEmail(email);

    if (!user) {
      return { success: false, message: "Email atau password salah" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return { success: false, message: "Email atau password salah" };
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = user;

    return {
      success: true,
      message: "Login berhasil",
      user: userWithoutPassword,
    };
  }

  async register(input: CreateUserInput): Promise<RegisterResult> {
    const existingUser = await this.userRepo.findByEmail(input.email);

    if (existingUser) {
      return { success: false, message: "Email sudah terdaftar" };
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await this.userRepo.create({
      ...input,
      password: hashedPassword,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = user;

    return {
      success: true,
      message: "Registrasi berhasil",
      user: userWithoutPassword,
    };
  }
}

export const authService = new AuthService(userRepository);
