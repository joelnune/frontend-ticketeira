// utils/navigation.ts
import type { NavigateFunction } from "react-router-dom";

let navigator: NavigateFunction | null = null;

export function setNavigator(navigate: NavigateFunction) {
  navigator = navigate;
}

export function navigateTo(path: string, options?: { state?: unknown; replace?: boolean }) {
  if (navigator) {
    navigator(path, options);
  } else {
    window.location.href = path;
  }
}