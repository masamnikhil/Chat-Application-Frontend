export function formatDate(date) {
  const year   = date.getFullYear();
  const month  = String(date.getMonth() + 1).padStart(2, "0");
  const day    = String(date.getDate()).padStart(2, "0");
  const hours  = String(date.getHours()).padStart(2, "0");
  const mins   = String(date.getMinutes()).padStart(2, "0");
  const secs   = String(date.getSeconds()).padStart(2, "0");

  // JavaScript only gives milliseconds (3 digits), not microseconds
  const millis = String(date.getMilliseconds()).padStart(3, "0");

  // Add "000" to convert ms → μs (fake microseconds, since JS doesn’t support it natively)
  return `${year}-${month}-${day} ${hours}:${mins}:${secs}`;
}




