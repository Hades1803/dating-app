"use client";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">Dating App</h1>

      <button
        onClick={() => router.push("/login")}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Login
      </button>

      <button
        onClick={() => router.push("/register")}
        className="bg-green-500 text-white px-4 py-2 rounded"
      >
        Register
      </button>
    </div>
  );
}