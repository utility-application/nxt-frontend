export type SummaryRow = { label: string; value: React.ReactNode };

export default function SummaryList({ rows, className }: { rows: SummaryRow[]; className?: string }) {
  return (
    <dl className={className}>
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 border-t border-line py-3 first:border-t-0">
          <dt className="text-muted">{label}</dt>
          <dd className="text-right font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
