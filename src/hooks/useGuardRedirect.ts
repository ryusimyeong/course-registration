import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useToastStore } from "@/store/toast";

export function useGuardRedirect(
  condition: boolean,
  message: string,
  redirectTo: string,
) {
  const router = useRouter();
  const skip = useRef(false);

  useEffect(() => {
    if (condition && !skip.current) {
      useToastStore.getState().show(message, "error");
      router.replace(redirectTo);
    }
  }, [condition, message, redirectTo, router]);

  return skip;
}
