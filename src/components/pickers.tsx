"use client";

import { Check } from "lucide-react";
import { COLOR_CHOICES, ICONS } from "@/lib/icons";
import { cn } from "@/lib/utils";

export function ColorPicker({ value, onChange }: { value: string | null; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-muted-foreground">Warna</legend>
      <div className="flex flex-wrap gap-2">
        {COLOR_CHOICES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Warna ${c}`}
            aria-pressed={value === c}
            onClick={() => onChange(c)}
            className="flex size-11 items-center justify-center rounded-full ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-foreground"
            style={{ backgroundColor: c }}
          >
            {value === c && <Check className="size-5 text-white" aria-hidden />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function IconPicker({
  value,
  onChange,
  choices,
  color,
}: {
  value: string | null;
  onChange: (v: string) => void;
  choices: readonly string[];
  color: string | null;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-muted-foreground">Ikon</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((name) => {
          const Icon = ICONS[name];
          const selected = value === name;
          return (
            <button
              key={name}
              type="button"
              aria-label={`Ikon ${name}`}
              aria-pressed={selected}
              onClick={() => onChange(name)}
              className={cn(
                "flex size-11 items-center justify-center rounded-full border transition-colors",
                selected ? "border-transparent text-white" : "hover:bg-muted",
              )}
              style={selected ? { backgroundColor: color ?? "#64748b" } : undefined}
            >
              <Icon className="size-5" aria-hidden />
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
