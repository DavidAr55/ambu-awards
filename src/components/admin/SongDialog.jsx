import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, Music, Pause, Play, Upload } from "lucide-react";
import { renameCategorySong, setCategorySong } from "@/lib/api-fns";
import { MAX_CLIP, MIN_CLIP, audioContext, decodeAudioFile, encodeClip, formatTime, peaks, songUrl } from "@/lib/song";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import FormDialog, { Field } from "./FormDialog";

const COLUMNS = 320;
const DEFAULT_CLIP = 30;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// A title from the file name, without the extension or a YouTube id like "[90jjYfdEsQY]".
const titleFrom = (fileName) =>
  fileName
    .replace(/\.[^.]+$/, "")
    .replace(/\s*\[[\w-]{11}\]\s*$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

// Uploads an audio file and picks the stretch of it that plays in the category: drag the gold window over
// the waveform, stretch it by its edges and listen before saving. Only that clip is uploaded.
// A saved song can also just be renamed, without uploading anything.
export default function SongDialog({ category, trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [buffer, setBuffer] = useState(null);
  const [title, setTitle] = useState("");
  const [clip, setClip] = useState({ start: 0, end: DEFAULT_CLIP });
  const [fade, setFade] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const savedTitle = category.song?.title ?? "";
  const renaming = !buffer && Boolean(category.song);

  const reset = () => {
    setBuffer(null);
    setTitle(savedTitle);
    setFade(true);
  };

  const load = async (file) => {
    if (!file) return;
    setLoading(true);
    try {
      const decoded = await decodeAudioFile(file);
      setBuffer(decoded);
      setTitle(titleFrom(file.name));
      setClip({ start: 0, end: Math.min(DEFAULT_CLIP, decoded.duration) });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (renaming) {
        await renameCategorySong({ data: { categoryId: category.id, title: title.trim() } });
        toast.success("Nombre de la canción guardado");
      } else {
        const audio = await encodeClip(buffer, clip.start, clip.end, { fade });
        await setCategorySong({ data: { categoryId: category.id, title: title.trim(), duration: clip.end - clip.start, audio } });
        toast.success("Canción guardada");
      }
      setOpen(false);
      reset();
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar la canción");
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        reset();
        setOpen(next);
      }}
      trigger={trigger}
      title="Canción de la categoría"
      description={`Suena al votar en «${category.title}» y al abrir su sobre en la ceremonia.`}
      onSubmit={submit}
      submitLabel={renaming ? "Guardar nombre" : saving ? "Preparando el clip…" : "Guardar clip"}
      saving={saving}
      disabled={!title.trim() || (renaming ? title.trim() === savedTitle : !buffer)}
      className="sm:max-w-2xl"
    >
      <div className="space-y-5">
        {category.song && !buffer && (
          <div className="rounded-sm border border-primary/30 bg-background/40 p-3">
            <p className="mb-2 flex items-center gap-2 text-sm text-foreground">
              <Music aria-hidden="true" className="h-4 w-4 text-primary" /> Ahora suena: {savedTitle} · {formatTime(category.song.duration)}
            </p>
            <audio controls preload="none" src={songUrl(category)} className="w-full" />
          </div>
        )}

        {renaming && <TitleField title={title} onChange={setTitle} />}

        <label
          htmlFor="song-file"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-primary/40 px-4 py-6 text-center text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-within:ring-2 focus-within:ring-ring"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            load(event.dataTransfer.files?.[0]);
          }}
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload aria-hidden="true" className="h-5 w-5" />}
          {buffer ? "Elegir otro audio" : category.song ? "Sube otro audio para cambiarla" : "Toca o arrastra un MP3 u otro audio"}
          <input
            id="song-file"
            type="file"
            accept="audio/*"
            className="sr-only"
            onChange={(event) => {
              load(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>

        {buffer && (
          <>
            <ClipPicker buffer={buffer} clip={clip} onChange={setClip} />

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={fade} onChange={(event) => setFade(event.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
              Entrada y salida suaves (fundido de 1 s y 2 s)
            </label>

            <TitleField title={title} onChange={setTitle} />
          </>
        )}
      </div>
    </FormDialog>
  );
}

function TitleField({ title, onChange }) {
  return (
    <Field id="song-title" label="Nombre de la canción" value={title} max={120}>
      <Input id="song-title" value={title} maxLength={120} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}

// The waveform with a draggable window over the clip, and a button to hear just that clip.
function ClipPicker({ buffer, clip, onChange }) {
  const duration = buffer.duration;
  const canvas = useRef(null);
  const track = useRef(null);
  const drag = useRef(null);
  const player = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(null);
  const length = clip.end - clip.start;
  const values = useMemo(() => peaks(buffer, COLUMNS), [buffer]);

  // Draws the waveform, gold inside the clip and dim outside it.
  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext("2d");
    element.width = COLUMNS * 2;
    element.height = 160;
    context.clearRect(0, 0, element.width, element.height);
    values.forEach((value, column) => {
      const height = Math.max(2, value * element.height * 0.95);
      const inside = column / COLUMNS >= clip.start / duration && column / COLUMNS <= clip.end / duration;
      context.fillStyle = inside ? "#e2c987" : "rgba(226, 201, 135, 0.28)";
      context.fillRect(column * 2, (element.height - height) / 2, 1.4, height);
    });
  }, [values, clip, duration]);

  const stop = () => {
    player.current?.source.stop();
    player.current = null;
    setPlaying(false);
    setPlayhead(null);
  };

  useEffect(() => stop, []);

  const play = () => {
    if (playing) return stop();
    const context = audioContext();
    context.resume();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.start(0, clip.start, length);
    const startedAt = context.currentTime;
    const frame = () => {
      if (player.current?.source !== source) return;
      setPlayhead(clip.start + context.currentTime - startedAt);
      requestAnimationFrame(frame);
    };
    player.current = { source };
    source.onended = () => player.current?.source === source && stop();
    setPlaying(true);
    requestAnimationFrame(frame);
  };

  // Seconds under the pointer.
  const at = (event) => {
    const box = track.current.getBoundingClientRect();
    return clamp((event.clientX - box.left) / box.width, 0, 1) * duration;
  };

  const startDrag = (mode) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (playing) stop();
    track.current.setPointerCapture(event.pointerId);
    drag.current = { mode, from: at(event), clip };
  };

  const move = (event) => {
    if (!drag.current) return;
    const { mode, from, clip: original } = drag.current;
    const delta = at(event) - from;
    if (mode === "move") {
      const size = original.end - original.start;
      const start = clamp(original.start + delta, 0, duration - size);
      onChange({ start, end: start + size });
    } else if (mode === "start") {
      const start = clamp(original.start + delta, Math.max(0, original.end - MAX_CLIP), original.end - MIN_CLIP);
      onChange({ ...original, start });
    } else {
      const end = clamp(original.end + delta, original.start + MIN_CLIP, Math.min(duration, original.start + MAX_CLIP));
      onChange({ ...original, end });
    }
  };

  // A click outside the window moves it there, centred on the click.
  const jump = (event) => {
    if (playing) stop();
    const start = clamp(at(event) - length / 2, 0, duration - length);
    onChange({ start, end: start + length });
  };

  const nudge = (edge, seconds) => {
    if (edge === "start") onChange({ ...clip, start: clamp(clip.start + seconds, Math.max(0, clip.end - MAX_CLIP), clip.end - MIN_CLIP) });
    else onChange({ ...clip, end: clamp(clip.end + seconds, clip.start + MIN_CLIP, Math.min(duration, clip.start + MAX_CLIP)) });
  };

  const left = (clip.start / duration) * 100;
  const width = (length / duration) * 100;

  return (
    <div className="space-y-3">
      <div
        ref={track}
        onPointerDown={jump}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        className="relative h-24 cursor-pointer touch-none select-none overflow-hidden rounded-sm border border-primary/30 bg-black/40"
      >
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <div
          onPointerDown={startDrag("move")}
          className="absolute inset-y-0 cursor-grab border-y-2 border-primary bg-primary/10 active:cursor-grabbing"
          style={{ left: `${left}%`, width: `${width}%` }}
        >
          {["start", "end"].map((edge) => (
            <span
              key={edge}
              role="slider"
              tabIndex={0}
              aria-label={edge === "start" ? "Inicio del clip" : "Fin del clip"}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(edge === "start" ? clip.start : clip.end)}
              aria-valuetext={formatTime(edge === "start" ? clip.start : clip.end)}
              onPointerDown={startDrag(edge)}
              onKeyDown={(event) => {
                const step = event.shiftKey ? 5 : 0.5;
                if (event.key === "ArrowLeft") nudge(edge, -step);
                if (event.key === "ArrowRight") nudge(edge, step);
              }}
              className={cn(
                "absolute inset-y-0 flex w-3 cursor-ew-resize items-center justify-center bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                edge === "start" ? "-left-1.5" : "-right-1.5",
              )}
            >
              <span className="h-6 w-px bg-primary-foreground/60" />
            </span>
          ))}
        </div>
        {playhead !== null && (
          <span className="pointer-events-none absolute inset-y-0 w-px bg-foreground" style={{ left: `${(playhead / duration) * 100}%` }} />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <button
          type="button"
          onClick={play}
          className="inline-flex h-10 items-center gap-2 rounded-sm border border-primary px-4 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          {playing ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
          {playing ? "Detener" : "Escuchar el clip"}
        </button>
        <span className="tabular-nums text-muted-foreground">
          {formatTime(clip.start)} – {formatTime(clip.end)} · <span className="text-foreground">{formatTime(length)}</span> de {formatTime(duration)}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Arrastra la ventana dorada para elegir el tramo y estírala desde sus bordes (de {MIN_CLIP} a {MAX_CLIP} s). Con el teclado, las flechas
        mueven cada borde medio segundo, o 5 s con Shift.
      </p>
    </div>
  );
}
