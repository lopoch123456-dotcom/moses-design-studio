import { useEffect, useState } from 'react';
import LatticeLoader from './LatticeLoader';

const [isDone, setIsDone] = useState(false);
useEffect(() => { const id = setInterval(() => setIsDone(done => !done), isDone ? 2000 : 3500); return () => clearInterval(id); }, [isDone]);

<LatticeLoader status={isDone ? 'done' : 'working'} label="Thinking" doneLabel="Done in" errorLabel="Failed after" pattern="orbit" grid={3} shape="round" doneColor="#22c55e" errorColor="#ef4444" cellSize={6} gap={2} fontSize={14} step={90} idleOpacity={0.15} showTimer />
