"use client";

import { useEffect, useState } from "react";
import {
  getAllWarehouses,
  deleteWarehouse,
} from "@/actions/warehouse.actions";
import Link from "next/link";
import { WarehouseEntity } from "@/domain/entities/warehouse.entity";

export default function WarehouseListPage() {
  const [data, setData] = useState<WarehouseEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    const res = await getAllWarehouses();
    if (res.success && res.data) {
      setData(res.data);
    } else {
      setMessage(res.message);
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Apakah Anda yakin ingin menghapus warehouse ini?")) return;

    const res = await deleteWarehouse(id);
    if (res.success) {
      setMessage("Warehouse berhasil dihapus");
      load();
    } else {
      setMessage(res.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Warehouses</h1>

      <Link
        href="/dashboard/admin/warehouses/new"
        className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mb-4"
      >
        + Add Warehouse
      </Link>

      {message && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
          {message}
        </div>
      )}

      <table className="min-w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 p-3 text-left">ID</th>
            <th className="border border-gray-300 p-3 text-left">Name</th>
            <th className="border border-gray-300 p-3 text-left">Created At</th>
            <th className="border border-gray-300 p-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={4} className="border border-gray-300 p-3 text-center text-gray-500">
                No warehouses found
              </td>
            </tr>
          ) : (
            data.map((warehouse) => (
              <tr key={warehouse.id} className="hover:bg-gray-50">
                <td className="border border-gray-300 p-3">{warehouse.id}</td>
                <td className="border border-gray-300 p-3">{warehouse.name}</td>
                <td className="border border-gray-300 p-3">
                  {new Date(warehouse.createdAt).toLocaleDateString()}
                </td>
                <td className="border border-gray-300 p-3">
                  <button
                    onClick={() => handleDelete(warehouse.id)}
                    className="text-red-600 hover:text-red-800 font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
