export function Table({ columns, rows, rowKey = (row) => row.id, empty = 'No records to show.' }) {
  return <div className="overflow-x-auto rounded-card border border-border bg-white">
    <table className="w-full min-w-[600px] border-collapse text-left text-sm">
      <thead className="sticky top-0 z-10 bg-page text-xs uppercase tracking-wide text-ink-secondary"><tr>{columns.map((column) => <th key={column.key} className="border-b border-border px-4 py-3 font-medium">{column.label}</th>)}</tr></thead>
      <tbody>{rows.length ? rows.map((row) => <tr key={rowKey(row)} className="border-b border-border last:border-0">{columns.map((column) => <td key={column.key} className="px-4 py-3 align-middle">{column.render ? column.render(row) : row[column.key]}</td>)}</tr>) : <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-ink-secondary">{empty}</td></tr>}</tbody>
    </table>
  </div>;
}
