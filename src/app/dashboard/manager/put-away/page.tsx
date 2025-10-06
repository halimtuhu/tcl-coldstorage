"use client";

import { useState, useEffect, useCallback } from "react";
import { getPlannedProductsAction, confirmPutawayAction } from "@/actions/putaway.actions";
import { getAllWarehouses } from "@/actions/warehouse.actions";

interface Product {
  id: string;
  name: string;
  quantity: number;
  expiredDate: Date | null;
  location?: {
    code: string;
  } | null;
  status: string;
}

interface Warehouse {
  id: string;
  name: string;
}

export default function PutAwayPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);

  const loadProducts = useCallback(async () => {
    if (!warehouseId) {
      setProducts([]);
      setIsLoadingList(false);
      return;
    }
    setIsLoadingList(true);
    const result = await getPlannedProductsAction(warehouseId);
    if (result.success && result.data) {
      setProducts(result.data as Product[]);
    }
    setIsLoadingList(false);
  }, [warehouseId]);

  useEffect(() => {
    async function fetchWarehouses() {
      const result = await getAllWarehouses();
      if (result.success && result.data) {
        const warehouseList = result.data as Warehouse[];
        setWarehouses(warehouseList);
        if (warehouseList.length > 0) {
          setWarehouseId(warehouseList[0].id);
        }
      }
    }
    fetchWarehouses();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  async function handleConfirm(productId: string, productName: string) {
    setIsLoading(true);
    setMessage("");

    const result = await confirmPutawayAction(productId);

    if (result.success) {
      setMessage(`${productName} berhasil dikonfirmasi disimpan!`);
      await loadProducts();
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
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Put Away Confirmation</h1>
            <p className="text-sm text-gray-600">
              Konfirmasi produk yang sudah ditempatkan di lokasi yang dialokasikan
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="warehouseFilter" className="text-sm font-medium text-gray-700">
              Warehouse:
            </label>
            <select
              id="warehouseFilter"
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
            >
              <option value="">Select Warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`p-4 rounded-md border ${
              message.includes("berhasil")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {/* Products Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Produk Menunggu Put-Away ({products.length})
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Produk yang sudah dialokasikan lokasi dan menunggu konfirmasi penyimpanan
            </p>
          </div>

          {isLoadingList ? (
            <div className="p-6 text-center text-gray-500">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada produk</h3>
              <p className="mt-1 text-sm text-gray-500">
                Belum ada produk yang menunggu konfirmasi put-away untuk warehouse ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Nama Produk
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Expired Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Lokasi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {product.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {product.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {product.expiredDate
                          ? new Date(product.expiredDate).toLocaleDateString("id-ID")
                          : "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {product.location?.code || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => handleConfirm(product.id, product.name)}
                          disabled={isLoading}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400 text-sm font-medium"
                        >
                          {isLoading ? "Processing..." : "Confirm Put Away"}
                        </button>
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
