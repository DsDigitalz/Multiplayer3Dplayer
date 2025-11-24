// /components/Header.tsx

"use client";
import Link from "next/link";
import { useAuth } from "@/lib/AuthProvider";

export default function Header() {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <header className="bg-gray-800 text-white px-6 py-4 flex justify-between items-center">
      <div className="text-xl font-bold">
        <Link href="/">MyApp</Link>
      </div>

      <div className="flex items-center space-x-4">
        {!user ? (
          <>
            <Link
              href="/login"
              className="px-3 py-1 rounded hover:bg-gray-700 transition"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-700 transition"
            >
              Sign Up
            </Link>
          </>
        ) : (
          <>
            <span className="font-medium">{user.email}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1 bg-red-600 rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}
