import type { Provision } from "@/lib/laws";

export function Provisions({ items }: { items: Provision[] }) {
  return (
    <ol className="space-y-2">
      {items.map((p, i) => (
        <li key={i} className="flex gap-3">
          {p.label && <span className="shrink-0 text-muted">{p.label}</span>}
          <div>
            {p.text && <p>{p.text}</p>}
            {p.children.length > 0 && (
              <div className="mt-2">
                <Provisions items={p.children} />
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}