import { MeshStandardMaterial } from 'three';
import type { Landscape } from './landscapes.ts';

type Surface = 'road' | 'water' | 'stone' | 'soil' | 'ice' | 'deck' | 'hall' | 'object' | 'facade';

export function landscapeSurface(world: Landscape): Surface {
  if (world.id === 'harbor' || world.id === 'neon') return 'road';
  if (world.group === 'Wasser' || world.id === 'viking') return 'water';
  if (world.id === 'arctic') return 'ice';
  if (world.group === 'Geschichte') return 'stone';
  if (world.id === 'toys' || world.id === 'desk' || world.id === 'bench') return 'hall';
  if (world.id === 'ring' || world.id === 'orbit' || world.id === 'moon') return 'deck';
  return 'soil';
}

const patterns: Record<Surface, string> = {
  road: `
    float damp = smoothstep(.46, .72, broad * .76 + surfaceNoise(p * .48) * .24);
    float wear = surfaceNoise(vec2(p.x * 2.4, p.y * .63));
    diffuseColor.rgb *= .98 + .17 * (wear - .5) - .23 * damp;
    float sheen = smoothstep(.66,.77, broad * .75 + surfaceNoise(p * vec2(.63,1.7)) * .25);
    diffuseColor.rgb += damp * vec3(.019,.027,.035) + sheen * vec3(.024,.033,.048);
    diffuseColor.rgb *= .96 + .10 * grain;
  `,
  water: `
    float swell = sin(p.x * .67 + p.y * .98 - surfaceTime * 1.8 + broad * 3.0);
    float ripples = pow(.5 + .5 * sin(p.y * 4.6 + p.x * 1.35 + swell * 1.37 + surfaceTime * 2.1), 8.0);
    diffuseColor.rgb *= .86 + .22 * broad + .16 * swell;
    diffuseColor.rgb += vec3(.15,.27,.25) * .32 * ripples * (.22 + .78 * surfaceNoise(p * .32));
  `,
  stone: `
    float joints = mortar(p, vec2(1.15,.8));
    diffuseColor.rgb *= .91 + .24 * broad - .16 * joints;
  `,
  soil: `
    float contour = surfaceNoise(p * .18 + vec2(4.,2.));
    float sediment = surfaceNoise(vec2(p.x * 1.18,p.y * 2.25) + contour);
    diffuseColor.rgb *= .78 + .28 * broad + .16 * sediment;
  `,
  ice: `
    float veins = 1. - smoothstep(.013,.055, abs(surfaceNoise(p * .42) - .5));
    diffuseColor.rgb = diffuseColor.rgb * (.83 + .26 * broad) + veins * vec3(.068,.092,.102);
  `,
  deck: `
    float joints = mortar(p, vec2(3.4,1.65));
    diffuseColor.rgb *= .92 + .23 * broad - .26 * joints;
  `,
  hall: `
    float woodGrain = surfaceNoise(vec2(p.x * .56,p.y * 11.));
    float joints = mortar(p, vec2(5.5,.92));
    diffuseColor.rgb *= .86 + .22 * broad + .12 * woodGrain - .16 * joints;
  `,
  object: `
    diffuseColor.rgb *= .93 + .13 * broad + .07 * grain;
  `,
  facade: `
    float wall = 1. - smoothstep(.25,.76,abs(surfaceNormal.y));
    float joints = mortar(p, vec2(.73,.34));
    diffuseColor.rgb *= .89 + .20 * broad + .08 * grain;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .61 + .024, joints * wall * .66);
  `,
};

export function surfaceMaterial(surface: Surface, color = 0xffffff, time = { value: 0 }) {
  const material = new MeshStandardMaterial({
    color,
    roughness: surface === 'water' ? .29 : surface === 'road' ? .56 : .84,
    metalness: surface === 'deck' ? .16 : 0,
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.surfaceTime = time;
    const local = surface === 'object' || surface === 'facade';
    shader.vertexShader = 'varying vec3 surfacePoint; varying vec3 surfaceNormal;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', `
      #include <begin_vertex>
      vec4 surfaceVertex = vec4(position, 1.);
      vec3 instanceSize = vec3(1.);
      #ifdef USE_INSTANCING
        surfaceVertex = instanceMatrix * surfaceVertex;
        instanceSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #endif
      surfacePoint = ${local ? 'position * instanceSize' : '(modelMatrix * surfaceVertex).xyz'};
      surfaceNormal = normal;
    `);
    shader.fragmentShader = `
      varying vec3 surfacePoint;
      varying vec3 surfaceNormal;
      uniform float surfaceTime;
      float surfaceHash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      float surfaceNoise(vec2 p) {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(surfaceHash(cell),surfaceHash(cell + vec2(1.,0.)),f.x),
          mix(surfaceHash(cell + vec2(0.,1.)),surfaceHash(cell + vec2(1.,1.)),f.x),f.y);
      }
      float mortar(vec2 p, vec2 size) {
        vec2 tile = p / size;
        tile.x += mod(floor(tile.y), 2.) * .5;
        vec2 edge = min(fract(tile), 1. - fract(tile));
        float seam = min(edge.x, edge.y);
        return (1. - smoothstep(.014,.055,seam)) *
          (1. - smoothstep(.22,.7,max(fwidth(tile.x),fwidth(tile.y))));
      }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec2 p = surfacePoint.xz;
      ${local ? `if (abs(surfaceNormal.y) < .7)
        p = vec2(abs(surfaceNormal.x) > .7 ? surfacePoint.z : surfacePoint.x, surfacePoint.y);` : ''}
      float broad = surfaceNoise(p * .37);
      float grain = surfaceHash(floor(p * 20.));
      ${patterns[surface]}
    `);
  };
  material.customProgramCacheKey = () => surface;
  return material;
}
