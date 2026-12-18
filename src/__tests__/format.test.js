import { borrowedPercentage, formatDate, loanStatusLabel } from '../utils/format';

describe('formatDate', () => {
  it('convierte AAAA-MM-DD en DD-MM-AAAA', () => {
    expect(formatDate('2026-12-01')).toBe('01-12-2026');
  });

  it('devuelve un guion cuando no hay fecha', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
  });
});

describe('loanStatusLabel', () => {
  it('traduce el estado del préstamo', () => {
    expect(loanStatusLabel('activo')).toBe('Prestado');
    expect(loanStatusLabel('devuelto')).toBe('Devuelto');
  });
});

describe('borrowedPercentage', () => {
  it('calcula el porcentaje de copias prestadas', () => {
    expect(borrowedPercentage(1, 4)).toBe(25);
    expect(borrowedPercentage(3, 3)).toBe(100);
  });

  it('devuelve 0 cuando no hay copias totales', () => {
    expect(borrowedPercentage(0, 0)).toBe(0);
  });
});
