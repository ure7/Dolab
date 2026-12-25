import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";

type Props = { top: string; pants: string; shoes: string; close: () => void };

export function DisplayDialog({ top, pants, shoes, close }: Props) {
  const { t: { studio: copy } } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const render = useRef<((angle: number) => void) | null>(null);

  useEffect(() => {
    const modal = dialog.current!;
    const target = canvas.current!;
    modal.showModal();
    let live = true;
    let dispose: (() => void) | undefined;
    const failed = () => { if (live) setState("failed"); };
    target.addEventListener("webglcontextlost", failed);
    import("./displayModel").then(({ createDisplay }) => {
      if (!live) return;
      const display = createDisplay(target, top, pants, shoes);
      dispose = display.dispose;
      render.current = display.draw;
      display.draw(22);
      setState("ready");
    }).catch(failed);
    return () => {
      live = false;
      target.removeEventListener("webglcontextlost", failed);
      dispose?.();
      render.current = null;
      modal.close();
    };
  }, [top, pants, shoes]);

  return (
    <dialog ref={dialog} aria-labelledby="display-title" onCancel={close}
      className="m-auto w-[min(92vw,440px)] rounded-3xl bg-surface p-4 text-fg backdrop:bg-black/75">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="display-title" className="font-semibold">{copy.preview}</h2>
        <button className="rounded-xl bg-raised px-4 py-2" onClick={close}>{copy.close}</button>
      </div>
      <canvas ref={canvas} role="img" aria-label={copy.preview}
        className={state === "ready" ? "mx-auto w-[min(100%,42svh)] rounded-xl" : "hidden"} />
      {state === "ready" ? (
        <label className="mt-3 flex items-center gap-3 text-sm">
          {copy.turn}
          <input className="h-10 min-w-0 flex-1 accent-accent" type="range" dir="ltr"
            min="-180" max="180" defaultValue="22" onChange={e => render.current?.(e.target.valueAsNumber)} />
        </label>
      ) : <p role="status">{state === "loading" ? copy.loading : copy.unavailable}</p>}
      <p className="mt-2 text-sm text-muted">{copy.limit}</p>
    </dialog>
  );
}
