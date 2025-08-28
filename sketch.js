/* Studies from Casey Reas's Process Compendium.
 * https://reas.com/compendium_text/
 *
 * Descriptions of Processes copied from above linked text.
 */

var elements;

var currentProcess = 0;
var processes = [
  { init: initProcess4, draw: drawProcess4 },
  { init: initProcess5, draw: drawProcess5 },
  { init: initProcess6, draw: drawProcess6 },
  { init: initProcess7, draw: drawProcess7 },
  { init: initProcess8, draw: drawProcess8 },
  { init: initProcess9, draw: drawProcess9 },
  { init: initProcess12, draw: drawProcess12 },
  { init: initProcess14, draw: drawProcess14 },
  { init: initProcess18, draw: drawProcess18 },
  { init: initProcess17, draw: drawProcess17 }
];

function setup() {
  createCanvas(640, 640);
  processes[currentProcess].init();
}

function draw() {
  elements.forEach(move);
  processes[currentProcess].draw();
}

function mousePressed() {
  currentProcess = (currentProcess + 1) % processes.length;
  processes[currentProcess].init();
}

/* Process 4
 * A rectangular surface filled with varying sizes of Element 1.
 * Draw a line from the centers of Elements that are touching.
 * Set the value of the shortest possible line to black and the
 * longest to white, with varying grays representing values in between. 
 */

const P4_MAX_ELEMENTS = 100;
const P4_MIN_SIZE = 75;
const P4_MAX_SIZE = 150;

const P4_BG_VALUE = 255;

function initProcess4() {
  background(P4_BG_VALUE);
  elements = [];
  for (let i = 0; i < P4_MAX_ELEMENTS; i++) {
    elements.push(mkE1(random(width), random(height), random(P4_MIN_SIZE, P4_MAX_SIZE), p5.Vector.random2D()));
  }
}

function drawProcess4() {
  elements.forEach(interact((ea, eb) => {
    const maxPossDist = ea.r + eb.r;
    const currentDist = p5.Vector.dist(ea.pos, eb.pos);
    stroke(map(currentDist, 0, maxPossDist, 0, 255), 32);
    line(ea.x, ea.y, eb.x, eb.y);
  }, true));
}

/* Process 5
 * A rectangular surface filled with varying sizes of Element 1. Draw the
 * perimeter of each Element as a black line and the center as a white dot.
 * Draw a gray line from the centers of Elements that are touching. 
 */

const P5_MAX_ELEMENTS = 120;
const P5_MIN_SIZE = 75;
const P5_MAX_SIZE = 150;

const P5_BG_VALUE = 0;

function initProcess5() {
  background(P5_BG_VALUE);
  elements = [];
  for (let i = 0; i < P5_MAX_ELEMENTS; i++) {
    elements.push(mkE1(random(width), random(height), random(P5_MIN_SIZE, P5_MAX_SIZE), p5.Vector.random2D()));
  }
}

function drawProcess5() {
  elements.forEach(interact((ea, eb) => {
    stroke(128, 16);
    line(ea.x, ea.y, eb.x, eb.y);
  }, true));
  elements.forEach(e => {
    noFill(); stroke(0, 32);
    ellipse(e.x, e.y, e.d, e.d);

    fill(255); noStroke();
    ellipse(e.x, e.y, 1, 1);
  });
}

/* Process 6
 * Position three large circles on a rectangular surface. Set the center of
 * each circle as the origin for a large group of Element 1. When an Element
 * moves beyond the edge of its circle, return to the origin. Draw a line from
 * the centers of Elements that are touching. Set the value of the shortest
 * possible line to black and the longest to white, with varying grays
 * representing values in between.
 */

const P6_MAX_ELEMENTS = 100;
const P6_MIN_SIZE = 50;
const P6_MAX_SIZE = 100;
const P6_MIN_SPAWN_CUTOFF = 200;
const P6_MAX_SPAWN_CUTOFF = 320;

const P6_BG_VALUE = 255;

var p6_spawns;

