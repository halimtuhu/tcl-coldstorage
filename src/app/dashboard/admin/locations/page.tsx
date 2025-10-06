"use client";

import { useState, useEffect, useCallback } from "react";
import { createLocationAction, getLocationsByWarehouseAction, updateLocationStatusAction } from "@/actions/location.actions";
import { runAutoPlanningAction } from "@/actions/autoPlanning.actions";
import { getAllWarehouses } from "@/actions/warehouse.actions";

interface Location {
  id: string;
  code: string;
  warehouseId: string;
  isOccupied: boolean;
  product?: {
    id: string;
    name: string;
  } | null;
  createdAt?: string;
}

interface Warehouse {
  id: string;
  name: string;
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);

  const loadLocations = useCallback(async () => {
    if (!warehouseId) {
      setLocations([]);
      setIsLoadingList(false);
      return;
    }
    setIsLoadingList(true);
    const result = await getLocationsByWarehouseAction(warehouseId);
    if (result.success && result.data) {
      setLocations(result.data as Location[]);
    }
    setIsLoadingList(false);
  }, [warehouseId]);

  useEffect(() => {
    // Load warehouses on mount
    async function fetchWarehouses() {
      const result = await getAllWarehouses();
      if (result.success && result.data) {
        const warehouseList = result.data as Warehouse[];
        setWarehouses(warehouseList);
        // Set first warehouse as default if available
        if (warehouseList.length > 0) {
          setWarehouseId(warehouseList[0].id);
        }
      }
    }
    fetchWarehouses();
  }, []);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.set("code", code);
    formData.set("warehouseId", warehouseId);

    const result = await createLocationAction(formData);

    if (result.success) {
      setMessage("Location added successfully!");
      setCode("");
      await loadLocations();
    } else {
      setMessage(result.message);
    }

    setIsLoading(false);
  }

  async function handleRunAutoPlanning() {
    setIsLoading(true);
    setMessage("");

    const result = await runAutoPlanningAction(warehouseId);

    if (result.success) {
      setMessage(result.message);
      await loadLocations();
    } else {
      setMessage(result.message);
    }

    setIsLoading(false);
  }

  async function handleUpdateStatus(locationId: string, currentStatus: boolean) {
    setIsLoading(true);
    setMessage("");

    const newStatus = !currentStatus;
    const result = await updateLocationStatusAction(locationId, newStatus);

    if (result.success) {
      setMessage(result.message);
      await loadLocations();
    } else {
      setMessage(result.message);
    }

    setIsLoading(false);
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Location Management</h1>
            <div className="flex items-center gap-2">
              <label htmlFor="warehouseFilter" className="text-sm font-medium text-gray-700">
                Filter by Warehouse:
              </label>
              <select
                id="warehouseFilter"
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
              >
                <option value="">All Warehouses</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            onClick={handleRunAutoPlanning}
            disabled={isLoading || !warehouseId}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400"
          >
            {isLoading ? "Running..." : "Run Auto-Planning"}
          </button>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`p-4 rounded-md border ${
              message.includes("success") || message.includes("Successfully")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {/* Add Location Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Location</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                Location Code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., A1, B2, C3"
                required
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="warehouseId" className="block text-sm font-medium text-gray-700 mb-2">
                Warehouse
              </label>
              <select
                id="warehouseId"
                name="warehouseId"
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                required
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
              >
                <option value="" disabled>Select a warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
              {isLoading ? "Adding..." : "Add Location"}
            </button>
          </form>
        </div>

        {/* Locations List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Existing Locations</h2>
          </div>

          {isLoadingList ? (
            <div className="p-6 text-center text-gray-500">Loading locations...</div>
          ) : locations.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No locations found for this warehouse</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Created At
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {locations.map((location) => (
                    <tr key={location.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {location.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {location.isOccupied ? (
                          <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">
                            Occupied
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                            Available
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {location.product?.name || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {location.createdAt ? new Date(location.createdAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {/* Can mark available only if occupied AND has product */}
                        {location.isOccupied && location.product && (
                          <button
                            onClick={() => handleUpdateStatus(location.id, location.isOccupied)}
                            disabled={isLoading}
                            className="px-3 py-1 rounded-md text-xs font-medium transition-colors bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Mark Available
                          </button>
                        )}

                        {/* Can mark occupied only if available AND has product */}
                        {!location.isOccupied && location.product && (
                          <button
                            onClick={() => handleUpdateStatus(location.id, location.isOccupied)}
                            disabled={isLoading}
                            className="px-3 py-1 rounded-md text-xs font-medium transition-colors bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Mark Occupied
                          </button>
                        )}

                        {/* Show info if no product */}
                        {!location.product && (
                          <span className="text-xs text-gray-400">No product</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
