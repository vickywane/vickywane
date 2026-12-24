/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/** @label Content */
uniform sampler2D u_content;

/**
 * @label Speed (px per second)
 * @default 40
 * @range 0, 200
 */
uniform float u_speed;

/**
 * @label Vertical (1 = scrolls up)
 * @default 0
 * @range 0, 1
 */
uniform float u_vertical;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  if (u_vertical > 0.5) {
    uv.y = fract(uv.y - u_time * u_speed / u_resolution.y);
  } else {
    uv.x = fract(uv.x + u_time * u_speed / u_resolution.x);
  }
  gl_FragColor = texture2D(u_content, uv);
}
