import * as THREE from "three";

/**
 * Body-panel material.
 *
 * A standard physically based car paint (base coat, optional metallic flake,
 * clear coat) extended in the shader with the layers that sit on top of it:
 *
 *   - woven / brushed vinyl patterns
 *   - stripes, defined in vehicle space so they line up across panel gaps
 *   - up to three projected decals
 *   - the coverage overlay, which re-colours panels for the film diagram
 *     without touching the paint values underneath
 *
 * Everything is computed from the fragment's position in vehicle space, so no
 * panel needs special UVs and new vehicles work without re-authoring artwork.
 */

export const DECAL_SLOTS = 3;

type U<T> = { value: T };

/** Uniforms shared by every panel: one write updates the whole car. */
export interface SharedBodyUniforms {
  uStripeMode: U<number>;
  uStripeColor: U<THREE.Color>;
  uStripeWidth: U<number>;
  uCoverage: U<number>;
  uDecalMap0: U<THREE.Texture>;
  uDecalMap1: U<THREE.Texture>;
  uDecalMap2: U<THREE.Texture>;
  uDecalMatrix0: U<THREE.Matrix4>;
  uDecalMatrix1: U<THREE.Matrix4>;
  uDecalMatrix2: U<THREE.Matrix4>;
  /** rgb = ink colour, a = how much of it replaces the artwork's own colour. */
  uDecalColor0: U<THREE.Vector4>;
  uDecalColor1: U<THREE.Vector4>;
  uDecalColor2: U<THREE.Vector4>;
  /** xyz = direction the decal faces, w = 1 when the slot is in use. */
  uDecalFacing0: U<THREE.Vector4>;
  uDecalFacing1: U<THREE.Vector4>;
  uDecalFacing2: U<THREE.Vector4>;
}

/** Uniforms that differ per panel. */
export interface PanelBodyUniforms {
  /** 0 = no stripes, 1 = centre stripes cross this panel, 2 = side stripes do. */
  uStripeZone: U<number>;
  /** 0 hides graphics (they are beneath an opaque colour film). */
  uGraphics: U<number>;
  uProtected: U<number>;
  uHover: U<number>;
  uCarbon: U<number>;
  uBrushed: U<number>;
}

let blank: THREE.DataTexture | null = null;
/** 1×1 transparent texture bound to unused decal slots. */
export function blankTexture(): THREE.Texture {
  if (!blank) {
    blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    blank.needsUpdate = true;
  }
  return blank;
}

export function createSharedUniforms(): SharedBodyUniforms {
  return {
    uStripeMode: { value: 0 },
    uStripeColor: { value: new THREE.Color("#f5f6f8") },
    uStripeWidth: { value: 1 },
    uCoverage: { value: 0 },
    uDecalMap0: { value: blankTexture() },
    uDecalMap1: { value: blankTexture() },
    uDecalMap2: { value: blankTexture() },
    uDecalMatrix0: { value: new THREE.Matrix4() },
    uDecalMatrix1: { value: new THREE.Matrix4() },
    uDecalMatrix2: { value: new THREE.Matrix4() },
    uDecalColor0: { value: new THREE.Vector4(1, 1, 1, 1) },
    uDecalColor1: { value: new THREE.Vector4(1, 1, 1, 1) },
    uDecalColor2: { value: new THREE.Vector4(1, 1, 1, 1) },
    uDecalFacing0: { value: new THREE.Vector4(0, 1, 0, 0) },
    uDecalFacing1: { value: new THREE.Vector4(0, 1, 0, 0) },
    uDecalFacing2: { value: new THREE.Vector4(0, 1, 0, 0) },
  };
}

export function createPanelUniforms(stripeZone: 0 | 1 | 2): PanelBodyUniforms {
  return {
    uStripeZone: { value: stripeZone },
    uGraphics: { value: 1 },
    uProtected: { value: 0 },
    uHover: { value: 0 },
    uCarbon: { value: 0 },
    uBrushed: { value: 0 },
  };
}

/* ------------------------------------------------------------------ GLSL */

const VERTEX_PARS = /* glsl */ `
varying vec3 vCarPos;
varying vec3 vCarNormal;
`;

const VERTEX_MAIN = /* glsl */ `
vCarPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vCarNormal = normalize(mat3(modelMatrix) * objectNormal);
`;

