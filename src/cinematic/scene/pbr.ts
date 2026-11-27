/**
 * Photographic PBR materials (CC0 sets from Poly Haven, in /public/textures/<set>/):
 *   diff.jpg  base colour (sRGB)
 *   nor.jpg   OpenGL normal map
 *   arm.jpg   R = ambient occlusion, G = roughness, B = metalness
 *
 * Textures are created immediately and fill in when their image arrives, so
 * nothing here suspends the scene. Each set is loaded once and cloned per
 * repeat (clones share the uploaded image).
 */
import * as THREE from "three";

export type PbrSet = "red_brick_03" | "road_damaged" | "concrete_pavement";

const loader = typeof window !== "undefined" ? new THREE.TextureLoader() : null;
const base = new Map<string, THREE.Texture>();

function load(set: PbrSet, map: "diff" | "nor" | "arm") {
  const key = `${set}/${map}`;
  let t = base.get(key);
  if (!t && loader) {
    t = loader.load(`/textures/${set}/${map}.jpg`);
    t.colorSpace = map === "diff" ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    base.set(key, t);
  }
  return t!;
}

export interface PbrMaps {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  aoMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

/** Maps for `set`, tiled every `tile` world metres over a surface of size w × h. */
export function pbrMaps(set: PbrSet, w: number, h: number, tile: number, aniso = 8, offset: [number, number] = [0, 0]): PbrMaps {
  const mk = (m: "diff" | "nor" | "arm") => {
    const t = load(set, m).clone();
    t.repeat.set(w / tile, h / tile);
    t.offset.set(offset[0] / tile, offset[1] / tile);
    t.anisotropy = aniso;
    t.needsUpdate = true;
    return t;
  };
  const arm = mk("arm");
  return { map: mk("diff"), normalMap: mk("nor"), aoMap: arm, roughnessMap: arm };
}

/* ------------------------------------------------------------------ */
/*  Shader snippets                                                    */
/* ------------------------------------------------------------------ */

export const NOISE_GLSL = /* glsl */ `
float tvHash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float tvNoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(tvHash(i),tvHash(i+vec2(1,0)),u.x), mix(tvHash(i+vec2(0,1)),tvHash(i+vec2(1,1)),u.x), u.y); }
float tvFbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*tvNoise(p); p*=2.03; a*=0.5; } return s; }
`;

/** Adds a world-position varying (`vTvWorld`) to a standard material's shaders. */
function withWorld(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vTvWorld;")
    .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvTvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vTvWorld;\n${NOISE_GLSL}`);
}

/**
 * Old-wall weathering on top of the photo texture: water streaks running down
 * from the cap, soot and grime collecting at the base, damp patches, and
 * large-scale tone variation that hides the texture repeat.
 */
export function weatherWall(mat: THREE.MeshStandardMaterial, wallTop: number) {
  mat.onBeforeCompile = (shader) => {
    withWorld(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        {
          vec2 w = vTvWorld.xy;
          float macro = tvFbm(w * 0.09);
          diffuseColor.rgb *= mix(0.72, 1.12, macro);
          // vertical rain streaks from the cap down, strongest near the top
          float col = tvNoise(vec2(w.x * 2.7, 0.0)) * tvNoise(vec2(w.x * 0.6, 3.1));
          float fromTop = clamp((${wallTop.toFixed(2)} - w.y) / 7.0, 0.0, 1.0);
          float streak = smoothstep(0.35, 0.85, col) * (1.0 - fromTop) * (0.6 + 0.4 * tvNoise(vec2(w.x * 9.0, w.y * 0.7)));
          diffuseColor.rgb *= 1.0 - streak * 0.45;
          // grime rising from the pavement
          float base = 1.0 - smoothstep(0.1, 1.6 + tvNoise(vec2(w.x * 0.8, 1.0)) * 0.9, w.y);
          diffuseColor.rgb *= 1.0 - base * 0.5;
          // damp patches
          float damp = smoothstep(0.62, 0.78, tvFbm(w * 0.35 + 7.0));
          diffuseColor.rgb *= 1.0 - damp * 0.28;
          tvDamp = max(damp, base * 0.6);
        }`,
      )
      .replace("#include <common>", "#include <common>\nfloat tvDamp = 0.0;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, roughnessFactor * 0.55, tvDamp);");
  };
  mat.customProgramCacheKey = () => "tv-weather-wall";
}

/**
 * Wet street: puddles and wet patches drop roughness (so lamps and sirens
 * streak across them), darken the asphalt and flatten the normal map.
 */
export function wetGround(mat: THREE.MeshStandardMaterial, amount = 1) {
  mat.onBeforeCompile = (shader) => {
    withWorld(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nfloat tvWet = 0.0;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        {
          vec2 w = vTvWorld.xz;
          // large, soft-edged puddles in the dips; a damp sheen around them
          float n = tvFbm(w * 0.075) + 0.12 * tvNoise(w * 0.9);
          tvWet = smoothstep(0.6, 0.78, n) * ${amount.toFixed(2)};
          float damp = smoothstep(0.42, 0.66, n) * ${amount.toFixed(2)};
          diffuseColor.rgb *= 1.0 - damp * 0.25 - tvWet * 0.2;
        }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.14, tvWet);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, tvWet));");
  };
  mat.customProgramCacheKey = () => `tv-wet-${amount}`;
}

/**
 * Spray paint on brick: the coverage edge breaks up into speckled overspray,
 * and the paint takes the brick's relief and some of its colour through thin coats.
 */
export function sprayPaint(mat: THREE.MeshStandardMaterial) {
  mat.onBeforeCompile = (shader) => {
    withWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <alphamap_fragment>",
      `#include <alphamap_fragment>
      {
        vec2 w = vTvWorld.xy;
        float grain = tvHash(floor(w * 260.0));
        float cover = diffuseColor.a;
        // speckle where coverage is thin, solid where it is built up
        float speck = step(1.0 - cover * 1.6, grain);
        diffuseColor.a = mix(speck * cover * 1.4, cover, smoothstep(0.55, 0.9, cover));
        // coats are never perfectly even
        diffuseColor.a *= mix(0.82, 1.0, tvFbm(w * 3.0));
        diffuseColor.rgb *= mix(0.9, 1.05, tvNoise(w * 5.0));
      }`,
    );
  };
  mat.customProgramCacheKey = () => "tv-spray-paint";
}
