"use client";

import { useState, useEffect, useCallback } from "react";
import { getViewerStockAction } from "@/actions/viewer.actions";
import { takeStockAction } from "@/actions/stock.actions";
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
  createdAt: Date;
}

interface Warehouse {
  id: string;
  name: string;
}

export default function AdminStockPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [sort, setSort] = useState<"asc" | "desc">("asc");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isTakingStock, setIsTakingStock] = useState(false);

  const loadProducts = useCallback(async () => {
    if (!warehouseId) {
      setProducts([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const result = await getViewerStockAction(warehouseId);
    if (result.success && result.data) {
      const sorted = [...(result.data as Product[])].sort((a, b) => {
        if (!a.expiredDate) return 1;
        if (!b.expiredDate) return -1;
        return sort === "asc"
          ? new Date(a.expiredDate).getTime() - new Date(b.expiredDate).getTime()
          : new Date(b.expiredDate).getTime() - new Date(a.expiredDate).getTime();
      });
      setProducts(sorted);
    }
    setIsLoading(false);
  }, [warehouseId, sort]);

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

  async function handleTakeStock(productId: string, productName: string, maxQty: number) {
    const amountStr = prompt(`Ambil stok untuk "${productName}"\n\nMasukkan jumlah (max: ${maxQty}):`);

    if (!amountStr) return; // Cancelled

    const amount = Number(amountStr);

    if (isNaN(amount) || amount <= 0) {
      setMessage("Jumlah tidak valid!");
      return;
    }

    setIsTakingStock(true);
    setMessage("");

    const result = await takeStockAction(productId, amount);

    if (result.success) {
      setMessage(result.message);
      await loadProducts();
    } else {
      setMessage(result.message);
    }

    setIsTakingStock(false);
  }

  function isExpired(product: Product): boolean {
    if (!product.expiredDate) return false;
    return new Date(product.expiredDate) < new Date();
  }

  function getStatusBadge(product: Product) {
    const expired = isExpired(product);

    if (expired) {
      return <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">Expired</span>;
    }

    switch (product.status) {
      case "RECEIVED":
        return <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">Received</span>;
      case "PLANNED":
        return <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">Planned</span>;
      case "STORED":
        return <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">Stored</span>;
      default:
        return <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">{product.status}</span>;
    }
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Stock Management</h1>
            <p className="text-sm text-gray-600">Lihat dan kelola stok produk di warehouse</p>
          </div>
          <div className="flex items-center gap-4">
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
            <div className="flex items-center gap-2">
              <label htmlFor="sortOrder" className="text-sm font-medium text-gray-700">
                Sort by Expired:
              </label>
              <select
                id="sortOrder"
                value={sort}
                onChange={(e) => setSort(e.target.value as "asc" | "desc")}
                className="bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
              >
                <option value="asc">Oldest First</option>
                <option value="desc">Newest First</option>
              </select>
            </div>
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

        {/* Stock Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Daftar Stok ({products.length} items)
            </h2>
          </div>

          {isLoading ? (
            <div className="p-6 text-center text-gray-500">Loading stock...</div>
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
              <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada stok</h3>
              <p className="mt-1 text-sm text-gray-500">
                Belum ada produk di warehouse ini.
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
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((product) => {
                    const expired = isExpired(product);
                    const canTake = !expired && product.quantity > 0 && product.status === "STORED";
                    return (
                      <tr
                        key={product.id}
                        className={`hover:bg-gray-50 transition-colors ${expired ? "bg-red-50" : ""}`}
                      >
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
                          {product.location?.code ? (
                            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                              {product.location.code}
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {getStatusBadge(product)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => handleTakeStock(product.id, product.name, product.quantity)}
                            disabled={!canTake || isTakingStock}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                              canTake && !isTakingStock
                                ? "bg-orange-600 text-white hover:bg-orange-700"
                                : "bg-gray-300 text-gray-500 cursor-not-allowed"
                            }`}
                          >
                            {isTakingStock ? "Processing..." : "Take Stock"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