const FRAGMENT_PARS = /* glsl */ `
varying vec3 vCarPos;
varying vec3 vCarNormal;

uniform float uStripeMode;
uniform vec3 uStripeColor;
uniform float uStripeWidth;
uniform float uStripeZone;
uniform float uGraphics;
uniform float uCoverage;
uniform float uProtected;
uniform float uHover;
uniform float uCarbon;
uniform float uBrushed;

uniform sampler2D uDecalMap0;
uniform sampler2D uDecalMap1;
uniform sampler2D uDecalMap2;
uniform mat4 uDecalMatrix0;
uniform mat4 uDecalMatrix1;
uniform mat4 uDecalMatrix2;
uniform vec4 uDecalColor0;
uniform vec4 uDecalColor1;
uniform vec4 uDecalColor2;
uniform vec4 uDecalFacing0;
uniform vec4 uDecalFacing1;
uniform vec4 uDecalFacing2;

// Written by the colour stage, read by the roughness and metalness stages.
float gGraphic = 0.0;
float gPatternRough = 0.0;

float mspBand(float v, float lo, float hi) {
  float aa = fwidth(v) * 0.75 + 1e-5;
  return smoothstep(lo - aa, lo + aa, v) * (1.0 - smoothstep(hi - aa, hi + aa, v));
}

float mspHash(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

// Stripes are defined in metres across the car, so they stay continuous
// from bumper to hood to roof without any per-panel artwork.
float mspStripes(vec3 p) {
  if (uStripeMode < 0.5 || uStripeZone < 0.5) return 0.0;
  float w = uStripeWidth;
  if (uStripeZone < 1.5) {
    float ax = abs(p.x);
    if (uStripeMode < 1.5) {
      return mspBand(ax, 0.05, 0.05 + 0.13 * w);
    }
    if (uStripeMode < 2.5) {
      float edge = 0.16 * w;
      return max(mspBand(ax, -1.0, edge), mspBand(ax, edge + 0.028, edge + 0.046));
    }
    if (uStripeMode < 3.5) {
      float lo = 0.24;
      float hi = lo + 0.2 * w;
      return max(mspBand(p.x, lo, hi), mspBand(p.x, hi + 0.028, hi + 0.046));
    }
    return 0.0;
  }
  if (uStripeMode > 3.5) {
    float lo = 0.565;
    float hi = lo + 0.07 * w;
    return max(mspBand(p.y, lo, hi), mspBand(p.y, hi + 0.02, hi + 0.034));
  }
  return 0.0;
}

void mspDecal(sampler2D map, mat4 matrix, vec4 ink, vec4 facing, inout vec3 base, inout float amount) {
  vec3 q = (matrix * vec4(vCarPos, 1.0)).xyz;
  vec4 texel = texture2D(map, q.xy + 0.5);
  vec3 a = abs(q);
  float inside = step(a.x, 0.5) * step(a.y, 0.5) * step(a.z, 0.5);
  float towards = smoothstep(0.02, 0.28, dot(normalize(vCarNormal), facing.xyz));
  float alpha = texel.a * inside * towards * facing.w;
  base = mix(base, mix(texel.rgb, ink.rgb, ink.a), alpha);
  amount = max(amount, alpha);
}
`;

const FRAGMENT_COLOR = /* glsl */ `
{
  vec3 mspBase = diffuseColor.rgb;
  vec3 mspAxis = abs(vCarNormal);
  bool mspTop = mspAxis.y > mspAxis.x && mspAxis.y > mspAxis.z;

  if (uCarbon > 0.001) {
    vec2 suv = mspTop ? vCarPos.xz : (mspAxis.x > mspAxis.z ? vCarPos.zy : vCarPos.xy);
    vec2 g = suv * 150.0;
    float fade = clamp(1.0 - max(fwidth(g.x), fwidth(g.y)) * 0.9, 0.0, 1.0);
    vec2 cell = floor(g);
    vec2 f = fract(g);
    float over = step(mod(cell.x + cell.y, 4.0), 1.5);
    float tow = mix(sin(f.x * 3.14159), sin(f.y * 3.14159), over);
    float shade = mix(0.5, 1.45, tow * 0.62 + over * 0.26);
    mspBase *= mix(1.0, shade, uCarbon * fade);
    gPatternRough += (over - 0.5) * 0.14 * uCarbon * fade;
  }

  if (uBrushed > 0.001) {
    float across = (mspTop ? vCarPos.x : vCarPos.y) * 1700.0;
    float fade = clamp(1.0 - fwidth(across) * 0.6, 0.0, 1.0);
    float grain = mix(mspHash(floor(across)), mspHash(floor(across) + 1.0), fract(across));
    float band = mspHash(floor(across * 0.21));
    mspBase *= mix(1.0, 0.84 + 0.24 * grain + 0.08 * band, uBrushed * fade);
    gPatternRough += (grain - 0.5) * 0.12 * uBrushed * fade;
  }

  if (uGraphics > 0.001) {
    vec3 mspInk = mspBase;
    float mspAmount = mspStripes(vCarPos);
    mspInk = mix(mspInk, uStripeColor, mspAmount);
    if (uDecalFacing0.w > 0.5) mspDecal(uDecalMap0, uDecalMatrix0, uDecalColor0, uDecalFacing0, mspInk, mspAmount);
    if (uDecalFacing1.w > 0.5) mspDecal(uDecalMap1, uDecalMatrix1, uDecalColor1, uDecalFacing1, mspInk, mspAmount);
    if (uDecalFacing2.w > 0.5) mspDecal(uDecalMap2, uDecalMatrix2, uDecalColor2, uDecalFacing2, mspInk, mspAmount);
    mspBase = mix(mspBase, mspInk, uGraphics);
    gGraphic = mspAmount * uGraphics;
  }

  // Coverage diagram: bare panels read as neutral clay, filmed panels as blue.
  vec3 mspDiagram = mix(vec3(0.27, 0.285, 0.31), vec3(0.035, 0.15, 0.62), uProtected);
  diffuseColor.rgb = mix(mspBase, mspDiagram, uCoverage);
}
`;

