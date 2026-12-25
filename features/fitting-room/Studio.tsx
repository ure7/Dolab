"use client";

import { useEffect, useRef, useState } from "react";
import { clothingColours, type ColourId } from "@/config/dolab.config";
import { DisplayDialog } from "./DisplayDialog";
import { getColourHex, isColourId } from "@/lib/helpers/config-guards";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { FlatGarment } from "@/features/fitting-room/FlatGarment";
import { resizeImage } from "@/features/wardrobe/photo/resizeImage";

const slots = ["inner_top", "bottoms", "shoes"] as const;
type Slot = typeof slots[number];
type Piece = { colour: ColourId; image?: string };
type Look = Record<Slot, Piece>;
const key = "dolab.studio.v1";
const palettes: ColourId[][] = [
  ["white", "denim", "white"], ["burgundy", "beige", "brown"],
  ["light_blue", "navy", "white"], ["olive", "black", "beige"],
  ["black", "grey", "black"], ["navy", "denim", "brown"],
];

function preset(index: number): Look {
  const [top, pants, shoes] = palettes[index];
  return { inner_top: { colour: top }, bottoms: { colour: pants }, shoes: { colour: shoes } };
}

function validLook(value: unknown): value is Look {
  return slots.every(slot => {
    const piece = (value as Look | null)?.[slot];
    return isColourId(piece?.colour) && (piece.image === undefined ||
      (typeof piece.image === "string" && /^data:image\/(webp|png);base64,/.test(piece.image)));
  });
}

function PieceView({ slot, piece }: { slot: Slot; piece: Piece }) {
  return piece.image
    ? <img alt="" src={piece.image} className="size-full rounded-xl object-contain" />
    : <FlatGarment category={slot} colour={piece.colour} className="size-full drop-shadow-md" />;
}

