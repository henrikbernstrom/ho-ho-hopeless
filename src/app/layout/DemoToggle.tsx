import { Button } from '../../shared';

interface DemoToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

/** Demo mode: packages come in catalog order instead of at random. Not remembered between visits. */
export function DemoToggle({ enabled, onToggle }: DemoToggleProps) {
  return (
    <Button variant="ghost" aria-pressed={enabled} onClick={onToggle}>
      Demo mode: {enabled ? 'On' : 'Off'}
    </Button>
  );
}
