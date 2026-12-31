import * as THREE from 'three'
import { getNoiseVolume } from './noiseVolume'

interface OrganicSpec extends THREE.MeshPhysicalMaterialParameters {
  /** GLSL: vec3 p (координаты объекта) -> float, рельеф поверхности. n(p) — выборка шума */
  height: string
  /** GLSL: изменяет vec3 c (цвет) по p и h */
  tint?: string
  /** Сила рельефа */
  bump: number
  /** Шаг для градиента */
  eps?: number
  key: string
}

/** Физический материал с процедурным рельефом и цветом в пространстве объекта. */
export function organic({ height, tint = '', bump, eps = 0.008, key, ...params }: OrganicSpec) {
  const m = new THREE.MeshPhysicalMaterial(params)
  const volume = { value: getNoiseVolume() }
  m.onBeforeCompile = (s) => {
    s.uniforms.uNoise = volume
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        precision highp sampler3D;
        varying vec3 vObj;
        uniform sampler3D uNoise;
        uniform mat3 normalMatrix;
        vec3 n(vec3 p){ return texture(uNoise, p, -1.4).rgb; }
        float reliefAt(vec3 p){ ${height} }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        { vec3 p = vObj; float h = reliefAt(p); vec3 c = diffuseColor.rgb; ${tint} diffuseColor.rgb = c; }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          float e = ${eps.toFixed(4)};
          float h0 = reliefAt(vObj);
          vec3 g = vec3(reliefAt(vObj+vec3(e,0.,0.))-h0, reliefAt(vObj+vec3(0.,e,0.))-h0, reliefAt(vObj+vec3(0.,0.,e))-h0) / e;
          vec3 gv = normalMatrix * g;
          gv -= dot(gv, normal) * normal;
          normal = normalize(normal - ${bump.toFixed(4)} * gv);
        }`,
      )
  }
  m.customProgramCacheKey = () => 'organic-' + key
  return m
}

const once = <T,>(make: () => T) => {
  let v: T | undefined
  return () => (v ??= make())
}

/** Пористый бисквит. Цвет крошки и корки задаётся, чтобы конструктор мог менять вкус. */
export const spongeMaterial = (crumb = '#efd08e', key = 'vanilla') =>
  organic({
    key: 'sponge', color: crumb, roughness: 0.93, sheen: 0.35, sheenRoughness: 0.9, sheenColor: new THREE.Color('#fff0cf'),
    height: `
      vec3 a = n(p*0.85); vec3 b = n(p*2.1+.37);
      float pores = smoothstep(.06,.62,a.g) * .5 + smoothstep(.04,.6,b.b) * .5;
      return pores + n(p*3.7).r*.45;`,
    tint: `
      float deep = 1.0 - smoothstep(.35,.95,h);
      c *= mix(vec3(1.06,1.04,1.0), vec3(.74,.57,.36), deep*.75);
      c *= .9 + .25*n(p*.4).r;`,
    bump: 0.034, eps: 0.012, name: 'sponge-' + key,
  })

export const pistachioPaste = once(() =>
  organic({
    key: 'paste', color: '#8f9a45', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35,
    height: `vec3 a=n(p*1.6); vec3 b=n(p*4.); return a.r*.6+smoothstep(.1,.6,b.b)*.4;`,
    tint: `c *= mix(vec3(.72,.70,.55), vec3(1.18,1.14,1.05), smoothstep(.3,.85,h));`,
    bump: 0.05,
  }),
)

export const berryJelly = (color = '#b5162a') =>
  organic({
    key: 'jelly', color, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, ior: 1.42,
    emissive: new THREE.Color(color), emissiveIntensity: 0.14,
    height: `vec3 a=n(p*.9); return smoothstep(.05,.75,a.g)*.8 + a.r*.4;`,
    tint: `
      float pulp = smoothstep(.45,1.0,h);
      c = mix(c*vec3(.55,.35,.4), c*vec3(1.35,1.5,1.3)+vec3(.05,.015,.012), pulp);
      float seed = 1.0 - smoothstep(.07,.13,n(p*1.7+.2).b);
      c = mix(c, vec3(.85,.52,.22), seed*.75);`,
    bump: 0.05, eps: 0.014,
  })

/** Велюровый мусс: мелкое бархатное зерно и мягкий отсвет по краю. */
export const velourMousse = (color = '#b9c58a') =>
  organic({
    key: 'mousse', color, roughness: 0.82, sheen: 0.7, sheenRoughness: 0.45,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55),
    height: `return n(p*9.).b*.5 + n(p*17.).r*.6 + n(p*.7).r*1.2;`,
    tint: `
      c *= .95 + .11*n(p*.8).r;
      float fleck = 1.0 - smoothstep(.05,.10,n(p*2.3+.61).b);
      c = mix(c, c*vec3(.62,.66,.40), fleck*.55);`,
    bump: 0.0028, eps: 0.005,
  })

export const whiteChocolate = once(() =>
  organic({
    key: 'white', color: '#fffaf0', roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.18,
    height: `return n(p*.6).r;`, tint: `c *= .97 + .05*h;`, bump: 0.012, eps: 0.02,
    side: THREE.DoubleSide, emissive: new THREE.Color('#fff0d8'), emissiveIntensity: 0.1,
  }),
)

export const glaze = (color: string) =>
  organic({
    key: 'white', color, roughness: 0.24, emissive: new THREE.Color(color), emissiveIntensity: 0.06, shadowSide: THREE.DoubleSide, clearcoat: 0.7, clearcoatRoughness: 0.12,
    height: `return n(p*.6).r;`, tint: `c *= .97 + .05*h;`, bump: 0.012, eps: 0.02,
  })

export const whippedCream = once(() =>
  organic({
    key: 'cream', color: '#fff6e8', roughness: 0.5, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff'),
    height: `return n(p*1.2).r + n(p*5.).b*.05;`, bump: 0.004, eps: 0.02, emissive: new THREE.Color('#fff4e4'), emissiveIntensity: 0.08,
  }),
)

export const strawberrySkin = once(() =>
  organic({
    key: 'berry', color: '#ffffff', vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.16,
    height: `return n(p*1.8).r;`, tint: `c *= .86 + .28*h;`, bump: 0.02, eps: 0.02,
  }),
)

export const seedMaterial = once(() => new THREE.MeshStandardMaterial({ color: '#dba850', roughness: 0.45 }))

export const leafMaterial = once(() =>
  organic({
    key: 'leaf', color: '#55752c', roughness: 0.6, side: THREE.DoubleSide,
    height: `return n(p*3.).r;`, tint: `c *= .75+.5*h;`, bump: 0.03,
  }),
)

export const kataifiMaterial = once(
  () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
)

export const nutMaterial = once(() =>
  organic({
    key: 'nut', color: '#ffffff', roughness: 0.7,
    height: `vec3 a=n(p*3.); return a.r+.3*a.b;`, tint: `c *= .7+.5*h;`, bump: 0.05,
  }),
)

export const beanMaterial = once(() =>
  organic({
    key: 'bean', color: '#4a2412', roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35,
    height: `vec3 a=n(p*1.1); vec3 b=n(p*4.); return a.r+.25*b.r;`,
    tint: `
      float groove = 1.0 - smoothstep(.0,.13,abs(p.x + .05*sin(p.y*4.5)));
      float face = smoothstep(.02,.12,p.z);
      c *= .62+.75*n(p*.8).r;
      c = mix(c, vec3(.30,.17,.085)*(.6+.7*n(p*3.).r), groove*face*.55);`,
    bump: 0.03, eps: 0.02,
  }),
)

export const ceramicMaterial = once(() =>
  organic({
    key: 'ceramic', color: '#3a2115', roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3,
    height: `return n(p*2.2).b*.5+n(p*.5).r;`, tint: `c *= .8+.4*n(p*3.).r;`, bump: 0.008,
  }),
)
