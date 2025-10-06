"use client";

import { useState, useEffect, useCallback } from "react";
import {
  createProduct,
  getProductsByWarehouseId,
} from "@/actions/product.actions";
import { getAllWarehouses } from "@/actions/warehouse.actions";
import { WarehouseEntity } from "@/domain/entities/warehouse.entity";
import { ProductEntity } from "@/domain/entities/product.entity";

export default function ReceivingPage() {
  const [warehouses, setWarehouses] = useState<WarehouseEntity[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("");
  const [products, setProducts] = useState<ProductEntity[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function loadWarehouses() {
    const res = await getAllWarehouses();
    if (res.success && res.data) {
      const warehouseData = res.data as WarehouseEntity[];
      setWarehouses(warehouseData);
      if (warehouseData.length > 0) {
        setSelectedWarehouseId(warehouseData[0].id);
      }
    }
  }

  const loadProducts = useCallback(async () => {
    if (!selectedWarehouseId) return;
    const res = await getProductsByWarehouseId(selectedWarehouseId);
    if (res.success && res.data) {
      setProducts(res.data as ProductEntity[]);
    }
  }, [selectedWarehouseId]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const quantity = Number(formData.get("quantity"));
    const expiredDate = formData.get("expiredDate") as string;

    if (!name || !quantity || !expiredDate) {
      setMessage("Semua field harus diisi");
      setIsLoading(false);
      return;
    }

    const res = await createProduct({
      warehouseId: selectedWarehouseId,
      name,
      quantity,
      expiredDate: new Date(expiredDate),
    });

    if (!res.success) {
      setMessage(res.message || "Gagal menambahkan produk");
    } else {
      setMessage("Product added successfully!");
      e.currentTarget.reset();
      loadProducts();
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadWarehouses();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [selectedWarehouseId, loadProducts]);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Receiving (Tally)
        </h1>
        <p className="text-gray-600 text-sm">
          Catat produk baru yang datang ke gudang
        </p>
      </div>

      {/* Warehouse Selection */}
      <div className="mb-6 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Pilih Gudang
        </label>
        <select
          value={selectedWarehouseId}
          onChange={(e) => setSelectedWarehouseId(e.target.value)}
          className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">-- Pilih Gudang --</option>
          {warehouses.map((wh) => (
            <option key={wh.id} value={wh.id}>
              {wh.name}
            </option>
          ))}
        </select>
      </div>

      {/* Add Product Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm space-y-6 mb-6"
      >
        <h2 className="text-lg font-semibold text-gray-900">
          Tambah Produk Baru
        </h2>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Nama Produk
          </label>
          <input
            name="name"
            type="text"
            required
            className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Masukkan nama produk"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Quantity
          </label>
          <input
            name="quantity"
            type="number"
            min="1"
            required
            className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Masukkan jumlah"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Tanggal Kadaluarsa
          </label>
          <input
            name="expiredDate"
            type="date"
            required
            className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !selectedWarehouseId}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isLoading ? "Loading..." : "Add Product"}
        </button>

        {message && (
          <p
            className={`text-sm rounded-md p-3 ${
              message.includes("success")
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {message}
          </p>
        )}
      </form>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Daftar Produk
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="divide-x divide-gray-200">
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                  Nama Produk
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                  Qty
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                  Expired Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                  Location
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-gray-500 text-sm"
                  >
                    Belum ada produk. Tambahkan produk baru di atas.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {p.quantity}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {p.expiredDate
                        ? new Date(p.expiredDate).toLocaleDateString("id-ID")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {p.location ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
