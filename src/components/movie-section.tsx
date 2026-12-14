type SectionProps = {
  id: string;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
};

export function Section({ id, title, aside, children }: SectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="mx-auto flex w-full max-w-360 flex-col gap-5 px-5 md:gap-6 md:px-16"
    >
      <div className="flex items-baseline justify-between border-t border-rule pt-2.5">
        <h2 id={id} className="cap font-normal text-faint">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
