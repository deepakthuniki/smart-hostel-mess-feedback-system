import { formatStatusLabel } from '../utils/formatters';

export default function StatusBadge({ value }) {
  if (!value) return null;
  const key = value.toLowerCase();
  return <span className={`badge badge-${key}`}>{formatStatusLabel(value)}</span>;
}
