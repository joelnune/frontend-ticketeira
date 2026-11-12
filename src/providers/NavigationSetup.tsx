// providers/NavigationSetup.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { setNavigator } from "../utils/navigation";

export default function NavigationSetup() {
  const navigate = useNavigate();

  useEffect(() => {
    setNavigator(navigate);
  }, [navigate]);

  return null;
}