import CreateForm from "@/components/auth/Create";

export default function CreatePage() {
  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <div className="w-full max-w-sm rounded-2xl border p-6 shadow-sm">
        <h1 className="text-xl font-semibold mb-4">Create</h1>
        <CreateForm />
        <p className="text-xs text-gray-500 mt-4">
          Already have an account? Log in below.
        </p>
      </div>
    </main>
  );
}
