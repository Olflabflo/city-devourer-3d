import * as T from 'three';
import type { Landscape } from './landscapes.ts';
import { applyLook } from './look.ts';

const holeShader = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { time: { value: 0 }, boost: { value: 0 }, rimColor: { value: new T.Color(0xd9bd65) } },
  vertexShader: `varying vec2 at;
    void main(){ at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec2 at; uniform float time; uniform float boost; uniform vec3 rimColor;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      float r = length(at);
      float angle = atan(at.y, at.x);
      // Inside: a funnel that falls off into darkness, with faint spiral filaments drawn inwards.
      float swirl = angle * 3.0 + 7.5 * log(max(r, .04)) + time * 2.6;
      float arms = pow(.5 + .5 * sin(swirl), 5.0);
      float wall = smoothstep(.55, .99, r);
      vec3 inside = mix(vec3(.0), rimColor * .30, wall * wall) + rimColor * arms * wall * (.10 + .16 * boost);
      inside *= .55 + .45 * smoothstep(.0, .5, r);
      // The event horizon: a crisp glowing ring that pulses when something falls in.
      float rim = exp(-pow((r - 1.0) * 46.0, 2.0)) * (1.0 + .18 * sin(angle * 6.0 - time * 5.0) + boost * 1.2);
      // Outside: an accretion disc of spiralling light that thins out with distance.
      float disc = (1.0 - smoothstep(1.0, 1.62, r)) * step(1.0, r);
      float spiral = pow(.5 + .5 * sin(angle * 4.0 - 9.0 * log(r) + time * 3.4), 3.0);
      float sparkle = step(.985, hash(floor(vec2(angle * 18.0 - time * 3.0, r * 22.0))));
      float glow = disc * (.22 + .58 * spiral + .9 * sparkle) * (.55 + boost * .9);
      float shadow = (1.0 - smoothstep(1.0, 1.9, r)) * step(1.0, r) * .38;
      vec3 color = r < 1.0 ? inside : rimColor * glow * 1.6;
      color += rimColor * rim * 1.4 + vec3(1.0) * rim * .35;
      float alpha = r < 1.0 ? 1.0 : clamp(max(glow, shadow) + rim, 0.0, 1.0);
      gl_FragColor = vec4(color, alpha * (1.0 - smoothstep(2.1, 2.35, r)));
      #include <colorspace_fragment>
    }`,
});

export class View {
  readonly scene = new T.Scene();
  readonly camera = new T.PerspectiveCamera(36, innerWidth / innerHeight, .5, 380);
  readonly renderer: T.WebGLRenderer;
  readonly hole = new T.Mesh(new T.CircleGeometry(2.35, 96), holeShader);
  readonly shadows = !matchMedia('(any-pointer: coarse)').matches;
  private readonly focus = new T.Vector3();
  private readonly offset = new T.Vector3(.30, 1.49, .572);
  private readonly daylight = new T.HemisphereLight(0xe1ecf6, 0x777d87, 1.5);
  private readonly sunOffset = new T.Vector3(-35, 70, 39);
  private zoom = 28;
  private ratio = Math.min(devicePixelRatio, this.shadows ? 1.7 : 1.3);
  private sampleTime = 0;
  private frames = 0;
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
    this.scene.fog = new T.Fog(0x9ac5c8, 72, 195);
    this.scene.add(this.daylight);
    const light = new T.DirectionalLight(0xffe1b4, 2.4);
    light.position.copy(this.sunOffset);
    if (this.shadows) {
      light.castShadow = true;
      light.shadow.mapSize.set(2048, 2048);
      light.shadow.radius = 3;
      light.shadow.camera.left = light.shadow.camera.bottom = -31;
      light.shadow.camera.right = light.shadow.camera.top = 31;
      light.shadow.camera.far = 210;
      light.shadow.normalBias = .036;
    }
    this.scene.add(light, light.target);
    this.sun = light;
    this.hole.rotation.x = -Math.PI / 2;
    this.hole.position.y = .255;
    this.scene.add(this.hole);
    this.particleGeometry.setAttribute('position', new T.BufferAttribute(this.positions, 3).setUsage(T.DynamicDrawUsage));
    const cloud = new T.Points(this.particleGeometry, new T.PointsMaterial({ color: 0xffba6d, size: .26, transparent: true, opacity: .88, depthWrite: false }));
    cloud.frustumCulled = false;
    this.scene.add(cloud);
    container.append(this.renderer.domElement);
    addEventListener('resize', this.resize);
    this.resize();
  }

  private readonly sun: T.DirectionalLight;
  private readonly cursorRay = new T.Raycaster();
  private readonly groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);

  groundPoint(clientX: number, clientY: number, destination: T.Vector2) {
    const bounds = this.renderer.domElement.getBoundingClientRect();
    const cursor = new T.Vector2(
      (clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (clientY - bounds.top) / bounds.height * 2,
    );
    this.cursorRay.setFromCamera(cursor, this.camera);
    const point = this.cursorRay.ray.intersectPlane(this.groundPlane, new T.Vector3());
    if (!point) return false;
    destination.set(point.x, point.z);
    return true;
  }

  setWorld(world: Landscape) {
    (this.scene.background as T.Color).setHex(world.sky);
    (this.scene.fog as T.Fog).color.setHex(world.sky);
    holeShader.uniforms.rimColor.value.setHex(world.accent);
    const night = world.id === 'neon' || world.id === 'ring' || world.id === 'alien';
    this.daylight.color.setHex(night ? 0xaabdfa : 0xe2edf6);
    this.daylight.groundColor.setHex(night ? 0x826da0 : 0x85807c);
    this.daylight.intensity = night ? 1.55 : 1.48;
    this.sun.color.setHex(night ? 0xb7d5ff : world.id === 'sahara' || world.id === 'mars' ? 0xffd6a6 : 0xffe5c4);
    this.sun.intensity = night ? 1.6 : 2.35;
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
    const ease = 1 - Math.exp(-(menu ? 5 : 8) * dt);
    this.focus.x = T.MathUtils.lerp(this.focus.x, menu ? -10 : x, ease);
    this.focus.z = T.MathUtils.lerp(this.focus.z, menu ? 0 : z, ease);
    const portrait = this.camera.aspect < .85;
    this.zoom = T.MathUtils.lerp(this.zoom, (menu ? (portrait ? 37 : 42) : 19 + radius * 3.45) * (portrait ? 1.23 : 1), 1 - Math.exp(-5 * dt));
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
      const size = 26 + radius * 1.75;
      const shadowCamera = this.sun.shadow.camera;
      shadowCamera.left = shadowCamera.bottom = -size;
      shadowCamera.right = shadowCamera.top = size;
      shadowCamera.updateProjectionMatrix();
      this.sun.target.position.copy(this.focus);
      this.sun.position.copy(this.focus).add(this.sunOffset);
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

