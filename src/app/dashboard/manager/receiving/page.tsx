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
  const [isModalOpen, setIsModalOpen] = useState(false);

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

    const form = e.currentTarget;
    const formData = new FormData(form);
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
      form.reset();
      loadProducts();
      // Close modal after 1.5 seconds
      setTimeout(() => {
        setIsModalOpen(false);
        setMessage("");
      }, 1500);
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
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Receiving (Tally)
          </h1>
          <p className="text-gray-600 text-sm">
            Catat produk baru yang datang ke gudang
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          + Tambah Produk
        </button>
      </div>

      {/* Warehouse Selection */}
      <div className="mb-6 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Pilih Gudang
        </label>
        <select
          value={selectedWarehouseId}
          onChange={(e) => setSelectedWarehouseId(e.target.value)}
          className="border border-gray-300 rounded-md p-3 w-full text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
        >
          <option value="">-- Pilih Gudang --</option>
          {warehouses.map((wh) => (
            <option key={wh.id} value={wh.id}>
              {wh.name}
            </option>
          ))}
        </select>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                Tambah Produk Baru
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setMessage("");
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Nama Produk
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  className="border border-gray-300 rounded-md p-3 w-full text-gray-900 bg-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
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
                  className="border border-gray-300 rounded-md p-3 w-full text-gray-900 bg-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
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
                  className="border border-gray-300 rounded-md p-3 w-full text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>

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

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isLoading || !selectedWarehouseId}
                  className="flex-1 bg-blue-600 text-white px-6 py-2.5 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                >
                  {isLoading ? "Loading..." : "Simpan"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setMessage("");
                  }}
                  className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                    <td className="px-4 py-3 text-sm">
                      {p.location?.code ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          {p.location.code}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                          Belum masuk gudang
                        </span>
                      )}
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
