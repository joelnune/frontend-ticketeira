// pages/auth/ActivateAccount.tsx
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { activateAccount } from "../../api/auth";

export default function ActivateAccount() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const token = searchParams.get("token");

  async function handleActivate() {
    if (!token) {
      setStatus("error");
      setMessage("Token de ativação não encontrado.");
      return;
    }

    setStatus("loading");
    try {
      const response = await activateAccount(token);
      setStatus("success");
      setMessage(response.message);
    } catch {
      setStatus("error");
      setMessage("Não foi possível ativar sua conta. O link pode ter expirado.");
    }
  }

  return (
    <div>
      <h2>Confirme sua ativação</h2>
      <p>Clique no botão abaixo para ativar sua conta.</p>
      <button onClick={handleActivate} disabled={status === "loading"}>
        {status === "loading" ? "Processando..." : "Ativar minha conta"}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}