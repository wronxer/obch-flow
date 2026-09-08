export function formatRelativeDate(isoString) {
  if (!isoString) return '';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'právě teď';
  if (mins < 60) return `před ${mins} min`;
  if (hours < 24) return `dnes ${new Date(isoString).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}`;
  if (days === 1) return 'včera';
  if (days < 7) return `před ${days} dny`;
  return new Date(isoString).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' });
}

export function formatCzk(amount) {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(1).replace('.', ',')}M Kč`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}K Kč`;
  return `${amount.toLocaleString('cs-CZ')} Kč`;
}

export function normalizeText(str) {
  return (str || '')
    .toString()
    .normalize('NFD')
    .replace(new RegExp('[\\u0300-\\u036f]', 'g'), '')
    .toLowerCase();
}

export const SORT_FIELDS = [
  { code: 'created_at', label: 'Datum vytvoření' },
  { code: 'updated_at', label: 'Datum poslední aktualizace' },
  { code: 'deadline_date', label: 'Termín aktivity' },
  { code: 'value_points', label: 'Hodnota v bodech' },
  { code: 'value_czk', label: 'Hodnota v Kč' },
];

const DATE_SORT_FIELDS = ['created_at', 'updated_at', 'deadline_date'];

export function sortActivities(list, field, dir) {
  if (!field) return list;
  const isDate = DATE_SORT_FIELDS.includes(field);
  return [...list].sort((a, b) => {
    const rawA = a[field];
    const rawB = b[field];
    const aNull = rawA == null;
    const bNull = rawB == null;
    if (aNull && bNull) return 0;
    if (aNull) return 1;
    if (bNull) return -1;

    const va = isDate ? new Date(rawA).getTime() : rawA;
    const vb = isDate ? new Date(rawB).getTime() : rawB;
    if (va < vb) return dir === 'desc' ? 1 : -1;
    if (va > vb) return dir === 'desc' ? -1 : 1;
    return 0;
  });
}
