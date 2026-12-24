import Image from "next/image";
import { clientLogos } from "@/content/clients";

/** The logos are drawn for white backgrounds, so they get one. */
export function LogoBand({ label }: { label: string }) {
  return (
    <div className="bg-white">
      <ul className="wrap grid grid-cols-2 items-center gap-8 py-10 sm:grid-cols-3 lg:grid-cols-5" aria-label={label}>
        {clientLogos.map((c) => (
          <li key={c.name} className="flex justify-center">
            <Image src={c.logo} alt={c.name} sizes="10rem" className="h-16 w-36 object-contain" />
          </li>
        ))}
      </ul>
    </div>
  );
}
