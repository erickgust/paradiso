import { clsx as cn } from "cn/lite";
import { pressable } from "@/components/pressable";

type GenreItemProps = {
  genreName: string;
  isSelected: boolean;
  onSelectedGenre: () => void;
};

export function GenreItem({ genreName, isSelected, onSelectedGenre }: GenreItemProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelectedGenre}
      className={cn(
        "relative flex h-8 flex-none items-center border border-line bg-white px-3 text-xs mono whitespace-nowrap text-ink before:absolute before:inset-x-0 before:-inset-y-1.75 before:content-[''] hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText] forced-colors:aria-pressed:forced-color-adjust-none",
        pressable,
      )}
    >
      {genreName}
    </button>
  );
}
