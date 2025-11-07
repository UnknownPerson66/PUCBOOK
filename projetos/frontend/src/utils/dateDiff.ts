// utils/dateDiff.ts
export function timeAgo(ptDateIso: string): string {
  const now = new Date();
  const then = new Date(ptDateIso);
  const diffMs = now.getTime() - then.getTime();
 
  const minute = 60_000;
  const hour   = 60 * minute;
  const day    = 24 * hour;
  const month  = 30 * day;
  const year   = 365 * day;
 
  if (diffMs < hour) {
    const mins = Math.floor(diffMs / minute) || 1;
    return `${mins}m`;    
  }
  if (diffMs < day) {
    const hrs = Math.floor(diffMs / hour);
    return `${hrs}h`;
  }
  if (diffMs < month) {
    const days = Math.floor(diffMs / day);
    return `${days}d`;
  }
  if (diffMs < year) {
    const mos = Math.floor(diffMs / month);
    return `${mos}m`;
  }
  const yrs = Math.floor(diffMs / year);
  return `${yrs}a`;
}
 
 