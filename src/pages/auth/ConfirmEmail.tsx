// pages/auth/ConfirmEmail.tsx
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { confirmEmail } from "../../api/auth";

export default function ConfirmEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setStatus("error");
      setMessage("Token de confirmação não encontrado.");
      return;
    }

    confirmEmail(token)
      .then(() => {
        setStatus("success");
        setMessage("E-mail confirmado com sucesso! Você já pode fazer login.");
      })
      .catch(() => {
        setStatus("error");
        setMessage("Não foi possível confirmar seu e-mail. O link pode ter expirado.");
      });
  }, [searchParams]);

  return (
    <div>
      {status === "loading" && <p>Confirmando seu e-mail...</p>}
      {status !== "loading" && <p>{message}</p>}
    </div>
  );
}