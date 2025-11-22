// app/page.tsx
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold text-center">Welcome to Seafarers Platform</h1>
        <div className="flex gap-4 mt-8">
            <Link href="/login" className="px-4 py-2 font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600">
                Login
            </Link>
            <Link href="/register" className="px-4 py-2 font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600">
                Register
            </Link>
        </div>
      </div>
    </main>
  );
}
