"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth } from "../_utils/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);                             

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="max-w-md mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold text-center">Sign In</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          placeholder="Email"
          className="border w-full p-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="border w-full p-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="
            w-full 
            bg-blue-600 
            text-white 
            py-2 
            rounded 
            transition 
            duration-200 
            hover:bg-blue-700 
            cursor-pointer 
            disabled:opacity-60 
            disabled:cursor-not-allowed
          "
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <p className="text-sm text-center">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="text-blue-600 underline">
          Sign up
        </Link>
      </p>
    </main>
  );
}
