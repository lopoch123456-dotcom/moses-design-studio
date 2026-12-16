/** React Bits (https://reactbits.dev) by David Haz, MIT + Commons Clause. Light metadata with no component data, safe for client bundles. */
export const REACT_BITS_LICENSE_URL = 'https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md';
export const REACT_BITS_AUTHOR = 'React Bits · David Haz';

export const REACT_BITS_CATEGORIES = [
  { id: 'rb-text', source: 'TextAnimations', label: 'React Bits · Text Animations', zh: 'React Bits · 文字动画' },
  { id: 'rb-animations', source: 'Animations', label: 'React Bits · Animations', zh: 'React Bits · 动画' },
  { id: 'rb-components', source: 'Components', label: 'React Bits · Components', zh: 'React Bits · 组件' },
  { id: 'rb-micro', source: 'Micro', label: 'React Bits · Micro Interactions', zh: 'React Bits · 微交互' },
  { id: 'rb-backgrounds', source: 'Backgrounds', label: 'React Bits · Backgrounds', zh: 'React Bits · 背景' },
] as const;

export const isReactBits = (slug: string) => slug.startsWith('react-bits-');

/** Detail-page layout shared by every React Bits demo; the catalog derives it in the browser instead of sending 239 copies. */
export const reactBitsDocLayout = (category: string) => JSON.stringify({
  width: 800, height: 480, responsive: true,
  instructions: 'Interact with the original React Bits demo.',
  tags: [category, 'React', 'JavaScript', 'TypeScript'],
});
