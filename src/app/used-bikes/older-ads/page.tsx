import { permanentRedirect } from 'next/navigation';

// Preserve any link shared before the combined-listing rollout.
export default function OlderUsedBikes() {
  permanentRedirect('/used-bikes');
}
