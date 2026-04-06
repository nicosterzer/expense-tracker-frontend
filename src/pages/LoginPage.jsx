import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import { loginSchema } from "../schemas/authSchemas";

export default function LoginPage() {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setError("root", { message: parsed.error.issues[0].message });
      return;
    }

    try {
      const { data } = await authApi.login(values);
      login(data.token);
      navigate("/dashboard");
    } catch (error) {
      setError("root", { message: error?.response?.data?.error || "Login failed" });
    }
  };

  return (
    <div className="mx-auto mt-20 max-w-md rounded bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Login</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <input className="w-full rounded border p-2" placeholder="Email" {...register("email")} />
        <input className="w-full rounded border p-2" type="password" placeholder="Password" {...register("password")} />
        {(errors.root?.message) && <p className="text-sm text-red-600">{errors.root.message}</p>}
        <button disabled={isSubmitting} className="w-full rounded bg-slate-900 p-2 text-white">{isSubmitting ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="mt-3 text-sm text-slate-600">No account? <Link className="underline" to="/register">Register</Link></p>
    </div>
  );
}
