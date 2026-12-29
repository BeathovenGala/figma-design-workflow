// Read-only. Paste as the code of a use_figma call. Set ROOT_IDS to the frame ids to check.
// Returns violations per frame; the target is total = 0. Rules: references/clean-build.md.
const ROOT_IDS = ['REPLACE:ME'];
const MAX_DEPTH = 8;
const isDec = v => typeof v === 'number' && Math.abs(v - Math.round(v)) > 0.01;
const generic = /^(Frame|Group|Rectangle|Ellipse|Vector|Container|Text|Line|Button|Image)( \d+)?$/;
const SHAPES = ['VECTOR', 'BOOLEAN_OPERATION', 'LINE', 'ELLIPSE', 'POLYGON', 'STAR', 'RECTANGLE'];
const isIcon = n => n.type === 'INSTANCE' || SHAPES.includes(n.type) ||
  ((n.type === 'FRAME' || n.type === 'GROUP') && n.children.length > 0 &&
   n.width <= 32 && n.height <= 32 && n.children.every(isIcon));
const visual = n =>
  (n.fills && n.fills !== figma.mixed && n.fills.some(f => f.visible !== false)) ||
  (n.strokes && n.strokes.length) || (n.effects && n.effects.length) || n.clipsContent ||
  (n.cornerRadius && n.cornerRadius !== figma.mixed && n.cornerRadius > 0);
const intersect = (a, b) => {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  return { x, y, width: Math.min(a.x + a.width, b.x + b.width) - x, height: Math.min(a.y + a.height, b.y + b.height) - y };
};

const report = [];
for (const id of ROOT_IDS) {
  const root = await figma.getNodeByIdAsync(id);
  if (!report.length) { let p = root; while (p.type !== 'PAGE') p = p.parent; await figma.setCurrentPageAsync(p); }
  const rb = root.absoluteBoundingBox;
  const v = {};
  const add = (k, n, extra = '') => { (v[k] = v[k] || []).push(`${n.id} ${n.name}${extra}`); };
  const walk = (n, d, clip) => {
    const icon = n !== root && isIcon(n);
    const b = n.absoluteBoundingBox;
    const seen = b && clip ? intersect(b, clip) : b;
    if (n !== root) {
      if (n.type === 'GROUP' && !icon) add('group', n);
      if (n.type === 'GROUP' && icon && n.parent.type !== 'FRAME') add('group', n);
      if (!icon && ['FRAME', 'COMPONENT'].includes(n.type) && n.layoutMode === 'NONE' && n.children.length) add('noAutoLayout', n);
      if (generic.test(n.name)) add('genericName', n);
      if (n.visible === false || n.opacity === 0) add('hiddenOrInvisible', n);
      if (d > MAX_DEPTH) add('tooDeep', n, ` d=${d}`);
      if (n.type === 'FRAME' && n.children.length === 0 && !visual(n)) add('emptyFrame', n);
      if (n.type === 'FRAME' && n.children.length === 1 && !visual(n) && !icon &&
          !(n.paddingTop || n.paddingLeft || n.paddingRight || n.paddingBottom)) add('wrapperLayer', n);
      if (seen && n.visible !== false && seen.width > 0.5 && seen.height > 0.5 &&
          (seen.x < rb.x - 0.5 || seen.y < rb.y - 0.5 ||
           seen.x + seen.width > rb.x + rb.width + 0.5 || seen.y + seen.height > rb.y + rb.height + 0.5)) add('outsideScreen', n);
      if (!(n.parent && isIcon(n.parent))) {
        if (n.layoutSizingHorizontal === 'FIXED' && isDec(n.width)) add('decimal', n, ` width=${n.width}`);
        if (n.layoutSizingVertical === 'FIXED' && isDec(n.height)) add('decimal', n, ` height=${n.height}`);
        for (const k of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
          'cornerRadius', 'strokeWeight', 'counterAxisSpacing'])
          if (isDec(n[k])) add('decimal', n, ` ${k}=${n[k]}`);
        const free = n.parent && (n.parent.layoutMode === 'NONE' || n.layoutPositioning === 'ABSOLUTE');
        if (free && (isDec(n.x) || isDec(n.y))) add('decimal', n, ` x/y=${n.x},${n.y}`);
        if (n.type === 'TEXT') for (const s of n.getStyledTextSegments(['fontSize', 'lineHeight', 'letterSpacing'])) {
          if (isDec(s.fontSize)) add('decimal', n, ` fontSize=${s.fontSize}`);
          if (s.lineHeight.unit === 'PIXELS' && isDec(s.lineHeight.value)) add('decimal', n, ` lineHeight=${s.lineHeight.value}`);
          if (s.letterSpacing.unit === 'PIXELS' && isDec(s.letterSpacing.value)) add('decimal', n, ` letterSpacing=${s.letterSpacing.value}`);
        }
      }
    }
    const nextClip = n.clipsContent && seen ? seen : clip;
    if ('children' in n && n.type !== 'INSTANCE' && !icon) for (const c of n.children) walk(c, d + 1, nextClip);
  };
  if (root.layoutMode === 'NONE' && root.children.length) add('noAutoLayout', root, ' (screen frame)');
  walk(root, 0, root.clipsContent ? rb : null);
  const counts = Object.fromEntries(Object.entries(v).map(([k, a]) => [k, a.length]));
  report.push({
    id, name: root.name, layers: root.findAll(() => true).length,
    total: Object.values(counts).reduce((a, b) => a + b, 0), counts,
    samples: Object.fromEntries(Object.entries(v).map(([k, a]) => [k, a.slice(0, 4)])),
  });
}
return report;
