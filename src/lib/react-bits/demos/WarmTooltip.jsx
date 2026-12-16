import WarmTooltip, { WarmTooltipGroup } from './WarmTooltip';
import { Bold, Italic, Link } from 'lucide-react';

const button = { display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 10, border: '1px solid #2a2a2e', background: '#1c1c1f', color: '#f5f5f5' };

<div style={{ display: 'flex', gap: 8 }}>
<WarmTooltipGroup delay={400} warmWindow={300} travel={320} lean={8}>
  <WarmTooltip content="Bold" shortcut="⌘B" side="top" size="md" radius={10} gap={8} arrow>
    <button type="button" aria-label="Bold" style={button}><Bold size={18} /></button>
  </WarmTooltip>
  <WarmTooltip content="Italic" shortcut="⌘I">
    <button type="button" aria-label="Italic" style={button}><Italic size={18} /></button>
  </WarmTooltip>
  <WarmTooltip content="Add link" shortcut="⌘K">
    <button type="button" aria-label="Link" style={button}><Link size={18} /></button>
  </WarmTooltip>
</WarmTooltipGroup>
</div>