function initProcess6() {
  background(P6_BG_VALUE);
  elements = [];
  p6_spawns = [
    [
      createVector(floor(random(width * 0.3, width * 0.4)), floor(random(height * 0.3, height * 0.4))),
      random(P6_MIN_SPAWN_CUTOFF, P6_MAX_SPAWN_CUTOFF)
    ], [
      createVector(floor(random(width * 0.6, width * 0.7)), floor(random(height * 0.3, height * 0.4))),
      random(P6_MIN_SPAWN_CUTOFF, P6_MAX_SPAWN_CUTOFF)
    ], [
      createVector(floor(random(width * 0.45, width * 0.55)), floor(random(height * 0.6, height * 0.7))),
      random(P6_MIN_SPAWN_CUTOFF, P6_MAX_SPAWN_CUTOFF)
    ]
  ];
  p6_spawnElems();
}

function drawProcess6() {
  elements.forEach(e => {
    if (p5.Vector.dist(e.pos, e.spawnPos) > e.spawnCutoff) {
      e.pos = e.spawnPos.copy();
    }
  });
  elements.forEach(interact((ea, eb) => {
    const maxPossDist = ea.r + eb.r;
    const currentDist = p5.Vector.dist(ea.pos, eb.pos);
    stroke(map(currentDist, 0, maxPossDist, 0, 255), 32);
    line(ea.x, ea.y, eb.x, eb.y);
  }, true));
  p6_spawnElems();
}

function p6_spawnElems() {
  for (const [spawnPoint, spawnCutoff] of p6_spawns) {
    if (elements.length < P6_MAX_ELEMENTS) {
      const e = mkE1(spawnPoint.x, spawnPoint.y, random(P6_MIN_SIZE, P6_MAX_SIZE), p5.Vector.random2D());
      e.spawnPos = spawnPoint;
      e.spawnCutoff = spawnCutoff;
      elements.push(e);
    }
  }
}

/* Process 7
 * A rectangular surface filled with varying sizes of Element 1. Draw a line
 * from the centers of Elements that are touching. Set the value of the
 * shortest possible line to white and the longest to black, with varying
 * grays representing values in between. Draw the perimeter of each Element
 * as a black line and the center as a white dot. 
 */

const P7_MAX_ELEMENTS = 100;
const P7_MIN_SIZE = 75;
const P7_MAX_SIZE = 150;

const P7_BG_VALUE = 0;

function initProcess7() {
  background(P7_BG_VALUE);
  elements = [];
  for (let i = 0; i < P7_MAX_ELEMENTS; i++) {
    elements.push(mkE1(random(width), random(height), random(P7_MIN_SIZE, P7_MAX_SIZE), p5.Vector.random2D()));
  }
}

function drawProcess7() {
  elements.forEach(interact((ea, eb) => {
    const maxPossDist = ea.r + eb.r;
    const currentDist = p5.Vector.dist(ea.pos, eb.pos);
    stroke(map(currentDist, 0, maxPossDist, 255, 0), 16);
    line(ea.x, ea.y, eb.x, eb.y);
  }, true));
  elements.forEach(e => {
    noFill(); stroke(0, 32);
    ellipse(e.x, e.y, e.d, e.d);

    fill(255); noStroke();
    ellipse(e.x, e.y, 1, 1);
  });
}

/* Process 8
 * A rectangular surface densely filled with instances of Element 2,
 * each with a different size, speed, and direction. Display the
 * intersections by drawing a circle at each point of contact.
 * Set the size of each circle relative to the distance between
 * the centers of the overlapping Elements. Draw the smallest
 * possible circle as black and largest as white, with varying
 * grays representing sizes in between.
 */

const P8_MAX_ELEMENTS = 25;
const P8_MIN_SIZE = 75;
const P8_MAX_SIZE = 150;

const P8_BG_VALUE = 255;

var p8_fadein;

function initProcess8() {
  background(P8_BG_VALUE);
  elements = [];
  for (let i = 0; i < P8_MAX_ELEMENTS; i++) {
    elements.push(mkE2(random(width), random(height), random(P8_MIN_SIZE, P8_MAX_SIZE), p5.Vector.random2D()));
  }
  p8_fadein = 0;
}

function drawProcess8() {
  noStroke();
  elements.forEach(interact((ea, eb) => {
    const pts = circleIntersections(ea.x, ea.y, ea.r, eb.x, eb.y, eb.r);
    if (pts.length === 0) return;
    const maxPossDist = ea.r + eb.r;
    const currentDist = p5.Vector.dist(ea.pos, eb.pos);
    const size = map(currentDist, 0, maxPossDist, 0, maxPossDist / 2); 
    const value = map(size, 0, maxPossDist / 2, 0, 255); 
    fill(value, p8_fadein);
    for (const [x, y] of pts) {
      ellipse(x, y, size, size);
    }
  }, true));
  if (p8_fadein < 255) p8_fadein += 12;
}

