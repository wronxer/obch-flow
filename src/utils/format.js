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
