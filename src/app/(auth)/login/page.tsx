"use client";

import { useState } from "react";
import { loginAction } from "@/actions/auth.actions";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;

      console.log("Attempting login with:", email);

      const res = await loginAction(email, password);

      console.log("Login response:", res);

      if (!res.success) {
        setMessage(res.message);
        setLoading(false);
        return;
      }

      // Store token in localStorage and cookies
      localStorage.setItem("token", res.token!);
      localStorage.setItem("role", res.role!);

      // Set cookie for middleware
      document.cookie = `token=${res.token!}; path=/; max-age=${7 * 24 * 60 * 60}`; // 7 days

      console.log("Redirecting to:", `/dashboard/${res.role!.toLowerCase()}`);

      // Use window.location for hard redirect to ensure middleware runs
      window.location.href = `/dashboard/${res.role!.toLowerCase()}`;
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Terjadi kesalahan. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900">
          WMS Cold Storage
        </h1>
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-8 bg-white border border-gray-200 rounded-lg shadow-sm"
        >
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="admin@wms.local"
              className="w-full border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-400"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="******"
              className="w-full border border-gray-300 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white px-4 py-3 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? "Loading..." : "Login"}
          </button>
          {message && (
            <p className="text-red-600 text-sm text-center">{message}</p>
          )}
        </form>
        <p className="text-center text-sm text-gray-600 mt-4">
          Default: admin@wms.local / 123456
        </p>
      </div>
    </div>
  );
}
