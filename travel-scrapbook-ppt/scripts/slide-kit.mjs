// Editable components for an existing Artifact Tool slide.
export function createScrapbookKit(slide, theme, assets) {
  const { palette, canvas, sizesPx, fonts, routePx } = theme;
  const position = ([left, top, width, height]) => ({ left, top, width, height });

  function image(key, frame, { rotation = 0, fit = 'contain', alt = key } = {}) {
    const source = assets[key];
    if (!source) throw new Error('Missing artwork: ' + key);
    const input = typeof source === 'string' ? { path: source } : source;
    const element = slide.images.add({ ...input, position: position(frame), fit, alt });
    if (rotation) element.rotation = rotation;
    return element;
  }

  function text(value, frame, {
    size = sizesPx.body, color = palette.ink, font = fonts.body,
    bold = false, align = 'left', rotation = 0, wrap = 'none', name = value
  } = {}) {
    const shape = slide.shapes.add({
      geometry: 'textbox', name, position: position(frame), rotation,
      fill: 'none', line: { fill: 'none', width: 0, style: 'solid' }
    });
    shape.text = value;
    shape.text.style = {
      typeface: font, fontSize: size, color, bold, alignment: align,
      verticalAlignment: 'middle', insets: 0, autoFit: 'none', wrap
    };
    return shape;
  }

  function path(name, points, color, width, style = 'solid') {
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    const left = Math.min(...xs) - 4;
    const top = Math.min(...ys) - 4;
    const w = Math.max(...xs) - left + 4;
    const h = Math.max(...ys) - top + 4;
    const commands = points.map(([x, y], index) => ({
      [index ? 'lineTo' : 'moveTo']: { x: x - left, y: y - top }
    }));
    return slide.shapes.add({
      geometry: 'custom', name, position: { left, top, width: w, height: h },
      fill: 'none', line: { fill: color, width, style },
      customPaths: [{ width: w, height: h, commands }]
    });
  }

  function route(points, { color = palette.cityRoute, stops = [], label = '行程路线' } = {}) {
    if (points.length < 2 || points.some(point =>
      point.length !== 2 || point.some(value => !Number.isFinite(value)))) {
      throw new Error('A route needs at least two finite [x, y] points.');
    }
    if (stops.some(index => !Number.isInteger(index) || index < 0 || index >= points.length)) {
      throw new Error('Stop indices must refer to points in the route.');
    }
    const shadowPoints = points.map(([x, y]) => [x + 1, y + routePx.shadowOffset]);
    const shadow = path(label + '投影', shadowPoints, palette.routeShadow, routePx.width + 1);
    const road = path(label, points, color, routePx.width);
    const dashes = path(label + '中线', points, palette.routeDash, routePx.dashWidth, 'dashed');
    const pins = stops.map((index) => {
      const [x, y] = points[index];
      const size = routePx.pin;
      return image('pin', [x - size / 2, y - size + 9, size, size], { alt: '路线停留点' });
    });
    return { shadow, road, dashes, pins };
  }

  function tag(value, [x, y, width, height], {
    color = palette.rust, rotation = 0, size = sizesPx.badge, font = fonts.badge
  } = {}) {
    const backing = image('strip', [x, y, width, height], { rotation, alt: '白色撕纸标签' });
    const label = text(value, [x + 4, y + 1, width - 8, height - 2], {
      color, rotation, size, font, bold: true, align: 'center'
    });
    return { backing, label };
  }

  function background() {
    return image('paper', [0, 0, canvas.width, canvas.height], { fit: 'cover', alt: '米白纸纹' });
  }

  return { background, image, text, route, tag, path };
}
