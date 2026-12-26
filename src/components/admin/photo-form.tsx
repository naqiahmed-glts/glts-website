"use client";

import Image from "next/image";
import { startTransition, useActionState, useState } from "react";
import { savePhoto } from "@/app/admin/crm-actions";
import type { Product } from "@/lib/crm/data";
import { Field } from "./ui";

const LONGEST = 1600;

/** Shrinks the photo in the browser, which also drops the location that phones store in it. */
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff"; // JPEG has no transparency
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw new Error("no image");
  return { blob, width: canvas.width, height: canvas.height };
}

export function PhotoForm({ product: p }: { product: Product }) {
  const [state, dispatch, pending] = useActionState(savePhoto, null);
  const [problem, setProblem] = useState("");

  async function send(file?: File) {
    setProblem("");
    const data = new FormData();
    data.set("id", p.id);
    if (file) {
      try {
        const { blob, width, height } = await shrink(file);
        data.set("photo", blob, "photo.jpg");
        data.set("width", String(width));
        data.set("height", String(height));
      } catch {
        return setProblem("This file could not be read as a photo. Use a JPG or PNG.");
      }
    }
    startTransition(() => dispatch(data));
  }

  return (
    <div className="grid gap-4">
      {p.photo && <Image src={`/product-photos/${p.photo}`} alt={`Photo of ${p.name}`} width={p.photo_width!} height={p.photo_height!} sizes="24rem" className="max-h-72 w-auto max-w-full self-start" />}
      <Field label={p.photo ? "Replace photo" : "Add a photo"} hint="Your own photo of the item works best.">
        <input type="file" accept="image/*" disabled={pending} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void send(file); }} className="field" />
      </Field>
      {p.photo && <button type="button" disabled={pending} onClick={() => { if (window.confirm("Remove this photo?")) void send(); }} className="btn btn-outline justify-self-start">Remove photo</button>}
      <p role="status" className={problem || (state && !state.ok) ? "font-semibold text-error" : "text-mint"}>{pending ? "Saving…" : problem || state?.message}</p>
    </div>
  );
}
