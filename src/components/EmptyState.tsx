export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-line bg-paper rounded-lg border border-dashed p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children && <div className="text-muted mt-2">{children}</div>}
    </div>
  );
}
