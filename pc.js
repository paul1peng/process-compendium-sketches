/* Process Compendium Elements, Behaviors, and Forms
 * http://reas.com/compendium_text/
 * 
 * Originally coded in 2018; reworked for 2020.
 *
 * Contents
 * - Overview
 * - Elements  (001ELEM)
 * - Forms     (002FORM)
 * - Behaviors (003BHVR)
 *
 * Some JavaScript constructs to implement the Forms, Behaviors, and Elements
 * used in Casey Reas's Process Compendium. Casey Reas uses these to describe
 * Processes, which "[define] an environment for Elements and determines how
 * the relationships between Elements are visualized." These constructs
 * streamline the process of implementing Processes as software and also
 * allow programmers to create their own Forms, Behaviors, and Elements that
 * depart from those described in the original Process Compendium text.
 * 
 * This library works on top of p5.js (https://p5js.org/) and uses Ben Moren's
 * p5.collide2D library as well. Copy this file into your p5.js sketch folder
 * to use its constructs in your p5.js sketch.
 *
 * Forms
 * F1: Circle
 * F2: Line
 *
 * Behaviors
 * B1: Move in a straight line
 * B2: Constrain to surface
 * B3: Change direction while touching another Element
 * B4: Move away from an overlapping Element
 * B5: Enter from the opposite edge after moving off the surface
 * B6: Orient toward the direction of an Element that is touching
 * B7: Deviate from the current direction
 *
 * Elements
 * E1: F1 + B1 + B2 + B3 + B4
 * E2: F1 + B1 + B5
 * E3: F2 + B1 + B3 + B5
 * E4: F1 + B1 + B2 + B3
 * E5: F2 + B1 + B5 + B6 + B7
 *
 * One caveats about using this library: `overlaps` and several of the
 * provided Behaviors only support forms F1 and F2. If you create a new Form,
 * you'll also need to modify the bodies of these functions to support it.
 */

/* Constants for some of the provided Behaviors */
const B3_TURNSPEED = Math.PI / 180;
const B4_AWAYSPEED = 0.5;
const B6_TURNSPEED = Math.PI / 180;
const B7_WIGGLE = Math.PI / 120;

const B3 = mkB3(B3_TURNSPEED);
const B4 = mkB4(B4_AWAYSPEED);
const B6 = mkB6(B6_TURNSPEED);
const B7 = mkB7(B7_WIGGLE);

/*** Elements *** (001ELEM)
 *
 * Elements are objects with these properties:
 *   - form : String -- label for the Element's Form
 *   - pos : 2D Vector -- "central" position of the Element on a surface
 *   - dir : 2D Vector -- direction and speed the Element moves in
 *   - behaviors : Array of Behaviors -- how an Element changes over time
 *
 * Elements also have properties specific to the Element's Form. (For example:
 * a circle's radius and diameter, or a line's length and endpoints.)
 *
 * (Because Elements have the same properties of their underlying Forms, any
 * function that works on a Form also works on an Element, e.g. `overlaps`.)
 */

/* mkElement : ((...Args) => Form, Array of Behaviors) => (...Args) => Element
 *
 * `mkElement(mkForm, behaviors)(...args)` creates a new single Element with the
 * given Form and Behaviors. `mkForm` is applied to `args` to get this Form.
 * `mkElement(mkForm, behaviors)` creates a factory for Elements with that Form
 * and those Behaviors.
 */
function mkElement(mkForm, ...behaviors) {
  return function(...argsForm) {
    let elem = mkForm.apply(null, argsForm);
    elem.behaviors = behaviors;
    return elem;
  }
}

/* Factories for the original Process Compendium Elements. */
const mkE1 = mkElement(mkF1, B1, B2, B3, B4);
const mkE2 = mkElement(mkF1, B1, B5);
const mkE3 = mkElement(mkF2, B1, B3, B5);
const mkE4 = mkElement(mkF1, B1, B2, B3);
const mkE5 = mkElement(mkF2, B1, B5, B6, B7);

/* move : (Element, Number, Array of Elements) => Void
 *
 * Run every behavior of the given Element on that Element.
 */