const FRAGMENT_ROUGHNESS = /* glsl */ `
roughnessFactor = clamp(roughnessFactor + gPatternRough, 0.04, 1.0);
roughnessFactor = mix(roughnessFactor, 0.36, gGraphic * 0.6);
roughnessFactor = mix(roughnessFactor, mix(0.74, 0.42, uProtected), uCoverage);
`;

const FRAGMENT_METALNESS = /* glsl */ `
metalnessFactor *= 1.0 - gGraphic * 0.9;
metalnessFactor = mix(metalnessFactor, 0.0, uCoverage);
`;

const FRAGMENT_EMISSIVE = /* glsl */ `
{
  float mspRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4);
  totalEmissiveRadiance += vec3(0.03, 0.14, 0.72) * uCoverage * uProtected * (0.08 + 0.6 * mspRim);
  totalEmissiveRadiance += vec3(0.1, 0.3, 1.0) * uHover * (0.14 + 0.55 * mspRim);
}
`;

const FRAGMENT_CLEARCOAT = /* glsl */ `
#ifdef USE_CLEARCOAT
  material.clearcoat = mix(material.clearcoat, uProtected, uCoverage);
  material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.1, uCoverage);
#endif
`;

const after = (source: string, anchor: string, addition: string) => {
  if (!source.includes(anchor)) throw new Error(`Body material: shader anchor not found: ${anchor}`);
  return source.replace(anchor, `${anchor}\n${addition}`);
};

export interface BodyMaterial extends THREE.MeshPhysicalMaterial {
  userData: { panel: PanelBodyUniforms };
}

export function createBodyMaterial(shared: SharedBodyUniforms, panel: PanelBodyUniforms, flakeMap: THREE.Texture | null): BodyMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: "#173b82",
    metalness: 0.7,
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    normalMap: flakeMap,
    normalScale: new THREE.Vector2(0, 0),
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 420,
    sheenRoughness: 0.4,
    side: THREE.DoubleSide,
    fog: false,
  }) as BodyMaterial;

  material.userData = { panel };

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, panel);
    shader.vertexShader = after(shader.vertexShader, "#include <common>", VERTEX_PARS);
    shader.vertexShader = after(shader.vertexShader, "#include <project_vertex>", VERTEX_MAIN);
    let fragment = shader.fragmentShader;
    fragment = after(fragment, "#include <common>", FRAGMENT_PARS);
    fragment = after(fragment, "#include <color_fragment>", FRAGMENT_COLOR);
    fragment = after(fragment, "#include <roughnessmap_fragment>", FRAGMENT_ROUGHNESS);
    fragment = after(fragment, "#include <metalnessmap_fragment>", FRAGMENT_METALNESS);
    fragment = after(fragment, "#include <emissivemap_fragment>", FRAGMENT_EMISSIVE);
    fragment = after(fragment, "#include <lights_physical_fragment>", FRAGMENT_CLEARCOAT);
    shader.fragmentShader = fragment;
  };
  // Every panel compiles to the same program; only the uniform values differ.
  material.customProgramCacheKey = () => "mspeed-body-1";

  return material;
}

/* ----------------------------------------------------------------- glass */

/**
 * Window glass with tint film. Opacity stands in for the film's light
 * transmission; reflections stay bright even on clear glass, the way a real
 * window still mirrors the lights above it.
 */
export function createGlassMaterial(): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: "#090b0f",
    metalness: 0,
    roughness: 0.02,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMapIntensity: 1.25,
    fog: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = after(
      shader.fragmentShader,
      "#include <opaque_fragment>",
      "gl_FragColor.a = clamp(max(gl_FragColor.a, dot(totalSpecular, vec3(0.2126, 0.7152, 0.0722)) * 1.35), 0.0, 1.0);",
    );
  };
  material.customProgramCacheKey = () => "mspeed-glass-1";
  return material;
}
