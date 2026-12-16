import { useEffect, useState } from 'react';
import CallChip from './CallChip';

const [status, setStatus] = useState('running');
const [run, setRun] = useState(0);
useEffect(() => { const id = setTimeout(() => setStatus(s => s === 'running' ? 'done' : 'running'), status === 'running' ? 2500 : 2000); return () => clearTimeout(id); }, [status, run]);

<CallChip icon="terminal" name="bash" argument="npm test" status={status} expectedMs={2500} size={34} radius={10} color="currentColor" surfaceColor="#1c1c1e" progressColor="currentColor" progressOpacity={0.08} doneColor="#22c55e" errorColor="#ef4444" washOpacity={0.14} shake={6} showTimer onRetry={() => { setStatus('running'); setRun(r => r + 1); }} />
