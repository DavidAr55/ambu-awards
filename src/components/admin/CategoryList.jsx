import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { saveCategory } from "@/lib/api-fns";
import CategoryRow from "./CategoryRow";

// The categories in ballot order; dragging one saves the new positions.
export default function CategoryList({ categories }) {
  const router = useRouter();
  // The order just dropped, shown while it is being saved.
  const [moved, setMoved] = useState(null);
  const list = moved ?? categories;

  const reorder = async ({ source, destination }) => {
    // A drop while the previous order is still saving is ignored.
    if (moved || !destination || destination.index === source.index) return;
    const next = [...list];
    next.splice(destination.index, 0, ...next.splice(source.index, 1));
    setMoved(next);
    try {
      await Promise.all(
        next
          .map((category, order) => ({ category, order }))
          .filter(({ category, order }) => category.order !== order)
          .map(({ category: { id, title, emoji, description }, order }) =>
            saveCategory({ data: { id, title, emoji, description, order } }),
          ),
      );
      toast.success("Orden actualizado");
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar el orden");
    } finally {
      await router.invalidate();
      setMoved(null);
    }
  };

  if (list.length === 0) {
    return (
      <p className="mt-5 rounded-sm border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
        Aún no hay categorías. Crea la primera para arrancar la gala.
      </p>
    );
  }

  return (
    <DragDropContext onDragEnd={reorder}>
      <Droppable droppableId="categories">
        {(droppable) => (
          <div ref={droppable.innerRef} {...droppable.droppableProps} className="mt-5">
            {list.map((category, index) => (
              <Draggable key={category.id} draggableId={category.id} index={index}>
                {(draggable) => (
                  <div ref={draggable.innerRef} {...draggable.draggableProps} className="pb-3">
                    <CategoryRow category={category} order={category.order ?? index} handle={draggable.dragHandleProps} />
                  </div>
                )}
              </Draggable>
            ))}
            {droppable.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
