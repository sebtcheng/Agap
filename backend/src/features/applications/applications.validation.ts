export const EXCLUDED_APPLICATION_STATUS = 'Excluded';
export const DISQUALIFIED_APPLICATION_STATUS = 'Disqualified';

export function isExcludedApplicationStatus(status: unknown): boolean {
  return (
    String(status ?? '')
      .trim()
      .toLowerCase() === EXCLUDED_APPLICATION_STATUS.toLowerCase()
  );
}
