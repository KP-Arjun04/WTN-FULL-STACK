export function calculate(values) {
  const marks = values.map(Number);
  if (!marks.length || values.some(v => v === '' || !Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100))
    throw new Error('Enter marks from 0 to 100.');
  const total = marks.reduce((a, b) => a + b, 0);
  const average = total / marks.length;
  return { total, average, result: average >= 50 ? 'Pass' : 'Fail' };
}
