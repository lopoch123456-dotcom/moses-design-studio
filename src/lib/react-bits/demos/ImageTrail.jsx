import ImageTrail from './ImageTrail';

<div style={{ height: '500px', position: 'relative', overflow: 'hidden' }}>
  <ImageTrail
    items={[
      '/assets/demo/day-portrait.webp',
      '/assets/demo/night-portrait.webp',
      '/assets/demo/day-sky.webp',
      '/assets/demo/night-sky.webp'
    ]}
    size={190}
    threshold={80}
    appearScale={0}
    zoom={2.4}
    flash={0.6}
  />
</div>
