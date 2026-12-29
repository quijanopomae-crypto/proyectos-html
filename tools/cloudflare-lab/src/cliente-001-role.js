// Cliente 001 grants administrator rights to every paired employee.
// Keep the stored role and device ID intact for reporting and attribution.
export function effectiveRole(stored) {
  return stored === 'empleado' ? 'owner' : stored;
}
