"use client";

import { useEffect, useState } from "react";
import {
  getProductsByWarehouseId,
  deleteProduct,
  createProduct,
  updateProduct,
} from "@/actions/product.actions";
import { getAllWarehouses } from "@/actions/warehouse.actions";
import { confirmPutawayAction } from "@/actions/putaway.actions";
import { takeStockAction } from "@/actions/stock.actions";
import { ProductEntity, CreateProductInput } from "@/domain/entities/product.entity";
import { WarehouseEntity } from "@/domain/entities/warehouse.entity";

export default function ProductManagementPage() {
  const [products, setProducts] = useState<ProductEntity[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseEntity[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductEntity | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    quantity: 0,
    expiredDate: "",
  });

  // Receiving modal
  const [showReceivingModal, setShowReceivingModal] = useState(false);
  const [receivingData, setReceivingData] = useState({
    name: "",
    quantity: 0,
    expiredDate: "",
  });

  // Take stock modal
  const [showTakeStockModal, setShowTakeStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductEntity | null>(null);
  const [takeQuantity, setTakeQuantity] = useState(0);

  useEffect(() => {
    loadWarehouses();
  }, []);

  useEffect(() => {
    if (selectedWarehouse) {
      loadProducts();
    }
  }, [selectedWarehouse]);

  async function loadWarehouses() {
    const res = await getAllWarehouses();
    if (res.success && res.data) {
      setWarehouses(res.data as WarehouseEntity[]);
      if (res.data.length > 0) {
        setSelectedWarehouse(res.data[0].id);
      }
    }
  }

  async function loadProducts() {
    if (!selectedWarehouse) return;
    setLoading(true);
    const res = await getProductsByWarehouseId(selectedWarehouse);
    if (res.success && res.data) {
      setProducts(res.data as ProductEntity[]);
    } else {
      showMessage(res.message, "error");
    }
    setLoading(false);
  }

  function showMessage(msg: string, type: "success" | "error" = "success") {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 3000);
  }

  function openCreateModal() {
    setEditingProduct(null);
    setFormData({ name: "", quantity: 0, expiredDate: "" });
    setShowModal(true);
  }

  function openEditModal(product: ProductEntity) {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      quantity: product.quantity,
      expiredDate: product.expiredDate ? new Date(product.expiredDate).toISOString().split("T")[0] : "",
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const input = {
      name: formData.name,
      quantity: Number(formData.quantity),
      expiredDate: formData.expiredDate ? new Date(formData.expiredDate) : undefined,
    };

    let res;
    if (editingProduct) {
      res = await updateProduct(editingProduct.id, input);
    } else {
      const createInput: CreateProductInput = {
        ...input,
        warehouseId: selectedWarehouse,
      };
      res = await createProduct(createInput);
    }

    if (res.success) {
      showMessage(res.message, "success");
      setShowModal(false);
      loadProducts();
    } else {
      showMessage(res.message, "error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;

    const res = await deleteProduct(id);
    if (res.success) {
      showMessage(res.message, "success");
      loadProducts();
    } else {
      showMessage(res.message, "error");
    }
  }

  // Receiving handlers
  function openReceivingModal() {
    setReceivingData({ name: "", quantity: 0, expiredDate: "" });
    setShowReceivingModal(true);
  }

  async function handleReceiving(e: React.FormEvent) {
    e.preventDefault();

    const createInput: CreateProductInput = {
      name: receivingData.name,
      quantity: Number(receivingData.quantity),
      expiredDate: receivingData.expiredDate ? new Date(receivingData.expiredDate) : undefined,
      warehouseId: selectedWarehouse,
    };

    const res = await createProduct(createInput);
    if (res.success) {
      showMessage(res.message, "success");
      setShowReceivingModal(false);
      loadProducts();
    } else {
      showMessage(res.message, "error");
    }
  }

  // Put away handler
  async function handlePutAway(product: ProductEntity) {
    if (product.status !== "PLANNED") {
      showMessage("Only PLANNED products can be put away", "error");
      return;
    }

    if (!confirm(`Confirm put away for ${product.name} at location ${product.location?.code}?`)) {
      return;
    }

    const res = await confirmPutawayAction(product.id);
    if (res.success) {
      showMessage(res.message, "success");
      loadProducts();
    } else {
      showMessage(res.message, "error");
    }
  }

  // Take stock handlers
  function openTakeStockModal(product: ProductEntity) {
    if (product.status !== "STORED") {
      showMessage("Only STORED products can be taken", "error");
      return;
    }
    setSelectedProduct(product);
    setTakeQuantity(0);
    setShowTakeStockModal(true);
  }

  async function handleTakeStock(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) return;

    const res = await takeStockAction(selectedProduct.id, Number(takeQuantity));
    if (res.success) {
      showMessage(res.message, "success");
      setShowTakeStockModal(false);
      loadProducts();
    } else {
      showMessage(res.message, "error");
    }
  }

  function getStatusBadge(status: string) {
    const colors = {
      RECEIVED: "bg-yellow-100 text-yellow-800",
      PLANNED: "bg-blue-100 text-blue-800",
      STORED: "bg-green-100 text-green-800",
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  }

  function isExpired(expiredDate: Date | null): boolean {
    if (!expiredDate) return false;
    return new Date(expiredDate) < new Date();
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
        <div className="flex gap-3">
          <button
            onClick={openReceivingModal}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
          >
            + Receive Product
          </button>
          <button
            onClick={openCreateModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            + Add Product
          </button>
        </div>
      </div>

      {/* Warehouse Selector */}
      <div className="mb-6">
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Select Warehouse
        </label>
        <select
          value={selectedWarehouse}
          onChange={(e) => setSelectedWarehouse(e.target.value)}
          className="w-full max-w-xs bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
        >
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`px-4 py-3 rounded-md mb-6 ${
            messageType === "success"
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Products Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-500">Loading...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expired Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      isExpired(product.expiredDate) ? "bg-red-50" : ""
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div className="flex items-center gap-2">
                        {product.name}
                        {isExpired(product.expiredDate) && (
                          <span className="px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">
                            EXPIRED
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.location?.code || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(
                          product.status
                        )}`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {product.expiredDate ? (
                        <span
                          className={
                            isExpired(product.expiredDate)
                              ? "text-red-600 font-semibold"
                              : "text-gray-500"
                          }
                        >
                          {new Date(product.expiredDate).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditModal(product)}
                            className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 hover:text-red-800 font-medium transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                        <div className="flex gap-2">
                          {product.status === "PLANNED" && (
                            <button
                              onClick={() => handlePutAway(product)}
                              className="text-purple-600 hover:text-purple-800 font-medium transition-colors"
                            >
                              Put Away
                            </button>
                          )}
                          {product.status === "STORED" && (
                            <button
                              onClick={() => openTakeStockModal(product)}
                              className="text-orange-600 hover:text-orange-800 font-medium transition-colors"
                            >
                              Take Stock
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit/Add Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              {editingProduct ? "Edit Product" : "Add Product"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Product Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Quantity
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: Number(e.target.value) })
                  }
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Expired Date (Optional)
                </label>
                <input
                  type="date"
                  value={formData.expiredDate}
                  onChange={(e) =>
                    setFormData({ ...formData, expiredDate: e.target.value })
                  }
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  {editingProduct ? "Update" : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receiving Modal */}
      {showReceivingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Receive Product</h2>
            <form onSubmit={handleReceiving} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Product Name
                </label>
                <input
                  type="text"
                  value={receivingData.name}
                  onChange={(e) => setReceivingData({ ...receivingData, name: e.target.value })}
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Quantity
                </label>
                <input
                  type="number"
                  value={receivingData.quantity}
                  onChange={(e) =>
                    setReceivingData({ ...receivingData, quantity: Number(e.target.value) })
                  }
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Expired Date (Optional)
                </label>
                <input
                  type="date"
                  value={receivingData.expiredDate}
                  onChange={(e) =>
                    setReceivingData({ ...receivingData, expiredDate: e.target.value })
                  }
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                >
                  Receive
                </button>
                <button
                  type="button"
                  onClick={() => setShowReceivingModal(false)}
                  className="flex-1 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Take Stock Modal */}
      {showTakeStockModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Take Stock</h2>
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-gray-700">
                <strong>Product:</strong> {selectedProduct.name}
              </p>
              <p className="text-sm text-gray-700">
                <strong>Location:</strong> {selectedProduct.location?.code}
              </p>
              <p className="text-sm text-gray-700">
                <strong>Available:</strong> {selectedProduct.quantity}
              </p>
            </div>
            <form onSubmit={handleTakeStock} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Quantity to Take
                </label>
                <input
                  type="number"
                  value={takeQuantity}
                  onChange={(e) => setTakeQuantity(Number(e.target.value))}
                  className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                  min="1"
                  max={selectedProduct.quantity}
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors"
                >
                  Take Stock
                </button>
                <button
                  type="button"
                  onClick={() => setShowTakeStockModal(false)}
                  className="flex-1 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
