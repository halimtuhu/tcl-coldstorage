import { prisma } from "@/lib/prisma";
import {
  CreateWarehouseInput,
  UpdateWarehouseInput,
  WarehouseEntity,
} from "@/domain/entities/warehouse.entity";

export interface IWarehouseRepository {
  create(input: CreateWarehouseInput): Promise<WarehouseEntity>;
  findById(id: string): Promise<WarehouseEntity | null>;
  findAll(): Promise<WarehouseEntity[]>;
  update(id: string, input: UpdateWarehouseInput): Promise<WarehouseEntity>;
  delete(id: string): Promise<void>;
}

export class WarehouseRepository implements IWarehouseRepository {
  async create(input: CreateWarehouseInput): Promise<WarehouseEntity> {
    return await prisma.warehouse.create({
      data: input,
    });
  }

  async findById(id: string): Promise<WarehouseEntity | null> {
    return await prisma.warehouse.findUnique({
      where: { id },
    });
  }

  async findAll(): Promise<WarehouseEntity[]> {
    return await prisma.warehouse.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async update(id: string, input: UpdateWarehouseInput): Promise<WarehouseEntity> {
    return await prisma.warehouse.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.warehouse.delete({
      where: { id },
    });
  }
}

export const warehouseRepository = new WarehouseRepository();
