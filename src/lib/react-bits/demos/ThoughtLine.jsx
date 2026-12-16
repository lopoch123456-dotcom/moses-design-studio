import { useEffect, useState } from 'react';
import ThoughtLine from './ThoughtLine';

const [isStreaming, setIsStreaming] = useState(true);
useEffect(() => { const id = setTimeout(() => setIsStreaming(s => !s), isStreaming ? 4000 : 2500); return () => clearTimeout(id); }, [isStreaming]);

<ThoughtLine working={isStreaming} steps={['Reading the question', 'Searching your notes', 'Drafting an answer']} label="Thinking…" doneLabel="Thought for" glyph="sparkle" fontSize={16} collapsible collapseOnSettle showTimer />
