import { useState } from "react";
import { toast } from "sonner";
import { Camera, Loader2 } from "lucide-react";
import { loadImageFile } from "@/lib/image-upload";
import PhotoCropper from "./PhotoCropper";
import { cn } from "@/lib/utils";

// Click or drop an image on it, adjust it in the cropper and hand it back as a small data URL. Children are the current preview.
export default function PhotoDrop({ id, label, onChange, onBusyChange, className, children }) {
  const [uploading, setUploading] = useState(false);
  const [over, setOver] = useState(false);
  const [image, setImage] = useState(null);

  const load = async (file) => {
    if (!file) return;
    setUploading(true);
    onBusyChange?.(true);
    try {
      setImage(await loadImageFile(file));
    } catch {
      toast.error("No se pudo leer esa imagen. Prueba con un JPG o PNG.");
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  };

  return (
    <>
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          load(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "group relative block cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-ring",
          className,
          over && "ring-2 ring-primary",
        )}
      >
        {children}
        <span
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/65 text-center text-xs text-foreground opacity-0 transition-opacity group-hover:opacity-100",
            (uploading || over) && "opacity-100",
          )}
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          <span className="sr-only">{label}</span>
        </span>
        <input
          id={id}
          type="file"
          accept="image/*"
          aria-label={label}
          className="sr-only"
          onChange={(event) => {
            load(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      {image && (
        <PhotoCropper
          image={image}
          onCancel={() => setImage(null)}
          onConfirm={(photoUrl) => {
            onChange(photoUrl);
            setImage(null);
          }}
        />
      )}
    </>
  );
}
