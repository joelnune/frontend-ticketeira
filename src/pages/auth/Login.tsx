// pages/auth/Login.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { isAxiosError } from "axios";
import "./Login.css";

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha obrigatória"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(data: LoginFormData) {
    setServerError(null);
    setLoading(true);

    try {
      await login(data.email, data.password);
      navigate("/");
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        setServerError(error.response.data.detail);
      } else {
        setServerError("Erro ao tentar fazer login. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__header">
          <h1 className="login-card__title">Bem-vindo de volta</h1>
          <p className="login-card__subtitle">
            Entre com sua conta para continuar
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="login-form__field">
            <label className="login-form__label">E-mail</label>
            <input
              className="login-form__input"
              type="email"
              placeholder="seu@email.com"
              {...register("email")}
            />
            {errors.email && (
              <span className="login-form__error">
                {errors.email.message}
              </span>
            )}
          </div>

          <div className="login-form__field">
            <label className="login-form__label">Senha</label>
            <input
              className="login-form__input"
              type="password"
              placeholder="••••••••"
              {...register("password")}
            />
            {errors.password && (
              <span className="login-form__error">
                {errors.password.message}
              </span>
            )}
          </div>

          {serverError && (
            <p className="login-form__server-error">{serverError}</p>
          )}

          <button
            className="login-form__submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="login-card__footer">
          <span>Ainda não tem uma conta?</span>
          <Link to="/register" className="login-card__register-link">
            Criar conta
          </Link>
        </div>
      </div>
    </div>
  );
}