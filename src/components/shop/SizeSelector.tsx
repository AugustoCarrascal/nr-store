"use client";

import { SIZES } from "@/types";

interface Props {
  stock: Record<string, number>;
  selected: string | null;
  onSelect: (size: string) => void;
}

const SIZE_ORDER = ["XS", ...SIZES, "3XL", "4XL", "5XL", "6XL"];

export function SizeSelector({ stock, selected, onSelect }: Props) {
  const keys = Object.keys(stock).filter((k) => k in stock);
  const ordered = [
    ...SIZE_ORDER.filter((s) => keys.includes(s)),
    ...keys.filter((s) => !SIZE_ORDER.includes(s)),
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {ordered.map((size) => {
        const qty = stock[size] ?? 0;
        const disabled = qty <= 0;
        const active = selected === size;
        return (
          <button
            key={size}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(size)}
            className={`min-w-[48px] px-3 py-2 text-sm font-medium rounded-lg border transition ${
              disabled
                ? "border-neutral-800 text-neutral-600 line-through cursor-not-allowed"
                : active
                  ? "border-white bg-white text-black"
                  : "border-neutral-700 text-neutral-200 hover:border-neutral-400"
            }`}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}

export default SizeSelector;
