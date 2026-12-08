import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Shared render look for the game and the mockup gallery: tone mapping, soft shadows, studio reflections. */
export function applyLook(renderer: T.WebGLRenderer, scene: T.Scene, highQuality: boolean) {
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.type = highQuality ? T.PCFSoftShadowMap : T.PCFShadowMap;
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .38;
  pmrem.dispose();
}
