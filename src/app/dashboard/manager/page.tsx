export default function ManagerDashboard() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Manager Dashboard
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Total Warehouses
          </h3>
          <p className="text-3xl font-bold text-green-600">-</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Total Products
          </h3>
          <p className="text-3xl font-bold text-purple-600">-</p>
        </div>
      </div>
      <div className="mt-8 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Access Level: Manager
        </h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>✅ Manage warehouses</li>
          <li>✅ Manage products and inventory</li>
          <li>✅ View reports</li>
          <li>❌ Cannot manage users</li>
        </ul>
      </div>
    </div>
  );
}
