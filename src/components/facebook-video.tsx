"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Facebook is contacted only after the visitor asks for the video. The privacy notice says so.
 * Its player ignores autoplay, so the visitor then presses Facebook's own play button.
 */
export function FacebookVideo({ url, title, poster, alt }: { url: string; title: string; poster: StaticImageData; alt: string }) {
  const [shown, setShown] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // Focus goes to the box, not the player: a focused player pulls the page back to itself while it loads.
  useEffect(() => { if (shown) box.current?.focus({ preventScroll: true }); }, [shown]);

  return (
    <div ref={box} tabIndex={-1} className={`relative ${poster.height > poster.width ? "aspect-9/16" : "aspect-video"} overflow-hidden border border-navy-line bg-black`}>
      {shown ? (
        <iframe
          src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`}
          title={title}
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button type="button" onClick={() => setShown(true)} className="absolute inset-0 grid size-full cursor-pointer place-items-center focus-visible:-outline-offset-4">
          <Image src={poster} alt="" fill sizes={poster.height > poster.width ? "(min-width: 640px) 24rem, 15rem" : "(min-width: 1024px) 44rem, 92vw"} className="object-cover" />
          <span className="btn btn-primary relative">
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Show video<span className="sr-only">: {title}. {alt}</span>
          </span>
        </button>
      )}
    </div>
  );
}
