export const formatDateTime = (utcDate: string): string => {
  if (!utcDate) return 'N/A';

  const date = new Date(utcDate);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${day}/${month}/${year} at ${hours}:${minutes}`;
};

