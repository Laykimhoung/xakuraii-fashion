// Fit the worn dress to the women's 310 × 724 exposure. Widths vary down the
// bodice and skirt. The first point leaves the neckline and sleeve caps alone.
// Front and profile points give [height, width ratio]. Skirt points give
// [height, fitted half-width, source half-width] in pixels.
export const dressFits = {
  women_polo: {
    front: [[116, 1], [160, .936], [196, .936], [210, .88], [235, .80], [280, .79], [332, .81], [430, .80], [575, .78]],
    skirt: [[312, 61, 75], [332, 64, 78], [347, 65, 78], [372, 64, 76], [407, 63, 76], [435, 62, 78]],
    profile: [[196, 1], [245, .83], [335, .78], [435, .84], [575, .84]],
  },
  women_dress: {
    front: [[155, 1], [228, .89], [330, .91], [440, .89], [590, .86]],
    profile: [[175, 1], [235, .87], [332, .86], [580, .84]],
  },
  women_wrap: {
    front: [[196, 1], [232, .88], [340, .87], [515, .84]],
    profile: [[190, 1], [235, .89], [320, .88], [510, .84]],
    // Distance to the inside seam of the long sleeves at each height.
    sleeve: [[196, 53], [235, 54], [276, 61], [305, 68], [330, 74], [357, 79]],
  },
  women_scarlet: {
    front: [[122, 1], [156, .948], [190, .94], [240, .80], [315, .87], [410, .76], [562, .72]],
    profile: [[165, 1], [240, .82], [330, .81], [565, .73]],
    skirt: [[311, 65, 75], [340, 70, 77], [391, 78, 76], [410, 81, 79], [449, 88, 95], [515, 98, 130], [538, 101, 140]],
  },
  women_porcelain: {
    front: [[132, 1], [160, .94], [197, .94], [233, .89], [310, .86], [410, .80], [580, .75]],
    profile: [[201, 1], [235, .86], [315, .82], [580, .74]],
    skirt: [[310, 64, 74], [340, 69, 77], [391, 76, 76], [410, 78, 79], [470, 85, 105], [535, 91, 121]],
  },
  women_gingham: {
    front: [[132, 1], [160, .96], [192, .96], [233, .89], [320, .85], [407, .86], [490, .84]],
    profile: [[191, 1], [240, .87], [305, .85], [490, .76]],
    skirt: [[288, 54, 62], [325, 61, 69], [355, 66, 75], [391, 70, 76], [410, 72, 79], [456, 79, 94]],
  },
};

function interpolate(points, y, index = 1) {
  for (let i = 1; i < points.length; i++) {
    const [end] = points[i];
    const b = points[i][index];
    if (y > end) continue;
    const [start] = points[i - 1];
    const a = points[i - 1][index];
    return a + (b - a) * Math.max(0, (y - start) / (end - start));
  }
  return points.at(-1)[index];
}

// Render once per photo and angle, never during a zoom, drag or animation.
export function drawDress(canvas, photo, id, view) {
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  const fit = dressFits[id];
  const side = view === "side" || view === "left";
  const curve = side ? fit.profile : fit.front;
  const center = width / 2;
  const start = side ? width : view === "back" ? 2 * width : 0;
  const top = curve[0][0];
  context.clearRect(0, 0, width, height);
  context.drawImage(photo, start, 0, width, top, 0, 0, width, top);
  const hem = Math.min(height, 600); // All hems are above the ankles.
  for (let y = top; y < hem; y++) {
    const scale = interpolate(curve, y);
    const strip = (left, right, x, end) => {
      context.drawImage(photo, start + left, y, right - left, 1, x, y, end - x, 1);
    };
    if (side) {
      // Anchor the opening for the arm. Bring in the front and back of
      // the dress independently, keeping the full wrist and fingers clear.
      const arm = Math.round(interpolate(armCenter, y));
      const inset = Math.round(interpolate(armRadius, y));
      const left = arm - inset;
      const right = arm + inset;
      const ratio = 1 - (1 - scale) * (1 + inset / 37);
      strip(0, left, left * (1 - ratio), left);
      if (inset) strip(left, right, left, right);
      strip(right, width, right, right + (width - right) * ratio);
      continue;
    }

    let radius = center;
    let target = center * scale;
    if (fit.sleeve && y < 360) {
      radius = Math.round(interpolate(fit.sleeve, y));
      target = radius * scale;
      const margin = center - radius;
      // Keep the tie connected to the bodice and ease the cuffs back
      // to the original wrists as the sleeves separate from the skirt.
      const gap = Math.max(0, Math.min(1, (y - 305) / 24));
      const cuff = Math.round(target + gap * (radius - target));
      target = Math.ceil(target);
      strip(0, margin, 0, center - cuff);
      strip(width - margin, width, center + cuff, width);
    } else if (fit.skirt && y >= fit.skirt[0][0] && y < fit.skirt.at(-1)[0]) {
      // The wide skirts have hand cutouts. Sample only the middle panel
      // here, returning to the full fabric below the fingertips.
      radius = interpolate(fit.skirt, y, 2);
      target = interpolate(fit.skirt, y);
    } else if (y > 204 && y < 410) {
      radius = id === "women_dress" ? interpolate(column, y) : interpolate(panel, y);
      target = radius * scale;
    }
    strip(center - radius, center + radius, center - target, center + target);
  }
}

const armCenter = [[165, 136], [240, 135], [280, 142], [320, 151], [360, 161], [410, 162], [448, 155]];
const armRadius = [[165, 24], [246, 19], [328, 18], [360, 20], [411, 21], [462, 0]];
const panel = [[205, 65], [220, 60], [244, 60], [311, 76], [340, 84], [365, 79], [405, 79], [410, 88]];
const column = [[205, 54], [231, 50], [310, 70], [365, 76], [410, 79]];



