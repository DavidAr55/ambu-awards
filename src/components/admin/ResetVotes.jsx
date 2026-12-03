import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { resetVotes } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import ConfirmDelete from "@/components/admin/ConfirmDelete";

export default function ResetVotes() {
  const router = useRouter();

  const reset = async () => {
    try {
      await resetVotes();
      toast.success("Todos los votos fueron reiniciados");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudieron reiniciar los votos");
    }
  };

  return (
    <div className="rounded-sm border border-destructive/30 bg-destructive/5 p-6">
      <h2 className="font-display text-xl text-foreground">Zona peligrosa</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Reinicia la votación y empieza de cero. Los nominados se quedan.
      </p>
      <ConfirmDelete
        title="¿Reiniciar todos los votos?"
        description="Se borran los votos de todas las categorías. No se puede deshacer."
        onConfirm={reset}
      >
        <Button variant="outline" className="mt-4 border-destructive/40 text-destructive hover:bg-destructive/10">
          <RotateCcw className="mr-2 h-4 w-4" />
          Reiniciar votos
        </Button>
      </ConfirmDelete>
    </div>
  );
}