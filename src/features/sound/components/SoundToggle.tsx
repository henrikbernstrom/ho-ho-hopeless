import { Button } from '../../../shared';
import { useSound } from '../context/SoundContext';

export function SoundToggle() {
  const { enabled, toggle } = useSound();
  return (
    <Button variant="ghost" onClick={toggle}>
      Sound: {enabled ? 'On' : 'Off'}
    </Button>
  );
}
