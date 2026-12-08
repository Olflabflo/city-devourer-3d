import * as T from 'three';
// Geometry set before WP-08, kept only for the before/after mockup.
export const legacyShapes: Record<string, T.BufferGeometry> = {
  box: new T.BoxGeometry(),
  crown: new T.IcosahedronGeometry(1, 0), pole: new T.CylinderGeometry(.5, .5, 1, 7),
  wheel: new T.CylinderGeometry(.5, .5, 1, 10).rotateX(Math.PI / 2),
  cone: new T.ConeGeometry(.5, 1, 9),
  pyramid: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  gem: new T.OctahedronGeometry(.5),
  ring: new T.TorusGeometry(.39, .11, 6, 32).rotateX(-Math.PI / 2),
  sphere: new T.SphereGeometry(.5, 10, 6),
  hull: new T.CylinderGeometry(.57, .38, 1, 6).rotateY(Math.PI / 6),
};
