import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronDown, Crown, GripVertical, Music, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import { deleteCategory as deleteCategoryFn, deleteCategorySong, deleteNominee as deleteNomineeFn } from "@/lib/api-fns";
import { formatTime } from "@/lib/song";
import { Button } from "@/components/ui/button";
import { POSTER_SHAPE, PosterFace } from "@/components/nominee/NomineePoster";
import { cn } from "@/lib/utils";
import { MIN_NOMINEES } from "@/lib/nominees";
import CategoryDialog from "./CategoryDialog";
import NomineeDialog from "./NomineeDialog";
import AddNomineesDialog from "./AddNomineesDialog";
import SurpriseWinnerDialog from "./SurpriseWinnerDialog";
import SongDialog from "./SongDialog";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";
import ConfirmDelete from "./ConfirmDelete";

// `handle` are the drag props from the list; `order` is the category's position on the ballot.
export default function CategoryRow({ category, order, handle }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const surprise = category.surpriseWinner;

  const deleteCategory = async () => {
    try {
      await deleteCategoryFn({ data: { id: category.id } });
      toast.success("Categoría eliminada");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo eliminar la categoría");
    }
  };

  const deleteSong = async () => {
    try {
      await deleteCategorySong({ data: { categoryId: category.id } });
      toast.success("Canción quitada");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo quitar la canción");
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
              {surprise && (
                <span className="ml-2 inline-flex items-center gap-1 text-primary">
                  <Crown aria-hidden="true" className="h-3.5 w-3.5" /> Ganador sorpresa
                </span>
              )}
              {category.song && (
                <span className="ml-2 inline-flex items-center gap-1 text-primary">
                  <Music aria-hidden="true" className="h-3.5 w-3.5" /> Con canción
                </span>
              )}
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
                      {(nominee.guest || surprise?.id === nominee.id) && (
                        <span className="absolute inset-x-0 top-6 flex flex-col items-center gap-1">
                          {surprise?.id === nominee.id && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                              <Crown aria-hidden="true" className="h-3 w-3" /> Ganador
                            </span>
                          )}
                          {nominee.guest && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/50 bg-black/70 px-2 py-0.5 text-xs text-primary">
                              <UserPlus aria-hidden="true" className="h-3 w-3" /> Invitado
                            </span>
                          )}
                        </span>
                      )}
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

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-sm border border-dashed border-primary/30 px-3 py-2.5">
            <Crown aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
            {surprise ? (
              <span className="flex min-w-0 flex-1 items-center gap-2 text-sm text-foreground">
                <NomineeAvatar name={surprise.name} photoUrl={surprise.photo_url} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate">Gana {surprise.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {surprise.on_ballot ? "De la boleta" : "Fuera de la boleta"}
                    {surprise.guest && " · invitado"} · sin importar los votos
                  </span>
                </span>
              </span>
            ) : (
              <span className="min-w-0 flex-1 text-sm text-muted-foreground">Sin ganador sorpresa: deciden los votos.</span>
            )}
            <SurpriseWinnerDialog
              category={category}
              trigger={
                <Button variant="ghost" size="sm">
                  {surprise ? "Cambiar" : "Definir ganador sorpresa"}
                </Button>
              }
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-sm border border-dashed border-primary/30 px-3 py-2.5">
            <Music aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
            {category.song ? (
              <span className="min-w-0 flex-1 text-sm text-foreground">
                <span className="block truncate">{category.song.title}</span>
                <span className="block text-xs text-muted-foreground">Clip de {formatTime(category.song.duration)} · suena al votar y al abrir el sobre</span>
              </span>
            ) : (
              <span className="min-w-0 flex-1 text-sm text-muted-foreground">Sin canción: la categoría suena solo con los efectos.</span>
            )}
            <SongDialog
              category={category}
              trigger={
                <Button variant="ghost" size="sm">
                  {category.song ? "Cambiar" : "Agregar canción"}
                </Button>
              }
            />
            {category.song && (
              <ConfirmDelete title="¿Quitar la canción?" description="La categoría se queda sin música." onConfirm={deleteSong}>
                <Button variant="ghost" size="icon" aria-label="Quitar la canción">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </ConfirmDelete>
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