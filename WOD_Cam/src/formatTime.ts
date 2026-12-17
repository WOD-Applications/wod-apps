import { formatDuration } from '@wod/ui';

export function formatTime(seconds: number) {
  return formatDuration(seconds, 'ceil');
}
