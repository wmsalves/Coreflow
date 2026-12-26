"use client";

import { ComponentProps, useState } from "react";
import { Input } from "@/components/ui/input";

type NumberInputProps = Omit<
  ComponentProps<typeof Input>,
  "max" | "min" | "onBlur" | "onChange" | "type" | "value"
> & {
  max?: number;
  min: number;
  onValueChange: (value: number) => void;
  value: number;
};

// Keeps what the person is typing and only reports numbers inside the allowed range.
export function NumberInput({
  max = Number.MAX_SAFE_INTEGER,
  min,
  onValueChange,
  value,
  ...props
}: NumberInputProps) {
  const [text, setText] = useState(String(value));
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);

    if (Number(text) !== value) {
      setText(String(value));
    }
  }

  return (
    <Input
      {...props}
      max={max === Number.MAX_SAFE_INTEGER ? undefined : max}
      min={min}
      onBlur={() => {
        const parsed = Number(text);

        if (!text.trim() || !Number.isFinite(parsed)) {
          setText(String(value));
          return;
        }

        const clamped = Math.min(max, Math.max(min, parsed));
        setText(String(clamped));

        if (clamped !== value) {
          onValueChange(clamped);
        }
      }}
      onChange={(event) => {
        const raw = event.target.value;
        setText(raw);
        const parsed = Number(raw);

        if (raw.trim() && parsed >= min && parsed <= max) {
          onValueChange(parsed);
        }
      }}
      type="number"
      value={text}
    />
  );
}
