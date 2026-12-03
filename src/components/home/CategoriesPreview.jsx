import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import Ornament from "@/components/site/Ornament";
import CategoryCard from "@/components/home/CategoryCard";

export default function CategoriesPreview({ categories = [] }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="text-center">
        <h2 className="font-display text-4xl text-foreground md:text-6xl">Las categorías</h2>
        <Ornament className="mt-6" />
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-5">
        {categories.map((category) => (
          <CategoryCard
            key={category.id || category.title}
            category={category}
            className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]"
          />
        ))}
      </div>

      <div className="mt-12 text-center">
        <Button asChild variant="outline">
          <Link to="/categories">Ver todas las categorías</Link>
        </Button>
      </div>
    </section>
  );
}