function move(elem, index, elems) {
  elem.behaviors.forEach(b => b.call(null, elem, index, elems));
}

/*** Forms *** (002FORM)
 *
 * Forms are objects with these properties:
 *   - form : String -- label for the specific Form
 *   - pos : 2D Vector -- "central" position of the Element on a surface
 *   - dir : 2D Vector -- direction and speed the Element moves in
 *
 * Forms also have additional properties relevant to the specific Form.
 */

/* F1: Circle
 * 
 * mkF1(x, y, d, dir) => {
 *   d : Number -- diameter of the circle
 *   r : Number -- radius of the circle
 *   x : Number -- x-coordinate of center of the circle
 *   y : Number -- y-coordinate of center of the circle
 *   pos : 2D Vector -- center of the circle
 *   dx : Number -- change in x when the circle moves
 *   dy : Number -- change in y when the circle moves
 *   dir : 2D Vector -- direction and speed the circle moves in
 * }
 */
function mkF1(x, y, d, dir) {
  return {
    form: 'F1',
    pos: createVector(x, y),
    r: d / 2,
    dir: dir,
    get d() { return this.r * 2; },
    set d(nd) { this.r = nd / 2; },
    get x() { return this.pos.x; },
    set x(nx) { this.pos.x = nx; },
    get y() { return this.pos.y; },
    set y(ny) { this.pos.y = ny; },
    get dx() { return this.dir.x; },
    set dx(ndx) { this.dir.x = ndx; },
    get dy() { return this.dir.y; },
    set dy(ndy) { this.dir.y = ndy; }
  };
}

/* F2: Line
 *
 * mkF2(x, y, l, dir) {
 *   l : Number -- length of the line
 *   x : Number -- x-coordinate of the midpoint of the line
 *   y : Number -- y-coordinate of the midpoint of the line
 *   pos : 2D Vector -- midpoint of the line
 *   dx : Number -- change in x when the line moves
 *   dy : Number -- change in y when the line moves
 *   dir : 2D Vector -- direction and speed the line points and moves in
 *   hx : Number -- x-coordinate of the head of the line
 *   hy : Number -- y-coordinate of the head of the line
 *   head : 2D Vector -- head of the line
 *   tx : Number -- x-coordinate of the tail of the line
 *   ty : Number -- y-coordinate of the tail of the line
 *   tail : 2D Vector -- tail of the line
 * }
 */
function mkF2(x, y, l, dir) {
  return {
    form: 'F2',
    pos: createVector(x, y),
    l: l,
    dir: dir,
    get x() { return this.pos.x; },
    set x(nx) { this.pos.x = nx; },
    get y() { return this.pos.y; },
    set y(ny) { this.pos.y = ny; },
    get dx() { return this.dir.x; },
    set dx(ndx) { this.dir.x = ndx; },
    get dy() { return this.dir.y; },
    set dy(ndy) { this.dir.y = ndy; },
    get hx() { return this.pos.x + this.dir.x / this.dir.mag() * this.l / 2; },
		set hx(nx) { this.pos.x = nx - this.dir.x / this.dir.mag() * this.l / 2; },
		get hy() { return this.pos.y + this.dir.y / this.dir.mag() * this.l / 2; },
		set hy(ny) { this.pos.y = ny - this.dir.y / this.dir.mag() * this.l / 2; },
    get tx() { return this.pos.x - this.dir.x / this.dir.mag() * this.l / 2; },
		set tx(nx) { this.pos.x = nx + this.dir.x / this.dir.mag() * this.l / 2; },
		get ty() { return this.pos.y - this.dir.y / this.dir.mag() * this.l / 2; },
		set ty(ny) { this.pos.y = ny + this.dir.y / this.dir.mag() * this.l / 2; },
    get head() { return createVector(this.hx, this.hy); },
    set head(nhead) { this.hx = nhead.x; this.hy = nhead.y; },
    get tail() { return createVector(this.tx, this.ty); },
    set tail(ntail) { this.tx = ntail.x; this.ty = ntail.y; }
  };
}

