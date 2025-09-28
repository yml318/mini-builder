import LoginForm from "@/components/auth/Login";

export default function LoginPage() {
  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <div className="w-full max-w-sm rounded-2xl border p-6 shadow-sm">
        <h1 className="text-xl font-semibold mb-4">Log in</h1>
        <LoginForm />
        <p className="text-xs text-gray-500 mt-4">
          Don't have an account? Sign up below and then sign in.
        </p>
      </div>
    </main>
  );
}
