import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteCategory as deleteCategoryFn, deleteNominee as deleteNomineeFn } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";
import { cn } from "@/lib/utils";
import { MAX_NOMINEES, MIN_NOMINEES } from "@/lib/nominees";
import CategoryDialog from "./CategoryDialog";
import NomineeDialog from "./NomineeDialog";
import AddNomineesDialog from "./AddNomineesDialog";
import ConfirmDelete from "./ConfirmDelete";

export default function CategoryRow({ category }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const deleteCategory = async () => {
    try {
      await deleteCategoryFn({ data: { id: category.id } });
      toast.success("Categoría eliminada");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo eliminar la categoría");
    }
  };

  const deleteNominee = async (nominee) => {
    try {
      await deleteNomineeFn({ data: { id: nominee.id } });
      toast.success("Nominado eliminado");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo eliminar el nominado");
    }
  };

  return (
    <div className="overflow-hidden rounded-sm border border-primary/25 card-gold">
      <div className="flex items-center gap-2 p-4">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 text-lg [filter:grayscale(1)_sepia(0.7)_saturate(2)]"
          >
            {category.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-lg text-foreground">{category.title}</span>
            <span className="block text-sm text-muted-foreground">
              {category.nominees.length} nominado{category.nominees.length === 1 ? "" : "s"}
              {category.nominees.length < MIN_NOMINEES && ` — faltan para el mínimo de ${MIN_NOMINEES}`}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
          />
        </button>

        <CategoryDialog
          category={category}
          trigger={
            <Button variant="ghost" size="icon" aria-label="Editar categoría">
              <Pencil className="h-4 w-4" />
            </Button>
          }
        />
        <ConfirmDelete
          title="¿Eliminar la categoría?"
          description="Se borran también sus nominados y los votos de esa categoría."
          onConfirm={deleteCategory}
        >
          <Button variant="ghost" size="icon" aria-label="Eliminar categoría">
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </ConfirmDelete>
      </div>

      {open && (
        <div className="border-t border-border/50 p-4">
          <div className="space-y-2">
            {category.nominees.map((nominee) => (
              <div key={nominee.id} className="flex items-center gap-3 rounded-sm border border-border/50 bg-background/40 px-3 py-2">
                <NomineeAvatar name={nominee.name} photoUrl={nominee.photo_url} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] text-foreground">{nominee.name}</p>
                  {nominee.reason && (
                    <p className="truncate text-sm text-muted-foreground">{nominee.reason}</p>
                  )}
                </div>
                <NomineeDialog
                  nominee={nominee}
                  trigger={
                    <Button variant="ghost" size="icon" aria-label="Editar nominado">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  }
                />
                <ConfirmDelete
                  title={`¿Eliminar a ${nominee.name}?`}
                  description="También se borran los votos que recibió."
                  onConfirm={() => deleteNominee(nominee)}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Eliminar nominado"
                    disabled={category.nominees.length <= MIN_NOMINEES}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </ConfirmDelete>
              </div>
            ))}
            {category.nominees.length === 0 && (
              <p className="text-sm text-muted-foreground">Todavía no hay nominados en esta categoría.</p>
            )}
          </div>

          <div className="mt-4">
            {category.nominees.length === MIN_NOMINEES && (
              <p className="mb-3 text-sm text-muted-foreground">
                El mínimo son {MIN_NOMINEES}: para cambiar a alguien, agrega primero a otra persona.
              </p>
            )}
            <AddNomineesDialog
              category={category}
              trigger={
                <Button variant="outline" size="sm" disabled={category.nominees.length >= MAX_NOMINEES}>
                  <Plus className="mr-2 h-3.5 w-3.5" />
                  Agregar nominados
                </Button>
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}