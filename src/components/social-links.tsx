import type { Social } from "@/content/business";
import { Icon } from "./icons";

export function SocialLinks({ links, className = "" }: { links: readonly Social[]; className?: string }) {
  return (
    <ul className={`flex gap-3 ${className}`}>
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`GreenLeaf Solar on ${l.label} (opens in a new tab)`} className="grid size-11 place-items-center cut-sm border border-navy-line text-white hover:bg-navy-soft hover:text-mint">
            <Icon name={l.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
}
