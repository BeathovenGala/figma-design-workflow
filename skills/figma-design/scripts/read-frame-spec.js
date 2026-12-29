// Paste into a read-only use_figma call. Set ROOT_ID to the approved frame id.
// Returns one row per node: every padding, gap, radius, size, font and colour, with the bound
// variable name where there is one. Write code from this table, not from a screenshot.
const ROOT_ID = '__ROOT_ID__';
const MAX_DEPTH = 8;

const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) throw new Error('no node ' + ROOT_ID);
const varName = {};
const nameOf = async id => (varName[id] ??= (await figma.variables.getVariableByIdAsync(id))?.name ?? id);
const hex = c => '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const r1 = n => (typeof n === 'number' ? Math.round(n * 100) / 100 : n);
const paintStr = async paints => {
  if (!Array.isArray(paints) || !paints.length) return '';
  const out = [];
  for (const p of paints) {
    if (p.visible === false) continue;
    if (p.type !== 'SOLID') { out.push(p.type); continue; }
    const bound = p.boundVariables?.color?.id;
    const op = p.opacity != null && p.opacity < 1 ? `@${r1(p.opacity)}` : '';
    out.push((bound ? `{${await nameOf(bound)}}` : hex(p.color)) + op);
  }
  return out.join('+');
};
const boundOr = async (node, prop, val) => {
  const b = node.boundVariables?.[prop];
  return b ? `${r1(val)}{${await nameOf(b.id)}}` : r1(val);
};

const rows = [];
const walk = async (n, depth, path) => {
  if (depth > MAX_DEPTH || n.visible === false) return;
  const row = { path, type: n.type, w: r1(n.width), h: r1(n.height) };
  if ('layoutMode' in n && n.layoutMode !== 'NONE') {
    row.layout = n.layoutMode[0] + (n.layoutWrap === 'WRAP' ? '/wrap' : '');
    row.pad = [
      await boundOr(n, 'paddingTop', n.paddingTop), await boundOr(n, 'paddingRight', n.paddingRight),
      await boundOr(n, 'paddingBottom', n.paddingBottom), await boundOr(n, 'paddingLeft', n.paddingLeft),
    ].join(' ');
    row.gap = await boundOr(n, 'itemSpacing', n.itemSpacing);
    row.align = `${n.primaryAxisAlignItems}/${n.counterAxisAlignItems}`;
  }
  if ('layoutSizingHorizontal' in n && n.parent && 'layoutMode' in n.parent && n.parent.layoutMode !== 'NONE')
    row.sizing = `${n.layoutSizingHorizontal[0]}x${n.layoutSizingVertical[0]}`;
  if ('cornerRadius' in n) {
    const cr = n.cornerRadius;
    if (cr === figma.mixed) row.radius = [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius].join('/');
    else if (cr) row.radius = await boundOr(n, 'topLeftRadius', cr);
  }
  if ('fills' in n && n.type !== 'TEXT') row.fill = await paintStr(n.fills);
  if ('strokes' in n && n.strokes.length) row.stroke = `${await paintStr(n.strokes)} ${r1(n.strokeWeight === figma.mixed ? 'mixed' : n.strokeWeight)}${n.strokeAlign ? ' ' + n.strokeAlign[0] : ''}`;
  if ('effects' in n && n.effects.length) row.effects = n.effects.filter(e => e.visible !== false).map(e => `${e.type}(${e.offset ? r1(e.offset.x) + ',' + r1(e.offset.y) : ''} r${r1(e.radius)}${e.color ? ' ' + hex(e.color) + '@' + r1(e.color.a) : ''})`).join(' ');
  if (n.type === 'TEXT') {
    const segs = n.getStyledTextSegments(['fontName', 'fontSize', 'lineHeight', 'letterSpacing', 'fills', 'textCase', 'textStyleId']);
    const s = segs[0];
    const lh = s.lineHeight.unit === 'AUTO' ? 'auto' : s.lineHeight.unit === 'PERCENT' ? `${r1(s.lineHeight.value)}%` : r1(s.lineHeight.value);
    const ls = s.letterSpacing.unit === 'PERCENT' ? `${r1(s.letterSpacing.value)}%` : r1(s.letterSpacing.value);
    const style = s.textStyleId ? (await figma.getStyleByIdAsync(s.textStyleId))?.name : '';
    row.text = JSON.stringify(n.characters.slice(0, 40));
    row.font = `${s.fontName.family} ${s.fontName.style} ${r1(s.fontSize)}/${lh}${ls ? ' ls' + ls : ''}${s.textCase !== 'ORIGINAL' ? ' ' + s.textCase : ''}${style ? ' [' + style + ']' : ''}${segs.length > 1 ? ` (+${segs.length - 1} segs)` : ''}`;
    row.fill = await paintStr(s.fills);
    row.resize = n.textAutoResize;
  }
  rows.push(row);
  if ('children' in n) for (const c of n.children) await walk(c, depth + 1, `${path}/${c.name}`);
};
await walk(root, 0, root.name);

const cols = ['path', 'type', 'w', 'h', 'layout', 'sizing', 'pad', 'gap', 'align', 'radius', 'fill', 'stroke', 'effects', 'font', 'text', 'resize'];
const used = cols.filter(c => rows.some(r => r[c] !== undefined && r[c] !== ''));
const md = [`| ${used.join(' | ')} |`, `|${used.map(() => '---').join('|')}|`, ...rows.map(r => `| ${used.map(c => String(r[c] ?? '').replace(/\|/g, '\\|')).join(' | ')} |`)].join('\n');
return { root: `${root.name} (${root.id}) ${r1(root.width)}x${r1(root.height)}`, nodes: rows.length, table: md };