/* overlaps : (Form, Form) => Boolean
 * overlaps : Form => Form => Boolean
 *
 * Detects collisions between Forms.
 * `overlaps(fa, fb)` and `overlaps(fa)(fb)` return true
 * if fb touches/overlaps fa, returning false otherwise.
 *
 * `overlaps(fa)` returns a function that takes in a Form and returns true
 * if that Form tocuhes/overlaps fa, returning false otherwise.
 */
function overlaps(fa, fb) {
  if (typeof fb === 'undefined') return fc => overlaps(fa, fc);
  if (fa === fb) return false;

  switch ([fa.form, fb.form].join(' ')) {
    case 'F1 F1':
      return collideCircleCircle(fa.x, fa.y, fa.d, fb.x, fb.y, fb.d);
    case 'F2 F2':
      return collideLineLine(fa.hx, fa.hy, fa.tx, fa.ty, fb.hx, fb.hy, fb.tx, fb.ty);
    case 'F1 F2':
      return collideLineCircle(fb.hx, fb.hy, fb.tx, fb.ty, fa.x, fa.y, fa.d);
    case 'F2 F1':
      return collideLineCircle(fa.hx, fa.hy, fa.tx, fa.ty, fb.x, fb.y, fb.d);
  }
}

/*** Behaviors ***
 *
 * Behaviors are functions with this type signature:
 *   (Element[, Number, Array of Elements]) => Void
 * They take in an Element and move it based on the specific Behavior.
 *
 * When the Behavior involves Element-to-Element interactions, it also
 * takes in a Number and an Array of Elements. This Array of Elements holds
 * every Element in given Element's Process, and the Number is the index of
 * the given Element in that Array.
 */

/* interact : ( (Element, Element, Number, Number, Array of Elements) => Void
 *            , Boolean ) => Behavior
 *
 * `interact(f, isSym)` creates a Behavior determining how its Element
 * interacts with overlapping Elements. `f` describes this interaction
 * and `isSym` describes if this interaction is symmetric or not.
 *
 * f(elem, otherElem, index, otherIndex, elems)
 *   elem : Element -- Element of the Behavior
 *   otherElem : Element -- Element that `elem` interacts with
 *   index : Number -- index of `elem` in `elems`
 *   otherIndex : Number -- index of `otherElem` in `elems`
 *   elems : Array of Elements -- array of every Element in the Process
 *
 * `interact(f, true)` assumes `f` is symmetric and runs it on all unordered
 * pairs of Elements in the Process. `interact(f, false)` assumes `f` is not
 * symmetric and runs it on all ordered pairs of Elements in the Process.
 * When the 2nd argument is not provided it defaults to `false`.
 *
 * Interact can also be used on the visualization end of Processes to draw
 * interactions between overlapping elements. (E.g., drawing a line between
 * the centers of Elements of Form F1.)
 */
function interact(f, symmetric = false) {
  return (elem, index, elems) => {
    const indexLimit = symmetric ? index : elems.length;
    for (let otherIndex = 0; otherIndex < indexLimit; otherIndex++) {
      const otherElem = elems[otherIndex];
      if (overlaps(elem, otherElem)) {
        f(elem, otherElem, index, otherIndex, elems);
      }
    }
  }
}

/* interactAll : ( (Element, Element, Number, Number, Array of Elements) => Void
 *               , Boolean ) => Behavior
 *
 * `interactAll` is like `interact` except it runs on all unique pairs
 * of Elements in the Process, not just overlapping ones.
 */
function interactAll(f, symmetric = false) {
  return (elem, index, elems) => {
    const indexLimit = symmetric ? index : elems.length;
    for (let otherIndex = 0; otherIndex < indexLimit; otherIndex++) {
      const otherElem = elems[otherIndex];
      if (index !== otherIndex) {
        f(elem, otherElem, index, otherIndex, elems);
      }
    }
  }
}

/* B1: Move in a straight line. */
function B1(elem) {
  elem.pos.add(elem.dir);
}

