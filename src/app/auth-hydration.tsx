"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth";

export function AuthHydration() {
  useEffect(() => {
    useAuthStore.getState().hydrate();
  }, []);

  return null;
}
