export default function AdminDashboard() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Total Users
          </h3>
          <p className="text-3xl font-bold text-blue-600">-</p>
        </div>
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
          Access Level: Full Access
        </h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>✅ Manage users and roles</li>
          <li>✅ Manage warehouses</li>
          <li>✅ Manage products and inventory</li>
          <li>✅ View all reports and analytics</li>
        </ul>
      </div>
    </div>
  );
}
