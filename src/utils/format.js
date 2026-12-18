// Convierte una fecha ISO (AAAA-MM-DD) en DD-MM-AAAA. Devuelve "—" si no hay fecha.
export function formatDate(isoDate) {
  if (!isoDate) {
    return '—';
  }
  const [year, month, day] = isoDate.split('-');
  return `${day}-${month}-${year}`;
}

// Etiqueta legible del estado de un préstamo.
export function loanStatusLabel(status) {
  return status === 'activo' ? 'Prestado' : 'Devuelto';
}

// Porcentaje de copias prestadas (0 a 100), útil para la barra de disponibilidad.
export function borrowedPercentage(borrowedCopies, totalCopies) {
  if (!totalCopies) {
    return 0;
  }
  return Math.round((borrowedCopies / totalCopies) * 100);
}