/* Process 9
 * Position three large circles on a rectangular surface. Set the center
 * of each circle as the origin for a large group of Element 2. When an
 * Element moves beyond the edge of its circle, return to the origin.
 * Display the intersections by drawing a circle at each point of contact.
 * Set the size of each circle relative to the distance between the centers
 * of the overlapping Elements. Draw the smallest possible circle as white
 * and largest as black, with varying grays representing sizes in between.
 */

const P9_MAX_ELEMENTS = 25;
const P9_MIN_SIZE = 50;
const P9_MAX_SIZE = 100;
const P9_MIN_SPAWN_CUTOFF = 240;
const P9_MAX_SPAWN_CUTOFF = 320;

const P9_BG_VALUE = 0;

var p9_spawns;
var p9_fadein;

function initProcess9() {
  background(P9_BG_VALUE);
  elements = [];
  p9_spawns = [
    [
      createVector(floor(random(width * 0.3, width * 0.4)), floor(random(height * 0.3, height * 0.4))),
      random(P9_MIN_SPAWN_CUTOFF, P9_MAX_SPAWN_CUTOFF)
    ], [
      createVector(floor(random(width * 0.6, width * 0.7)), floor(random(height * 0.3, height * 0.4))),
      random(P9_MIN_SPAWN_CUTOFF, P9_MAX_SPAWN_CUTOFF)
    ], [
      createVector(floor(random(width * 0.45, width * 0.55)), floor(random(height * 0.6, height * 0.7))),
      random(P9_MIN_SPAWN_CUTOFF, P9_MAX_SPAWN_CUTOFF)
    ]
  ];
  p9_spawnElems();
  p9_fadein = 0;
}

function drawProcess9() {
  noStroke();
  elements.forEach(e => {
    if (p5.Vector.dist(e.pos, e.spawnPos) > e.spawnCutoff) {
      e.pos = e.spawnPos.copy();
    }
  });
  elements.forEach(interact((ea, eb) => {
    const pts = circleIntersections(ea.x, ea.y, ea.r, eb.x, eb.y, eb.r);
    if (pts.length === 0) return;
    const maxPossDist = ea.r + eb.r;
    const currentDist = p5.Vector.dist(ea.pos, eb.pos);
    const size = map(currentDist, 0, maxPossDist, 0, maxPossDist / 2); 
    const value = map(size, 0, maxPossDist / 2, 255, 0);
    fill(value, p9_fadein);
    for (const [x, y] of pts) {
      ellipse(x, y, size, size);
    }
  }, true));
  p9_spawnElems();
  if (p9_fadein < 255) p9_fadein += 12;
}

function p9_spawnElems() {
  for (const [spawnPoint, spawnCutoff] of p9_spawns) {
    if (elements.length < P9_MAX_ELEMENTS) {
      const e = mkE1(spawnPoint.x, spawnPoint.y, random(P9_MIN_SIZE, P9_MAX_SIZE), p5.Vector.random2D());
      e.spawnPos = spawnPoint;
      e.spawnCutoff = spawnCutoff;
      elements.push(e);
    }
  }
}

/* Process 12
 * A rectangular surface filled with instances of Element 3, each with a
 * different size and gray value. Draw a dot at the center of each line.
 * Draw a quadrilateral connecting the endpoints of each pair of Elements
 * that are touching. Increase the opacity of the dot and quadrilateral
 * while the Elements are touching and decrease while they are not.
 */

const P12_MAX_ELEMENTS = 100;
const P12_MIN_SIZE = 30;
const P12_MAX_SIZE = 70;

const P12_BG_VALUE = 255;

function initProcess12() {
  background(P12_BG_VALUE);
  elements = [];
  for (let i = 0; i < P12_MAX_ELEMENTS; i++) {
    const e = mkE3(random(width), random(height), random(P12_MIN_SIZE, P12_MAX_SIZE), p5.Vector.random2D());
    e.value = floor(random(256));
    e.opacity = 0;
    elements.push(e);
  }
}

