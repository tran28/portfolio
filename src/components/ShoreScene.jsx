import { useEffect, useRef } from 'react';
import { BreachingPod } from './BreachingPod';
import { panoramaSpan } from '../lib/shoreGeometry';
import { createPineWind } from '../lib/pineWind';

// The print supplies the shoreline geometry and pigment. Each cell lays down one
// fleck of ink. Wind bends the pines and passing waves displace the water.
const vertex = `
attribute vec2 a_corner;
varying vec2 v_uv;
void main(){ v_uv = vec2(a_corner.x*.5+.5,.5-a_corner.y*.5); gl_Position=vec4(a_corner,0.,1.); }
`;
const fragment = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_print;
uniform vec2 u_size, u_touch;
uniform vec4 u_trunk, u_windward, u_leeward;
uniform float u_time,u_pos,u_wake,u_age,u_span;
float noise(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
// The moon travels more slowly than the near bank. Sample its original pigment
// in a far plane, then fill its old position with neighbouring sky grain.
vec3 printAt(vec2 uv, float span) {
  vec2 moon=vec2(.3518,.4105);
  vec2 extent=vec2(.017,.052);
  vec2 offset=vec2(u_pos*(span-1.)/span*.86,-.30*smoothstep(0.,.38,u_pos));
  if(all(lessThan(abs(uv-moon-offset),extent)))return texture2D(u_print,uv-offset).rgb;
  if(all(lessThan(abs(uv-moon),extent)))uv.x+=.04;
  return texture2D(u_print,uv).rgb;
}
void main(){
  float span=u_span;
  vec2 scene=vec2((v_uv.x+u_pos*(span-1.))/span,v_uv.y);
  vec2 pixel=scene*vec2(u_size.x*span,u_size.y);
  // The trunks meet the low left bank and the sloping right bluff at different heights.
  float leftPines=1.-smoothstep(.125,.15,scene.x);
  float rightPines=smoothstep(.73,.76,scene.x);
  float roots=mix(.735+.035*smoothstep(.025,.10,scene.x),
                  .64-.09*smoothstep(.82,.94,scene.x),rightPines);
  float heightAboveRoots=max(roots-scene.y,0.);
  float crownTop=mix(.42,.39-.22*smoothstep(.80,.88,scene.x),rightPines);
  float canopy=(leftPines+rightPines)*smoothstep(crownTop-.025,crownTop,scene.y);
  vec2 sway=vec2(0.);
  if(canopy>0. && heightAboveRoots>0.) {
    // Follow the lean of each painted trunk when assigning overlapping boughs.
    float axis=scene.x+heightAboveRoots*mix(-.085,.16,rightPines);
    float leftTree=smoothstep(.052,.067,axis);
    float rightTree=smoothstep(.862,.88,axis);
    vec4 tree=vec4((1.-rightPines)*vec2(1.-leftTree,leftTree),
                   rightPines*vec2(1.-rightTree,rightTree));
    float reach=axis-dot(tree,vec4(.031,.081,.841,.933));
    float side=smoothstep(-.018,.018,reach);
    float branch=dot(tree,mix(u_windward,u_leeward,side));
    float tips=smoothstep(.001,.032,abs(reach))*smoothstep(.04,.13,heightAboveRoots);
    float bend=mix(dot(tree,u_trunk),branch,tips);
    sway.x=heightAboveRoots*u_size.y*smoothstep(0.,.18,heightAboveRoots)*bend;
    sway.y=reach*u_size.x*span*tips*(branch-dot(tree,u_trunk));
    sway*=canopy;
  }
  pixel+=vec2(sin(u_time*.21)*1.75,sin(u_time*.18)*.7)+sway;
  // The near right bank juts into the water, with its toe at y=.92.
  float waterline=.80+.055*(1.-smoothstep(.13,.19,scene.x))
    +.13*smoothstep(.614,.686,scene.x);
  float wet=smoothstep(waterline,waterline+.015,scene.y);
  float wave=0.;
  if(wet>0. && u_age<4.) {
    float d=length((v_uv-u_touch)*u_size*vec2(.64,1.8));
    wave=sin(d*.14-u_age*8.)*exp(-abs(d-u_age*95.)/29.)*exp(-u_age*1.6);
  }
  pixel.x += wet*(sin(pixel.y*.37+u_time*1.35)*1.55+sin(pixel.y*.12-u_time)*.8+u_wake*sin(pixel.y*.155-u_time*3.)*8.+wave*10.);
  vec2 printSize=vec2(u_size.x*span,u_size.y);
  vec2 uv=pixel/printSize;
  vec3 source=printAt(uv,span);
  float grid=clamp(u_size.y/210.,2.8,4.4);
  vec2 lattice=pixel/grid;
  float stagger=mod(floor(lattice.y),2.)*.5;
  lattice.x+=stagger;
  vec2 cell=floor(lattice);
  vec2 jitter=vec2(noise(cell),noise(cell.yx+23.))-.5;
  // Looser powder in the sky, flattened grains along the water.
  float tone=dot(source,vec3(.28,.55,.17));
  vec2 point=cell+.5+jitter*mix(.59,.09,smoothstep(.23,.88,tone));
  vec3 pigment=printAt((point-vec2(stagger,0.))*grid/printSize,span);
  float l=dot(pigment,vec3(.28,.55,.17));
  float warm=clamp((pigment.r-pigment.b)*3.,0.,1.);
  float skyArea=1.-smoothstep(.55,.74,scene.y);
  // Print graphite onto limestone paper. Dark banks collect ink, while the
  // open sky shows mostly the tooth of the paper. Clay marks pick out the rock.
  vec3 paper=vec3(.9373,.9216,.8863);
  float tooth=noise(floor(pixel-sway))-.5;
  float land=smoothstep(.61,.80,scene.y);
  float shadow=1.-smoothstep(.065,.25+land*.13,l);
  float wash=1.-smoothstep(.065,.25+land*.13,tone);
  float impression=shadow*(.54+.46*shadow)+land*.18;
  float clay=warm*(1.-skyArea);
  float moon=clamp((source.r-source.b)*3.,0.,1.)*skyArea;
  vec3 base=paper+tooth*.018-vec3(.34,.33,.31)*(wash*(.54+.46*wash)+land*.18);
  base=mix(base,vec3(.81,.758,.674),clamp((source.r-source.b)*3.,0.,1.)*(1.-skyArea)*.65);
  base=mix(base,vec3(.842,.796,.713),moon*.73);
  vec3 ink=mix(vec3(.26,.273,.262),vec3(.52,.45,.36),warm);
  float coverage=clamp(impression+clay*.35+moon*.24,0.,1.);
  float r=mix(.075,.45,coverage)*(.78+noise(cell+9.)*.39);
  vec2 grain=(lattice-point)*mix(vec2(1.),vec2(.77,1.27),wet);
  float mark=1.-smoothstep(r-.075,r+.075,length(grain));
  vec3 color=mix(base,ink,mark*(.18+.68*coverage));
  float rill=.5+.5*sin(scene.y*u_size.y*.15+scene.x*16.-u_time*2.1);
  color=mix(color,paper,wet*abs(u_wake)*rill*mark*.47);
  // Two close wavefronts catch light as a current crosses the foreground.
  float passage=fract(u_time*.048);
  float dx=v_uv.x-(passage*1.65-.3);
  float surface=.885+.010*sin(passage*9.)+.004*sin(dx*27.);
  float trail=exp(-abs(dx+.032)*19.)*(1.-smoothstep(-.015,.045,dx));
  float crease=abs(abs(v_uv.y-surface)-abs(dx)*.06);
  float glint=exp(-crease*u_size.y*.78)*trail;
  color=mix(color,vec3(.99,.978,.95),wet*glint*(.48+.43*mark));
  gl_FragColor=vec4(color,1.);
}
`;

export function ShoreScene({ position, paused }) {
  const surface = useRef(null);
  const still = useRef(paused);
  still.current = paused;
  useEffect(() => {
    const canvas = surface.current;
    const parent = canvas.parentElement.parentElement;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;
    const program = gl.createProgram();
    const shaders = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ].map(([kind, source]) => {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'a_corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(
      ['size', 'pos', 'time', 'wake', 'age', 'touch', 'span', 'trunk', 'windward', 'leeward'].map(
        (key) => [key, gl.getUniformLocation(program, 'u_' + key)]
      )
    );
    const pines = createPineWind();
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    let ready = false,
      visible = true,
      frame = 0,
      previous = -100,
      lastPosition = -1,
      wake = 0,
      touched = -99999,
      previousPause,
      dirty = true;
    let width = 1,
      height = 1,
      px = 0.5,
      py = 0.86;
    function render(now) {
      if (!ready || !visible || document.hidden) return;
      frame = requestAnimationFrame(render);
      const p = position.current;
      const fixed = still.current;
      if (fixed && !dirty && p === lastPosition && fixed === previousPause) return;
      if (!dirty && now - previous < 31 && p === lastPosition) return;
      const delta = lastPosition < 0 ? 0 : p - lastPosition;
      wake = fixed
        ? 0
        : Math.max(
            -1,
            Math.min(1, wake * Math.exp(-Math.max(1, now - previous) / 370) + delta * 29)
          );
      gl.uniform2f(uniforms.size, width, height);
      gl.uniform1f(uniforms.span, panoramaSpan(width, height));
      gl.uniform2f(uniforms.touch, px, py);
      gl.uniform1f(uniforms.pos, p);
      gl.uniform1f(uniforms.time, fixed ? 0 : now / 1000);
      if (!fixed) pines.step((now - previous) / 1000);
      gl.uniform4fv(uniforms.trunk, pines.trunk);
      gl.uniform4fv(uniforms.windward, pines.windward);
      gl.uniform4fv(uniforms.leeward, pines.leeward);
      gl.uniform1f(uniforms.wake, wake);
      gl.uniform1f(uniforms.age, fixed ? 100 : (now - touched) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!canvas.style.opacity) canvas.style.opacity = '1';
      previous = now;
      lastPosition = p;
      previousPause = fixed;
      dirty = false;
    }
    function start() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    }
    function resize() {
      width = parent.clientWidth;
      height = parent.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 2100 / width);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      dirty = true;
    }
    function touch(e) {
      const now = performance.now();
      if (still.current || now - touched < 360) return;
      const rect = parent.getBoundingClientRect();
      const y = (e.clientY - rect.top) / rect.height;
      if (y < 0.77) return;
      px = (e.clientX - rect.left) / rect.width;
      py = y;
      touched = now;
    }
    const image = new Image();
    image.onload = () => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      ready = true;
      resize();
      start();
    };
    image.src = '/shore/dusk.webp';
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    intersection.observe(parent);
    window.addEventListener('pointermove', touch);
    window.addEventListener('pointerdown', touch);
    document.addEventListener('visibilitychange', start);
    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', touch);
      window.removeEventListener('pointerdown', touch);
      document.removeEventListener('visibilitychange', start);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(program);
    };
  }, [position]);
  return (
    <div
      className="shore-scene"
      aria-hidden="true"
      style={{ '--shore-print': "url('/shore/dusk.webp')" }}
    >
      <canvas ref={surface} />
      <BreachingPod position={position} paused={paused} />
    </div>
  );
}
