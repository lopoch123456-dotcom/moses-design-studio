import GlassSurface from './GlassSurface';

<div style={{ position: 'relative', width: '100%', height: '100%', backgroundImage: `url(${'/assets/demo/day-landscape.webp'})`, backgroundSize: 'cover', backgroundPosition: 'center', display: 'grid', placeItems: 'center' }}>
  <GlassSurface
    width={320}
    height={76}
    borderRadius={38}
    distortionScale={-180}
    displace={0.5}
    backgroundOpacity={0.1}
  >
    <span style={{ fontSize: 20 }}>Your content</span>
  </GlassSurface>
</div>
