import { useState } from "react";
import { toast } from "sonner";
import { castVote } from "@/lib/api-fns";
import { useAuth } from "@/lib/AuthContext";

export default function useCastVote(onVoted) {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [pendingCategory, setPendingCategory] = useState(null);

  const cast = async (categoryId, nomineeId) => {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setPendingCategory(categoryId);
    try {
      await castVote({ data: { categoryId, nomineeId } });
      onVoted(categoryId, nomineeId);
      toast.success("Voto registrado", {
        description: "Puedes cambiarlo hasta la noche de la gala.",
      });
    } catch (error) {
      toast.error(error?.message || "No se pudo registrar tu voto");
    } finally {
      setPendingCategory(null);
    }
  };

  return { cast, pendingCategory };
}