import * as T from 'three';
import { applyLook } from './look.ts';

const holeShader = new T.ShaderMaterial({
  uniforms: { time: { value: 0 }, boost: { value: 0 }, tint: { value: new T.Color(0xc2ff27) } },
  vertexShader: `varying vec2 at;
    void main(){ at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec2 at; uniform float time; uniform float boost; uniform vec3 tint;
    void main() {
      float r = length(at);
      float angle = atan(at.y, at.x);
      float spiral = angle * 7.0 - 18.0 * log(max(r, .08)) + time * 2.8;
      float filaments = pow(.5 + .5 * sin(spiral), 6.0);
      float inner = smoothstep(.14,.84,r) * (1.0 - smoothstep(.85,.98,r));
      float rim = smoothstep(.87,.982,r) * (.6 + .4 * sin(angle * 11.0 - time * 4.0));
      float outline = smoothstep(.968,.988,r);
      vec3 col = vec3(.002,.003,.012) + tint * filaments * inner * (.22 + .12 * boost);
      col += tint * (.65 * rim + outline * .48);
      col += vec3(.55,.65,.85) * outline * rim * .64;
      gl_FragColor = vec4(col,1.0);
      #include <colorspace_fragment>
    }`,
});

export class View {
  readonly scene = new T.Scene();
  readonly camera = new T.PerspectiveCamera(42, innerWidth / innerHeight, .5, 380);
  readonly renderer: T.WebGLRenderer;
  readonly hole = new T.Mesh(new T.CircleGeometry(1, 72), holeShader);
  readonly shadows = !matchMedia('(any-pointer: coarse)').matches;
  private readonly focus = new T.Vector3();
  private readonly offset = new T.Vector3(.41, .93, .78);
  private zoom = 28;
  private ratio = Math.min(devicePixelRatio, this.shadows ? 1.7 : 1.3);
  private sampleTime = 0;
  private frames = 0;
  private readonly sparks = new T.PointsMaterial({
    color: 0xc2ff27, size: .28, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending,
  });
  private readonly particleGeometry = new T.BufferGeometry();
  private readonly positions = new Float32Array(240 * 3);
  private readonly particles = Array.from({ length: 240 }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }));
  private particleIndex = 0;

  constructor(container: HTMLElement) {
    this.renderer = new T.WebGLRenderer({ antialias: this.shadows, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.shadowMap.enabled = this.shadows;
    applyLook(this.renderer, this.scene, this.shadows);
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.background = new T.Color(0x9ac5c8);
    this.scene.fog = new T.Fog(0x9ac5c8, 90, 245);
    this.scene.add(new T.HemisphereLight(0xf1f6ff, 0x7d8eaa, 1.15));
    const light = new T.DirectionalLight(0xffebce, 2.35);
    light.position.set(-45, 85, 35);
    if (this.shadows) {
      light.castShadow = true;
      light.shadow.mapSize.set(2048, 2048);
      light.shadow.radius = 3;
      light.shadow.camera.left = light.shadow.camera.bottom = -49;
      light.shadow.camera.right = light.shadow.camera.top = 49;
      light.shadow.camera.far = 210;
      light.shadow.normalBias = .08;
    }
    const fill = new T.DirectionalLight(0xa3c8ff, .65);
    fill.position.set(28, 12, -37);
    this.scene.add(light, light.target, fill);
    this.sun = light;
    this.hole.rotation.x = -Math.PI / 2;
    this.hole.position.y = .225;
    this.scene.add(this.hole);
    this.particleGeometry.setAttribute('position', new T.BufferAttribute(this.positions, 3).setUsage(T.DynamicDrawUsage));
    const cloud = new T.Points(this.particleGeometry, this.sparks);
    cloud.frustumCulled = false;
    this.scene.add(cloud);
    container.append(this.renderer.domElement);
    addEventListener('resize', this.resize);
    this.resize();
  }

  private readonly sun: T.DirectionalLight;

  setAtmosphere(color: number, accent: number) {
    holeShader.uniforms.tint.value.setHex(accent);
    this.sparks.color.setHex(accent);
    (this.scene.background as T.Color).setHex(color);
    (this.scene.fog as T.Fog).color.setHex(color);
    this.renderer.shadowMap.needsUpdate = true;
  }
  private resize = () => {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(innerWidth, innerHeight);
  };

  burst(x: number, z: number, large: boolean) {
    for (let i = 0; i < (large ? 24 : 9); i++) {
      const p = this.particles[this.particleIndex++ % this.particles.length];
      const a = Math.random() * Math.PI * 2;
      const v = 1 + Math.random() * (large ? 8 : 4);
      Object.assign(p, { x, y: .43, z, vx: Math.cos(a) * v, vy: 1.5 + Math.random() * 4, vz: Math.sin(a) * v, life: .3 + Math.random() * .55 });
    }
  }

  reset() {
    for (const p of this.particles) p.life = 0;
    this.focus.set(0, 0, 0);
    this.zoom = 25;
  }

  render(x: number, z: number, radius: number, time: number, dt: number, menu: boolean, shake: number, boost: number) {
    const ease = 1 - Math.exp(-5 * dt);
    this.focus.x = T.MathUtils.lerp(this.focus.x, menu ? -10 : x, ease);
    this.focus.z = T.MathUtils.lerp(this.focus.z, menu ? 0 : z, ease);
    const portrait = this.camera.aspect < .85;
    this.zoom = T.MathUtils.lerp(this.zoom, (menu ? (portrait ? 37 : 42) : 19 + radius * 3.45) * (portrait ? 1.23 : 1), ease);
    this.camera.position.copy(this.focus).addScaledVector(this.offset, this.zoom);
    this.camera.position.x += Math.sin(time * 49) * shake;
    this.camera.position.z += Math.cos(time * 53) * shake * .55;
    this.camera.lookAt(this.focus);
    this.hole.position.x = x;
    this.hole.position.z = z;
    this.hole.scale.setScalar(radius);
    holeShader.uniforms.time.value = time;
    holeShader.uniforms.boost.value = boost;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.life > 0) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vy -= 9 * dt;
      }
      this.positions[i * 3] = p.x;
      this.positions[i * 3 + 1] = p.life > 0 ? p.y : -100;
      this.positions[i * 3 + 2] = p.z;
    }
    this.particleGeometry.attributes.position.needsUpdate = true;
    if (this.shadows && (this.frames % 4 === 0)) {
      this.sun.target.position.copy(this.focus);
      this.sun.position.copy(this.focus).add(new T.Vector3(-45, 85, 35));
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.frames++;
    this.sampleTime += dt;
    if (this.sampleTime >= 2) {
      const fps = this.frames / this.sampleTime;
      const next = Math.max(.7, Math.min(devicePixelRatio, this.shadows ? 1.7 : 1.3, this.ratio + (fps < 42 ? -.15 : fps > 57 ? .08 : 0)));
      if (next !== this.ratio) {
        this.ratio = next;
        this.resize();
      }
      this.sampleTime = 0;
      this.frames = 0;
    }
    this.renderer.render(this.scene, this.camera);
  }
}

