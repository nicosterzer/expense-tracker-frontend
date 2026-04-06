import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/authApi";
import { registerSchema } from "../schemas/authSchemas";

export default function RegisterPage() {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setError("root", { message: parsed.error.issues[0].message });
      return;
    }

    try {
      await authApi.register(values);
      navigate("/login");
    } catch (error) {
      setError("root", { message: error?.response?.data?.error || "Register failed" });
    }
  };

  return (
    <div className="mx-auto mt-20 max-w-md rounded bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Register</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <input className="w-full rounded border p-2" placeholder="First Name" {...register("firstName")} />
        <input className="w-full rounded border p-2" placeholder="Last Name" {...register("lastName")} />
        <input className="w-full rounded border p-2" placeholder="Email" {...register("email")} />
        <input className="w-full rounded border p-2" type="password" placeholder="Password" {...register("password")} />
        {(errors.root?.message) && <p className="text-sm text-red-600">{errors.root.message}</p>}
        <button disabled={isSubmitting} className="w-full rounded bg-slate-900 p-2 text-white">{isSubmitting ? "Creating..." : "Create account"}</button>
      </form>
      <p className="mt-3 text-sm text-slate-600">Have account? <Link className="underline" to="/login">Login</Link></p>
    </div>
  );
}
