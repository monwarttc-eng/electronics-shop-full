import { login } from "@/lib/actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <form action={login} className="card mx-auto mt-24 grid max-w-sm gap-3">
      <h1 className="text-xl font-bold">Sign in</h1>
      {error && <p className="text-red-600">Wrong username or password.</p>}
      <input name="username" placeholder="Username" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>Sign in</button>
    </form>
  );
}
