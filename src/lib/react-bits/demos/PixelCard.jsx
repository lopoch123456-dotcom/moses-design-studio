import PixelCard from './PixelCard';
import { Sparkles } from 'lucide-react';

<PixelCard
  colors={['#f8fafc', '#f1f5f9', '#cbd5e1']}
  glowColor="#cbd5e1"
  shape="square"
  origin="center"
  gap={5}
  pixelSize={2}
  speed={35}
  revealDuration={600}
  spotlight={0.5}
  glow={0.5}
  opacity={0.35}
  fade={0.7}
  trigger="hover"
  radius={24}
  clickPulse
  intro
  theme="dark"
>
  <Sparkles size={48} strokeWidth={1.5} />
</PixelCard>
