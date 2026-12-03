import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { imageFileToDataUrl } from "@/lib/image-upload";
import { cn } from "@/lib/utils";

// Picks an image and hands it back as a small data URL.
export default function PhotoButton({ id, hasPhoto, label, onChange, onBusyChange, className }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    onBusyChange?.(true);
    try {
      onChange(await imageFileToDataUrl(file));
    } catch {
      toast.error("No se pudo subir la foto");
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  };

  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-border/70 px-3 py-2.5 text-sm text-muted-foreground transition-colors focus-within:border-primary hover:border-primary/50 hover:text-foreground",
        className,
      )}
    >
      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      {label ?? (hasPhoto ? "Foto lista — cambiar" : "Subir una foto")}
      <input id={id} type="file" accept="image/*" className="sr-only" onChange={handleFile} />
    </label>
  );
}
