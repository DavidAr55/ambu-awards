import { useRef, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { PHOTO_RATIO, cropToDataUrl } from "@/lib/image-upload";

const FRAME_W = 256;
const FRAME_H = FRAME_W / PHOTO_RATIO;
const MAX_ZOOM = 4;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Drag and zoom a photo inside a poster-shaped frame; hands back the visible part as a data URL.
export default function PhotoCropper({ image, onCancel, onConfirm }) {
  const cover = Math.max(FRAME_W / image.width, FRAME_H / image.height);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState(() => ({
    x: (FRAME_W - image.width * cover) / 2,
    y: (FRAME_H - image.height * cover) / 2,
  }));
  const drag = useRef(null);

  const place = (x, y, nextZoom) => {
    const scale = cover * nextZoom;
    setPos({
      x: clamp(x, FRAME_W - image.width * scale, 0),
      y: clamp(y, FRAME_H - image.height * scale, 0),
    });
  };

  const changeZoom = (nextZoom) => {
    const next = clamp(nextZoom, 1, MAX_ZOOM);
    const scale = cover * zoom;
    const nextScale = cover * next;
    // Keep whatever is at the centre of the frame at the centre.
    const centerX = (FRAME_W / 2 - pos.x) / scale;
    const centerY = (FRAME_H / 2 - pos.y) / scale;
    setZoom(next);
    place(FRAME_W / 2 - centerX * nextScale, FRAME_H / 2 - centerY * nextScale, next);
  };

  const scale = cover * zoom;

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="w-[calc(100%-1rem)] max-w-sm gap-4 rounded-lg border-primary/40 bg-card [color-scheme:dark]">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl">Ajustar foto</DialogTitle>
          <DialogDescription>Arrastra para mover y usa el zoom para elegir qué parte se verá.</DialogDescription>
        </DialogHeader>

        <div
          className="relative mx-auto cursor-grab touch-none select-none overflow-hidden rounded-b-sm rounded-t-[999px] border border-primary/50 bg-background active:cursor-grabbing"
          style={{ width: FRAME_W, height: FRAME_H }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { px: event.clientX, py: event.clientY, x: pos.x, y: pos.y };
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            place(drag.current.x + event.clientX - drag.current.px, drag.current.y + event.clientY - drag.current.py, zoom);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onWheel={(event) => changeZoom(zoom - event.deltaY * 0.002)}
        >
          <img
            src={image.src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left"
            style={{ width: image.width, height: image.height, transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})` }}
          />
        </div>

        <div className="flex items-center gap-3 px-2 text-muted-foreground">
          <ZoomOut aria-hidden="true" className="h-4 w-4 shrink-0" />
          <Slider
            aria-label="Zoom"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={[zoom]}
            onValueChange={([value]) => changeZoom(value)}
          />
          <ZoomIn aria-hidden="true" className="h-4 w-4 shrink-0" />
        </div>

        <div className="flex gap-2">
          <Button type="button" variant="outline" className="h-11" onClick={onCancel}>Cancelar</Button>
          <Button
            type="button"
            className="h-11 flex-1"
            onClick={() => onConfirm(cropToDataUrl(image, { scale, x: pos.x, y: pos.y, frameWidth: FRAME_W }))}
          >
            Usar foto
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
