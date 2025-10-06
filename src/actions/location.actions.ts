"use server";

import { locationService } from "@/services/location.service";

export async function createLocationAction(formData: FormData) {
  try {
    const code = formData.get("code") as string;
    const warehouseId = formData.get("warehouseId") as string;

    if (!code || !warehouseId) {
      return {
        success: false,
        message: "Location code and warehouse ID are required",
      };
    }

    const data = await locationService.create({ code, warehouseId });

    return {
      success: true,
      message: "Location created successfully",
      data,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create location";
    return {
      success: false,
      message,
    };
  }
}

export async function getLocationsByWarehouseAction(warehouseId: string) {
  try {
    const locations = await locationService.list(warehouseId);

    return {
      success: true,
      message: "Locations retrieved successfully",
      data: locations,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to retrieve locations";
    return {
      success: false,
      message,
      data: [],
    };
  }
}

export async function getLocationByIdAction(id: string) {
  try {
    const location = await locationService.findById(id);

    if (!location) {
      return {
        success: false,
        message: "Location not found",
      };
    }

    return {
      success: true,
      message: "Location retrieved successfully",
      data: location,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to retrieve location";
    return {
      success: false,
      message,
    };
  }
}

export async function updateLocationStatusAction(id: string, isOccupied: boolean) {
  try {
    const location = await locationService.updateStatus(id, isOccupied);

    return {
      success: true,
      message: `Location status updated to ${isOccupied ? "occupied" : "available"}`,
      data: location,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update location status";
    return {
      success: false,
      message,
    };
  }
}
