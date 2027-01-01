import { MATERIALS } from "../../data/materials";
import type { MaterialId } from "../../types";

export function MaterialTag({ material }: { material: MaterialId }) {
  const m = MATERIALS[material];

  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{ background: m.color }}
      />
      {m.name}
    </span>
  );
}
