export const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

export const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D baseA, baseB, skyA, skyB, orbA, orbB, mask;
uniform vec2 stage, offset, posA, posB;
uniform float scale, t, weightA, weightB, radA, radB, stagger, glint, sunX;

const vec2 SIZE = vec2(1672.0, 941.0);
const vec3 NAVY = vec3(0.0157, 0.0784, 0.149);
const float DRIFT = 46.0;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 orb(sampler2D tex, vec2 p, vec2 pos, float r) {
  vec2 q = (p - pos) / (2.0 * r) + 0.5;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec3(0.0);
  return (texture2D(tex, vec2(q.x, 1.0 - q.y)).rgb - 128.0 / 255.0) * 2.0;
}

vec3 sky(sampler2D tex, vec2 p, float shift) {
  float above = max(0.0, -p.y);
  // Above the supplied frame the same sky continues, softened as it climbs.
  vec2 q = vec2(p.x - shift, p.y < 0.0 ? above * 0.5 : p.y) / SIZE;
  return texture2DLodEXT(tex, vec2(q.x, 1.0 - q.y), clamp(above / 130.0, 0.0, 3.0)).rgb;
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * stage;
  p = vec2(p.x / scale + offset.x, (p.y - offset.y) / scale);

  // Past the supplied frame, trees and paving carry on from its edge, stretched and sheared so they
  // do not read as a reflection. The architecture always maps 1:1.
  float past = max(0.0, max(-p.x, p.x - SIZE.x));
  vec2 s = p;
  if (past > 0.0) {
    float d = past / 1.55;
    s.x = p.x < 0.0 ? d : SIZE.x - d;
    s.y = p.y + d * 0.16 * smoothstep(860.0, 700.0, p.y);
  }
  // The sky is one continuous sheet across the full width of the screen.
  float spare = max(0.0, stage.x / scale - SIZE.x);
  vec2 w = vec2((p.x + spare * 0.5) * SIZE.x / (SIZE.x + spare), p.y);

  vec2 uv = vec2(s.x, 941.0 - clamp(s.y, 1.0, 938.0)) / SIZE;
  float open = texture2D(mask, uv).r;

  // The overhanging branch belongs to the frame edge. When the sky extends above, it would float, so sky replaces it.
  float roof = 368.0 - (s.x - 266.0) * 0.3447;
  float branch = step(0.5, offset.y) * step(s.x, 420.0) * step(s.y, min(roof - 5.0, 420.0));
  open = max(open, max(branch, step(s.y, 0.0)));

  vec3 a = texture2D(baseA, uv).rgb;
  vec3 b = texture2D(baseB, uv).rgb;

  // After dark the windows change one by one rather than fading as a sheet.
  // Only lamps coming on are staggered; reflections and daylight always fade together.
  float lamp = smoothstep(0.03, 0.22, b.r - b.b) * (1.0 - smoothstep(0.0, 0.12, a.r - a.b));
  vec2 cell = floor(vec2(s.x / 21.0, (s.y + s.x * 0.2) / 13.0));
  float n = hash(cell) * 0.55;
  float k = mix(t, smoothstep(n, n + 0.45, t), lamp * stagger * (1.0 - open));
  vec3 scene = mix(a, b, k);

  // The supplied frame cuts the near tree at its trunk; wider screens need the rest of it.
  float y = (p.y - 735.0) / 165.0;
  float half_ = mix(3.4, 5.6, clamp(y, 0.0, 1.0)) + 5.0 * smoothstep(0.93, 1.0, y);
  float trunk = smoothstep(half_ + 0.9, half_ - 0.9, abs(p.x + 3.0 + 1.6 * sin(p.y * 0.035))) * step(0.0, y) * step(y, 1.0) * step(0.5, spare);
  vec2 leaf = vec2(50.0, 941.0 - 650.0) / SIZE;
  vec3 bark = mix(texture2DLodEXT(baseA, leaf, 6.0).rgb, texture2DLodEXT(baseB, leaf, 6.0).rgb, t);
  scene = mix(scene, dot(bark, vec3(0.333)) * vec3(0.78, 0.62, 0.5) * (1.0 - 0.3 * smoothstep(-2.0, 5.0, p.x + 3.0)), trunk);
  open *= 1.0 - trunk;

  float band = exp(-pow((s.x - s.y * 0.35 - sunX) / 170.0, 2.0));
  scene += scene * band * glint * (1.0 - open) * step(s.y, 740.0);

  vec3 air = mix(sky(skyA, w, DRIFT * t), sky(skyB, w, -DRIFT * (1.0 - t)), t);
  air += weightA * orb(orbA, p, posA, radA) + weightB * orb(orbB, p, posB, radB);
  vec3 col = mix(scene, air, open);

  // Portrait screens continue below the frame into the page colour.
  col = mix(col, NAVY, smoothstep(880.0, 1010.0, p.y) * step(offset.y + 941.0 * scale, stage.y - 1.0));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`