function drawProcess12() {
  noStroke();
  elements.forEach((e, i, es) => {
    e.opacity =
      es.some(overlaps(e)) ?
      min(e.opacity + 0.5, 255) :
      max(e.opacity - 0.5, 0);
    fill(e.value, e.opacity);
    ellipse(e.x, e.y, 1, 1);
  });
  elements.forEach(interact((ea, eb) => {
    const value = (ea.value + eb.value) / 2;
    const opacity = (ea.opacity + eb.opacity) / 2;
    fill(value, opacity);
    shapeFromPoints(ea.head, ea.tail, eb.head, eb.tail);
  }, true));
}

/* Process 14
 * A rectangular surface filled with instances of Element 4, each with
 * a different size and direction. Display the intersections by drawing
 * a circle at each point of contact. Set the size of each circle relative
 * to the distance between the centers of the overlapping Elements.
 * Draw the smallest possible circle as white and the largest as black,
 * with varying grays representing sizes in between.
 */

const P14_MAX_ELEMENTS = 25;
const P14_MIN_SIZE = 75;
const P14_MAX_SIZE = 150;

const P14_BG_VALUE = 0;

var p14_fadein = 0;

function initProcess14() {
  background(P14_BG_VALUE);
  elements = [];
  for (let i = 0; i < P14_MAX_ELEMENTS; i++) {
    elements.push(mkE4(random(width), random(height), random(P14_MIN_SIZE, P14_MAX_SIZE), p5.Vector.random2D()));
  }
  p14_fadein = 0;
}

function drawProcess14() {
  noStroke();
  elements.forEach(interact((ea, eb) => {
    const pts = circleIntersections(ea.x, ea.y, ea.r, eb.x, eb.y, eb.r);
    if (pts.length === 0) return;
    const maxPossDist = ea.r + eb.r;
    const currentDist = p5.Vector.dist(ea.pos, eb.pos);
    const size = map(currentDist, 0, maxPossDist, 0, maxPossDist / 2); 
    const value = map(size, 0, maxPossDist / 2, 255, 0); 
    fill(value, p14_fadein);
    for (const [x, y] of pts) {
      ellipse(x, y, size, size);
    }
  }, true));
  if (p14_fadein < 255) p14_fadein += 12;
}

/* Process 17
 * A rectangular surface filled with instances of Element 5, each with
 * a different size and gray value. Draw a transparent circle at the midpoint
 * of each Element. Increase a circle?s size and opacity while its Element is
 * touching another Element and decrease while it is not.
 */

const P17_MAX_ELEMENTS = 100;
const P17_MIN_SIZE = 30;
const P17_MAX_SIZE = 80;

const P17_BG_VALUE = 0;

function initProcess17() {
  background(P17_BG_VALUE);
  elements = [];
  for (let i = 0; i < P17_MAX_ELEMENTS; i++) {
    const e = mkE5(random(width), random(height), random(P17_MIN_SIZE, P17_MAX_SIZE), p5.Vector.random2D());
    e.value = floor(random(256));
    e.opacity = 0;
    e.size = 1;
    elements.push(e);
  }
}

function drawProcess17() {
  noStroke();
  elements.forEach((e, i, es) => {
    e.opacity =
      es.some(overlaps(e)) ?
      min(e.opacity + 0.5, 255) :
      max(e.opacity - 0.5, 0);
    e.size =
      es.some(overlaps(e)) ?
      min(e.size + 0.5, e.l) :
      max(e.size - 0.5, 1);
    fill(e.value, e.opacity);
    ellipse(e.x, e.y, e.size, e.size);
  });
}

/* Process 18
 * A rectangular surface filled with instances of Element 5, each with a
 * different size and gray value. Draw a quadrilateral connecting the
 * endpoints of each pair of Elements that are touching. Increase the 
 * opacity of the quadrilateral while the Elements are touching and
 * decrease while they are not.
 */

const P18_MAX_ELEMENTS = 80;
const P18_MIN_SIZE = 50;
const P18_MAX_SIZE = 100;

const P18_BG_VALUE = 255;