/* B2: Constrain to surface. */
function B2(elem) {
  elem.x = constrain(elem.x, 0, width);
  elem.y = constrain(elem.y, 0, height);
  /*
  switch (elem.form) {
    case 'F1':
      elem.x = constrain(elem.x, elem.r, width - 1 - elem.r);
      elem.y = constrain(elem.y, elem.r, height - 1 - elem.r);
      break;

    case 'F2':
      // FIXME: this code does not properly constrain a line that's longer
      // than the height or width of the surface. How do we deal with this?
      elem.hx = constrain(elem.hx, 0, width - 1);
      elem.hy = constrain(elem.hy, 0, height - 1);
      elem.tx = constrain(elem.tx, 0, width - 1);
      elem.ty = constrain(elem.ty, 0, height - 1);
      break;
  }
  */
}

/* B3: Change direction while touching another Element.
 *
 * `mkB3(turnSpeed)` creates a B3 Behavior that turns the Element
 * `turnSpeed` radians per frame while touching another Element.
 */
function mkB3(turnSpeed) {
  return (elem, index, elems) => {
    const am = _angleMode;
    angleMode(RADIANS);
    if (elems.some(overlaps(elem))) elem.dir.rotate(turnSpeed);
    angleMode(am);
  }
}

/* B4: Move away from an overlapping Element.
 *
 * `mkB4(awaySpeed)` creates a B4 Behavior that moves the Element
 * away from overlapping Elements. `awaySpeed` is a ratio determining
 * how much an Element moves away from an overlapping Element by
 * relative to the Element's current speed.
 */
function mkB4(awaySpeed) {
  return interact((elem, otherElem) => {
    const awayMag = elem.dir.mag() * awaySpeed;
    const awayDir = p5.Vector.sub(elem.pos, otherElem.pos).setMag(awayMag);
    elem.pos.add(awayDir);
  });
}

/* B5: Enter from opposite edge after moving off the surface. */
function B5(elem) {
  switch (elem.form) {
    case 'F1':
      if (elem.x + elem.r < 0) {
        elem.x = width - (elem.x % width);
      } else if (width <= elem.x - elem.r) {
        elem.x = -(elem.x % width);
      }
      if (elem.y + elem.r < 0) {
        elem.y = height - (elem.y % height);
      } else if (height <= elem.y - elem.r) {
        elem.y = -(elem.y % height);
      }
      break;

    case 'F2':
      const getWidth = () => width;
      const getHeight = () => height;

      const wrap = (lowLabel, highLabel, getCap) => {
        if (elem[highLabel] < 0) elem[lowLabel] = getCap();
        else if (getCap() <= elem[lowLabel]) elem[highLabel] = 0;
      };

      if (elem.hx < elem.tx) wrap('hx', 'tx', getWidth);
      else wrap('tx', 'hx', getWidth);
      if (elem.hy < elem.ty) wrap('hy', 'ty', getHeight);
      else wrap('ty', 'hy', getHeight);
      break;
  }
}

/* B6: Orient toward the direction of an Element that is touching.
 *
 * `mkB6(turnSpeed)` creates a B6 Behavior that turns the Element
 * to move towards the Elements it's touching.
 * It turns at `turnSpeed` radians per frame.
 */
function mkB6(turnSpeed) {
  const B6inner = interact((elem, otherElem) => {
    const towardsDir = p5.Vector.sub(otherElem.pos, elem.pos);
    const angleBetweenDirs = elem.dir.angleBetween(towardsDir);
    const overlappingOnTheRight =
      elem.dir.dot(towardsDir.rotate(Math.PI / 2)) <= 0;

    if (overlappingOnTheRight) {
      elem.dir.rotate(min(angleBetweenDirs, turnSpeed));
    } else {
      elem.dir.rotate(max(-angleBetweenDirs, -turnSpeed));
    }
  });

  return (elem, index, elems) => {
    const am = _angleMode;
    angleMode(RADIANS);
    B6inner(elem, index, elems);
    angleMode(am);
  };
}

/* B7: Deviate from the current direction.
 *
 * `mkB7(wiggle)` creates a B7 Behavior that changes the Element's direction
 * every frame by at most `wiggle` radians on either side.
 */
function mkB7(wiggle) {
  return elem => {
    const am = _angleMode;
    angleMode(RADIANS);
    elem.dir.rotate(random(-wiggle, wiggle));
    angleMode(am);
  }
}
