import GradualBlur from './GradualBlur';

const paragraphs = Array.from({ length: 12 }, (_, i) => `Section ${i + 1}. Scroll inside this panel: the edge stays softly blurred while content passes under it.`);

<section style={{ position: 'relative', width: '100%', height: 500, overflow: 'hidden' }}>
  <div style={{ height: '100%', overflowY: 'auto', padding: '32px 48px', boxSizing: 'border-box', fontSize: 24, lineHeight: 1.5 }}>
    {paragraphs.map(text => <p key={text} style={{ margin: '0 0 24px' }}>{text}</p>)}
  </div>

  <GradualBlur
    position="bottom"
    height="6rem"
    strength={2}
    layers={8}
    curve="linear"
    exponential
    tint="rgba(18, 15, 23, 0.6)"
    autoHide
  />
</section>
