import { useEffect, useState } from 'react';
import RefineFrame from './RefineFrame';

const stages = ['queued', 'generating', 'complete'];
const [stage, setStage] = useState(0);
useEffect(() => { const id = setTimeout(() => setStage(s => (s + 1) % stages.length), stage === 2 ? 2500 : 1800); return () => clearTimeout(id); }, [stage]);

<RefineFrame status={stages[stage]} aspectRatio="4 / 3" width={320} radius={16} background="#1c1c1e" color="#f5f5f5" sweep showStatus hideAfter={1200} retryLabel="Retry" onRetry={() => setStage(0)}>
  <img src="/assets/demo/night-landscape.webp" alt="Night landscape" />
</RefineFrame>
