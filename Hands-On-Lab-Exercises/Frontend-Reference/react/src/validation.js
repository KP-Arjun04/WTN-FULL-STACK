export function validateRegistration(data) {
  if (!data.name?.trim()) return 'Enter a student name.';
  if (!/^\d+$/.test(data.roll || '')) return 'Enter a numeric roll number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '')) return 'Enter a valid email.';
  if (!data.department?.trim() || !data.gender?.trim()) return 'Complete all fields.';
  return '';
}
