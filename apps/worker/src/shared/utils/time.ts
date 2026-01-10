// Time utilities

/**
 * 현재 시간을 ISO 8601 형식으로 반환
 */
export function now(): string {
  return new Date().toISOString();
}

/**
 * Unix timestamp를 Date 객체로 변환
 */
export function fromUnixTimestamp(timestamp: number): Date {
  return new Date(timestamp * 1000);
}

/**
 * Date 객체를 Unix timestamp로 변환
 */
export function toUnixTimestamp(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

/**
 * 시간 차이를 밀리초로 계산
 */
export function diffInMs(start: Date, end: Date): number {
  return end.getTime() - start.getTime();
}

/**
 * 시간 차이를 초로 계산
 */
export function diffInSeconds(start: Date, end: Date): number {
  return Math.floor(diffInMs(start, end) / 1000);
}

/**
 * 시간 차이를 분으로 계산
 */
export function diffInMinutes(start: Date, end: Date): number {
  return Math.floor(diffInSeconds(start, end) / 60);
}

/**
 * 시간 차이를 시간으로 계산
 */
export function diffInHours(start: Date, end: Date): number {
  return Math.floor(diffInMinutes(start, end) / 60);
}

/**
 * 시간 차이를 일로 계산
 */
export function diffInDays(start: Date, end: Date): number {
  return Math.floor(diffInHours(start, end) / 24);
}

/**
 * 시간을 포맷팅
 */
export function formatDate(date: Date, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}


