import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronDown, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteCategory as deleteCategoryFn, deleteNominee as deleteNomineeFn } from "@/lib/api-fns";
import { Button } from "@/components/ui/button";
import { POSTER_SHAPE, PosterFace } from "@/components/nominee/NomineePoster";
import { cn } from "@/lib/utils";
import { MIN_NOMINEES } from "@/lib/nominees";
import CategoryDialog from "./CategoryDialog";
import NomineeDialog from "./NomineeDialog";
import AddNomineesDialog from "./AddNomineesDialog";
import ConfirmDelete from "./ConfirmDelete";

// `handle` are the drag props from the list; `order` is the category's position on the ballot.
export default function CategoryRow({ category, order, handle }) {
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
      <div className="flex items-center gap-1 p-3 sm:gap-2 sm:p-4">
        <span
          {...handle}
          aria-label={`Mover ${category.title}`}
          className="shrink-0 cursor-grab rounded-sm p-1 text-muted-foreground transition-colors hover:text-primary active:cursor-grabbing"
        >
          <GripVertical className="h-5 w-5" />
        </span>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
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
          order={order}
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
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {category.nominees.map((nominee) => (
              <li key={nominee.id} className="relative">
                <NomineeDialog
                  nominee={nominee}
                  trigger={
                    <button
                      type="button"
                      aria-label={`Editar a ${nominee.name}`}
                      className={cn(POSTER_SHAPE, "group transition hover:-translate-y-1 hover:border-primary")}
                    >
                      <PosterFace name={nominee.name} photoUrl={nominee.photo_url} />
                      <span className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 text-sm text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        <Pencil className="h-4 w-4" /> Editar
                      </span>
                    </button>
                  }
                />
                <ConfirmDelete
                  title={`¿Eliminar a ${nominee.name}?`}
                  description="También se borran los votos que recibió."
                  onConfirm={() => deleteNominee(nominee)}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Eliminar a ${nominee.name}`}
                    disabled={category.nominees.length <= MIN_NOMINEES}
                    className="absolute right-0 top-0 h-9 w-9 rounded-full bg-card"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </ConfirmDelete>
              </li>
            ))}
          </ul>
          {category.nominees.length === 0 && (
            <p className="text-sm text-muted-foreground">Todavía no hay nominados en esta categoría.</p>
          )}

          <div className="mt-4">
            {category.nominees.length === MIN_NOMINEES && (
              <p className="mb-3 text-sm text-muted-foreground">
                El mínimo son {MIN_NOMINEES}: para cambiar a alguien, agrega primero a otra persona.
              </p>
            )}
            <AddNomineesDialog
              category={category}
              trigger={
                <Button variant="outline" size="sm">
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