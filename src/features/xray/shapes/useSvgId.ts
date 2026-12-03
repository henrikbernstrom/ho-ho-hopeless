import { useId } from 'react';

/** A unique id that is safe inside url(#…) references (React ids may contain characters like « or :). */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