function initProcess18() {
  background(P12_BG_VALUE);
  elements = [];
  for (let i = 0; i < P18_MAX_ELEMENTS; i++) {
    const e = mkE5(random(width), random(height), random(P18_MIN_SIZE, P18_MAX_SIZE), p5.Vector.random2D());
    e.value = floor(random(256));
    e.opacity = 0;
    elements.push(e);
  }
}

function drawProcess18() {
  noStroke();
  elements.forEach((e, i, es) => {
    e.opacity =
      es.some(overlaps(e)) ?
      min(e.opacity + 0.1, 255) :
      max(e.opacity - 0.5, 0);
    fill(e.value, e.opacity);
    ellipse(e.x, e.y, 1, 1);
  });
  elements.forEach(interact((ea, eb) => {
    const value = (ea.value + eb.value) / 2;
    const opacity = (ea.opacity + eb.opacity) / 2;
    fill(value, opacity);
    shapeFromPoints(ea.head, ea.tail, eb.head, eb.tail);
  }, true));
}

/* Some helper functions */

/* Draws the forms of elements directly for debugging purposes. */
function drawDebugForm(e) {
  switch (e.form) {
    case 'F1':
      ellipse(e.x, e.y, e.d, e.d);
      line(e.x, e.y, e.x + e.dx / e.dir.mag() * e.r, e.y + e.dy / e.dir.mag() * e.r);
      break;
    case 'F2':
      line(e.hx, e.hy, e.tx, e.ty);
      ellipse(e.x, e.y, 8, 8);
      ellipse(e.hx, e.hy, 5, 5);
      break;
  }
}

/* Draw a proper shape from an array of 2D Vectors. */
function shapeFromPoints(...pts) {
  if (pts.length < 1) return;
  
  // Get point with leftmost x-coordinate
  const lpt = pts.reduce((p1, p2) => p1.x < p2.x ? p1 : p2);
  
  // Order points based on slope from `lpt`, then proximity.
  // (Note: meaning of proximity depends on value of slope.)
  // `lpt` gets put last.
  const slope = p => (p.y - lpt.y) / (p.x - lpt.x);
  const prox = p => p.y === lpt.y ? p.x : -p.y;
  pts.sort((p1, p2) => {
    const s1 = slope(p1);
    const s2 = slope(p2);
    if (Number.isNaN(s1)) return -1;
    if (Number.isNaN(s2)) return 1;
    if (s1 === s2) {
      if (p1.y === p2.y) return p1.x - p2.x;
      return p2.y - p1.y;
    }
    return s1 - s2;
  });
  
  beginShape();
  for (const p of pts) {
    vertex(p.x, p.y);
  }
  endShape();
}

/* Find intersection points of two circles. Taken from Stack Overflow.
 * https://stackoverflow.com/questions/12219802/a-javascript-function-that-returns-the-x-y-points-of-intersection-between-two-ci
 */
function circleIntersections(x0, y0, r0, x1, y1, r1) {
  let a, dx, dy, d, h, rx, ry;
  let x2, y2;

  /* dx and dy are the vertical and horizontal distances between
   * the circle centers.
   */
  dx = x1 - x0;
  dy = y1 - y0;

  /* Determine the straight-line distance between the centers. */
  d = Math.sqrt((dy*dy) + (dx*dx));

  /* Check for solvability. */
  if (d > (r0 + r1)) {
      /* no solution. circles do not intersect. */
      return [];
  }
  if (d < Math.abs(r0 - r1)) {
      /* no solution. one circle is contained in the other */
      return [];
  }

  /* 'point 2' is the point where the line through the circle
   * intersection points crosses the line between the circle
   * centers.  
   */

  /* Determine the distance from point 0 to point 2. */
  a = ((r0*r0) - (r1*r1) + (d*d)) / (2.0 * d) ;

  /* Determine the coordinates of point 2. */
  x2 = x0 + (dx * a/d);
  y2 = y0 + (dy * a/d);

  /* Determine the distance from point 2 to either of the
   * intersection points.
   */
  h = Math.sqrt((r0*r0) - (a*a));

  /* Now determine the offsets of the intersection points from
   * point 2.
   */
  rx = -dy * (h/d);
  ry = dx * (h/d);

  /* Determine the absolute intersection points. */
  let xi = x2 + rx;
  let xi_prime = x2 - rx;
  let yi = y2 + ry;
  let yi_prime = y2 - ry;

  return [[xi, yi], [xi_prime, yi_prime]];
}
