import { NextResponse } from "next/server";
import { warehouseService } from "@/services/warehouse.service";

export async function GET() {
  const result = await warehouseService.getAll();

  if (!result.success) {
    return NextResponse.json(
      { error: result.message },
      { status: 500 }
    );
  }

  return NextResponse.json(result.data);
}
