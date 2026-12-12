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
      className="relative flex h-8 flex-none cursor-pointer items-center border border-line bg-white px-3 text-xs mono whitespace-nowrap text-ink transition-[transform,border-color,background-color,color] duration-150 ease-out-quint before:absolute before:inset-x-0 before:-inset-y-1.75 before:content-[''] hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-97 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white motion-reduce:active:scale-100"
    >
      {genreName}
    </button>
  );
}
