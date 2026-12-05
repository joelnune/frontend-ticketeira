// pages/auth/Register.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { registerUser } from "../../api/auth";
import type { RegisterRequest } from "../../types/auth";
import "./Register.css";
import { Link } from "react-router-dom";

const schema = z
  .object({
    full_name: z.string().min(1, "Nome obrigatório"),
    email: z.string().email("E-mail inválido"),
    password: z.string().min(6, "Mínimo de 6 caracteres"),
    gender: z.enum(["masc", "fem", "outro"], {
      errorMap: () => ({ message: "Selecione uma opção" }),
    }),
    phone_number: z.coerce.number().int(),
    birth_date: z.string().min(1, "Data obrigatória"),
    user_type: z.enum(["customer", "productor"]),
    num_cpf_cnpj: z.string().min(1, "CPF/CNPJ obrigatório"),
  })
  .superRefine((data, ctx) => {
    const digits = data.num_cpf_cnpj.replace(/\D/g, "");

    if (data.user_type === "customer" && digits.length !== 11) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "CPF deve ter 11 dígitos",
        path: ["num_cpf_cnpj"],
      });
    }

    if (data.user_type === "productor" && digits.length !== 14) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "CNPJ deve ter 14 dígitos",
        path: ["num_cpf_cnpj"],
      });
    }
  });

type FormData = z.infer<typeof schema>;

export default function Register() {
const [successMessage, setSuccessMessage] = useState<string | null>(null);
const [errorMessage, setErrorMessage] = useState<string | null>(null);

const {
  register,
  handleSubmit,
  reset,
  setError,
  formState: { errors, isSubmitting },
} = useForm<FormData>({
  resolver: zodResolver(schema),
  defaultValues: { user_type: "customer" },
});

  async function onSubmit(data: FormData) {
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await registerUser(data as RegisterRequest);
      setSuccessMessage(
        `Cadastro realizado com sucesso! Enviamos um e-mail de confirmação para ${response.email}, verifique sua caixa de entrada para ativar sua conta.`
      );
    } catch (error) {
      handleSubmitError(error);
    }
  }

  function handleSubmitError(error: any) {
  const detail: string = error?.response?.data?.detail ?? "";

  if (detail.includes("e-mail")) {
    setErrorMessage("Este e-mail já está em uso");
  } else if (detail.includes("telefone")) {
    setErrorMessage("Este telefone já está em uso");
  } else if (detail.includes("CPF/CNPJ")) {
    setErrorMessage("Este CPF/CNPJ já está em uso");
  } else {
    setErrorMessage("Ocorreu um erro ao cadastrar. Tente novamente.");
  }
}

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit(onSubmit)}>
        <h1>Criar conta</h1>

        <div className="form-field">
          <label>Nome completo</label>
          <input {...register("full_name")} />
          {errors.full_name && <span className="error">{errors.full_name.message}</span>}
        </div>

        <div className="form-field">
          <label>E-mail</label>
          <input type="email" {...register("email")} />
          {errors.email && <span className="error">{errors.email.message}</span>}
        </div>

        <div className="form-field">
          <label>Senha</label>
          <input type="password" {...register("password")} />
          {errors.password && <span className="error">{errors.password.message}</span>}
        </div>

        <div className="form-field">
          <label>Gênero</label>
          <select {...register("gender")} defaultValue="">
            <option value="" disabled>
              Selecione
            </option>
            <option value="masc">Masculino</option>
            <option value="fem">Feminino</option>
            <option value="outro">Outro</option>
          </select>
          {errors.gender && <span className="error">{errors.gender.message}</span>}
        </div>

        <div className="form-field">
          <label>Telefone</label>
          <input type="tel" {...register("phone_number")} />
          {errors.phone_number && <span className="error">{errors.phone_number.message}</span>}
        </div>

        <div className="form-field">
          <label>Data de nascimento</label>
          <input type="date" {...register("birth_date")} />
          {errors.birth_date && <span className="error">{errors.birth_date.message}</span>}
        </div>

        <div className="form-field">
          <label>CPF/CNPJ</label>
          <input {...register("num_cpf_cnpj")} />
          {errors.num_cpf_cnpj && <span className="error">{errors.num_cpf_cnpj.message}</span>}
        </div>

        <div className="form-field">
          <label>Tipo de usuário</label>
          <select {...register("user_type")}>
            <option value="customer">Cliente</option>
            <option value="productor">Produtor</option>
          </select>
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : "Cadastrar"}
        </button>

        <div className="login-container">
          <span>Já possuí uma conta?</span>
            <Link to="/login" className="login-link">
              Logar
            </Link>
        </div>

        {successMessage && <p className="success">{successMessage}</p>}
        {errorMessage && <p className="error">{errorMessage}</p>}
      </form>
    </div>
  );
}