import type { MotionEntry } from './interaction-components';
import data from './react-bits-catalog.json' with { type: 'json' };

/** React Bits (https://reactbits.dev) by David Haz. Sources live in src/lib/react-bits; the build keeps the full record in react-bits.json. */
import { REACT_BITS_AUTHOR, REACT_BITS_CATEGORIES } from './react-bits-meta.ts';
export * from './react-bits-meta.ts';

type ReactBitsComponent = (typeof data.components)[number] & { zhTitle?: string; zhDescription?: string };
const components = data.components as ReactBitsComponent[];
const categoryOf = (source: string) => REACT_BITS_CATEGORIES.find(c => c.source === source)!;

export const reactBitsSlugs = (source: string) => components.filter(c => c.category === source).map(c => c.slug);

export const REACT_BITS_ENTRIES: MotionEntry[] = components.map(c => ({
  slug: c.slug, href: `/docs/animations/${c.slug}`, name: c.title,
  category: categoryOf(c.category).label, description: c.description,
  keywords: ['React Bits', 'David Haz', c.title, c.name, c.zhTitle ?? '', categoryOf(c.category).zh, ...c.dependencies].join(' '),
  preview: `/assets/components/${c.slug}.png`, sourceFile: `${c.slug}.html`,
  canvasWidth: 800, canvasHeight: 480, responsive: true, viewportPlayback: true,
  recreatedHtml: true, canRedistributeSource: false,
  instructions: 'Interact with the original React Bits demo.',
  referenceUrl: c.docsUrl, referenceSourceUrl: c.sourceUrl,
  referenceAuthor: REACT_BITS_AUTHOR, referenceAuthorUrl: 'https://github.com/DavidHDev',
  referenceLicense: 'MIT + Commons Clause · Copyright (c) 2026 David Haz. Use it in your own apps and sites; do not sell, sublicense or redistribute the component itself.',
  referenceNotes: `React Bits component ${c.name}, upstream commit ${data.upstream.commit.slice(0, 7)}. The preview renders the upstream usage example.`,
  codeSource: 'Original React Bits source, unmodified: JavaScript + CSS, with the TypeScript version alongside.',
}));

export const reactBitsTranslations: Record<string, string> = {
  'Interact with the original React Bits demo.': '直接操作 React Bits 原版演示',
  'License · MIT + Commons Clause': '许可 · MIT + Commons Clause',
  'Upstream usage example from React Bits. Adjust the props to taste.': 'React Bits 官方用法示例，可按需调整属性',
  'React · original React Bits source. Keep the LICENSE.md notice with the files; the components may be used in your own projects but not resold or redistributed.': 'React · React Bits 原版源码。随文件保留 LICENSE.md；可用于自己的项目，但不得转售或单独再分发组件。',
  ...Object.fromEntries(REACT_BITS_CATEGORIES.map(c => [c.label, c.zh])),
  ...Object.fromEntries(components.flatMap(c => [
    ...(c.zhTitle ? [[c.title, c.zhTitle]] : []),
    ...(c.zhDescription ? [[c.description, c.zhDescription]] : []),
  ])),
};