export function Studio() {
  const { t } = useI18n();
  const copy = t.studio;
  const [preview, setPreview] = useState(false);
  const illustrated = (item: Look) => slots.every(slot => !item[slot].image);
  const [look, setLook] = useState(() => preset(0));
  const [selected, select] = useState<Slot>("inner_top");
  const [index, setIndex] = useState<number | null>(null);
  const [saved, setSaved] = useState<Look[]>([]);
  const [error, setError] = useState<"storage" | "photoError" | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const revision = useRef<string | null>(null);

  useEffect(() => {
    function restore() {
      try {
        const raw = localStorage.getItem(key);
        const list: unknown = JSON.parse(raw ?? "[]");
        if (!Array.isArray(list) || !list.every(validLook)) throw new Error();
        revision.current = raw;
        setSaved(list);
        setReady(true);
      } catch { setError("storage"); }
    }
    restore();
    window.addEventListener("storage", restore);
    return () => window.removeEventListener("storage", restore);
  }, []);

  function persist(next: Look[]) {
    try {
      if (localStorage.getItem(key) !== revision.current) throw new Error();
      const raw = JSON.stringify(next);
      localStorage.setItem(key, raw);
      revision.current = raw;
      setSaved(next);
      setError(null);
    } catch { setError("storage"); }
  }

  const comparison = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (index !== null) comparison.current?.scrollIntoView({ block: "nearest" });
  }, [index]);

  function replace(piece: Piece) {
    setLook(current => ({ ...current, [selected]: piece }));
    setError(null);
  }

  async function importPhoto(file: File) {
    if (busy || preview) return;
    setBusy(true);
    try {
      if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) throw new Error();
      const blob = await resizeImage(file, 600);
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      replace({ colour: look[selected].colour, image });
    } catch { setError("photoError"); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    function paste(event: ClipboardEvent) {
      const file = event.clipboardData?.files[0];
      if (file?.type.startsWith("image/")) {
        event.preventDefault();
        void importPhoto(file);
      }
    }
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  });

  const piece = look[selected];
  const alreadySaved = saved.some(item => JSON.stringify(item) === JSON.stringify(look));
  const closet = [...new Map(saved.map(item => {
    const part = item[selected];
    return [part.image ?? part.colour, part];
  })).values()];

  // Each column keeps the shopping candidate and swaps the other two pieces.
  const options = index === null ? [] : [0, 1, 2].map(offset => ({
    ...preset((index + offset) % palettes.length), [selected]: piece,
  }));

  return (
    <fieldset disabled={busy} className="min-w-0">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">{copy.title}</h1>
      <p className="my-3 text-sm text-muted sm:text-base">{copy.intro}</p>
      <div className="grid items-center gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
        <div className="grid h-[clamp(240px,38svh,520px)] grid-cols-2 grid-rows-[60%_40%] rounded-[2rem] bg-gradient-to-br from-[#faf7ee] to-[#d4c8ba] p-3 lg:h-[54vh]">
          {slots.map(slot => (
            <button key={slot} aria-label={copy[slot]} aria-pressed={slot === selected}
              onClick={() => { select(slot); setIndex(null); }}
              className={`relative min-h-0 rounded-3xl p-2 pb-8 transition hover:bg-white/30 aria-pressed:bg-white/50 aria-pressed:ring-2 aria-pressed:ring-[#9b6021] ${slot === "bottoms" ? "col-start-2 row-span-2 row-start-1" : ""}`}>
              <PieceView slot={slot} piece={look[slot]} />
              <span className="absolute inset-x-0 bottom-2 text-xs font-semibold text-stone-800">{copy[slot]}</span>
            </button>
          ))}
        </div>
        <div className="grid min-w-0 gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{copy[selected]} · {piece.image ? copy.photo : t.colours[piece.colour]}</h2>
            {illustrated(look) ?
              <button className="rounded-xl bg-raised px-3 py-2 text-sm text-accent" onClick={() => setPreview(true)}>{copy.preview}</button>
              : <span className="text-xs text-muted">{copy.flatOnly}</span>}
          </div>
          {preview && <DisplayDialog top={getColourHex(look.inner_top.colour)}
            pants={getColourHex(look.bottoms.colour)} shoes={getColourHex(look.shoes.colour)}
            close={() => setPreview(false)} />}
          <div className="grid grid-cols-9 gap-y-1">
            {clothingColours.map(({ id, hex }) => (
              <button key={id} aria-label={t.colours[id]} title={t.colours[id]}
                aria-pressed={!piece.image && piece.colour === id} onClick={() => replace({ colour: id })}
                className="grid h-10 place-items-center">
                <span style={{ backgroundColor: hex }} className={`size-7 rounded-full border border-white/25 ${!piece.image && piece.colour === id ? "ring-2 ring-accent ring-offset-2 ring-offset-bg" : ""}`} />
              </button>
            ))}
          </div>
          <label className="relative cursor-pointer rounded-xl border border-dashed border-muted p-3 text-center text-sm focus-within:ring-2">
            {busy ? copy.loading : copy.upload}
            <input className="absolute inset-0 w-full cursor-pointer opacity-0" type="file" accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void importPhoto(file);
              }} />
          </label>
          <button className="rounded-xl bg-accent p-3 font-semibold text-on-accent" onClick={() => setIndex(index === null ? 0 : (index + 3) % palettes.length)}>{copy.keep} {copy[selected]} · {index === null ? copy.remix : copy.more}</button>
          {options.length > 0 && <div ref={comparison} className="scroll-mb-6">
            <p className="mb-2 text-sm text-muted">{copy.pick}</p>
            <div className="grid grid-cols-3 gap-2">
              {options.map((option, i) => (
                <button key={i} className="grid grid-rows-[1fr_1fr_0.65fr_auto] h-56 rounded-xl bg-photo p-1 text-stone-800 hover:ring-2 hover:ring-accent"
                  aria-label={copy.pick + " " + (i + 1)} onClick={() => { setLook(option); setIndex(null); window.scrollTo(0, 0); }}>
                  {slots.map(slot => <PieceView key={slot} slot={slot} piece={option[slot]} />)}
                  <strong>{i + 1}</strong>
                </button>
              ))}
            </div>
          </div>}
          <button className="rounded-xl bg-raised p-3 font-semibold disabled:text-muted" disabled={!ready || alreadySaved}
            onClick={() => persist([look, ...saved])}>{alreadySaved ? copy.saved : copy.save}</button>
          <p className="text-xs text-muted">{copy.local}</p>
          {error && <p role="alert" className="text-danger">{copy[error]}</p>}
          {closet.length > 0 && <div>
            <h3 className="mb-2 text-sm">{copy.reuse} · {copy[selected]}</h3>
            <div className="flex gap-2 overflow-auto">
              {closet.map((part, i) => <button key={i} aria-label={copy[selected] + " " + (i + 1)}
                className="size-20 shrink-0 rounded-xl bg-photo p-1" onClick={() => replace(part)}>
                <PieceView slot={selected} piece={part} />
              </button>)}
            </div>
          </div>}
        </div>
      </div>
      {saved.length > 0 && <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">{copy.looks} · {saved.length}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((item, i) => <div key={i} className="rounded-2xl bg-surface p-2">
            <button className="grid h-28 w-full grid-cols-3 grid-rows-1 rounded-xl bg-photo" aria-label={copy.open + " " + (i + 1)} onClick={() => { setLook(item); setIndex(null); window.scrollTo(0, 0); }}>
              {slots.map(slot => <PieceView key={slot} slot={slot} piece={item[slot]} />)}
            </button>
            <button className="w-full p-2 text-sm text-muted" onClick={() => {
              if (window.confirm(copy.confirm)) persist(saved.filter(other => other !== item));
            }}>{copy.remove}</button>
          </div>)}
        </div>
      </section>}
    </fieldset>
  );
}
