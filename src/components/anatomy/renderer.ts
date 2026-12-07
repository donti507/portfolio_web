import type { Geometry } from './geometry';

export interface Camera {
  yaw: number;
  pitch: number;
  zoom: number;
}

export interface AnatomyFilter {
  selected: number;
  hovered: number;
  family: number;
  isolated: boolean;
}

export const initialCamera: Camera = { yaw: -0.07, pitch: 0.02, zoom: 1 };

const vertexSource = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in float cell;
layout(location = 2) in float family;
uniform mat3 rotation;
uniform vec2 scale;
flat out int cellId;
flat out int familyId;
out float depth;
void main() {
  vec3 p = rotation * position;
  cellId = int(cell);
  familyId = int(family);
  depth = p.z;
  gl_Position = vec4(p.xy * scale * 3.4, -0.3 * p.z, 3.4 - p.z);
}`;

const fragmentSource = `#version 300 es
precision highp float;
flat in int cellId;
flat in int familyId;
in float depth;
uniform int selectedCell;
uniform int hoveredCell;
uniform int selectedFamily;
uniform bool isolate;
out vec4 outColor;
void main() {
  bool selected = cellId == selectedCell;
  bool spotlight = selected || cellId == hoveredCell;
  bool compass = selectedCell < 0 && selectedFamily < 0 && familyId == 0;
  if ((isolate && !selected) || (selectedFamily >= 0 && selectedFamily != familyId)) discard;
  float proximity = clamp(0.52 + depth * 0.46, 0.22, 1.0);
  vec3 tint = spotlight ? vec3(0.28, 0.95, 1.0) :
    compass ? vec3(0.31, 0.77, 0.82) :
    selectedFamily >= 0 ? mix(vec3(0.39, 0.63, 0.65), vec3(0.68, 0.96, 0.98), proximity) :
    mix(vec3(0.56, 0.74, 0.77), vec3(0.93, 0.99, 0.99), proximity);
  float opacity = spotlight ? 0.85 : (selectedCell >= 0 ? 0.08 : compass ? 0.26 : 0.22) * proximity;
  outColor = vec4(tint, opacity);
}`;

function frameSize(width: number, height: number, zoom: number) {
  const fit = Math.min(width * 0.39, height * 0.45) * zoom;
  return { fit, x: (fit * 2) / width, y: (fit * 2) / height };
}

function rotation(camera: Camera): Float32Array {
  const cosY = Math.cos(camera.yaw), sinY = Math.sin(camera.yaw);
  const cosX = Math.cos(camera.pitch), sinX = Math.sin(camera.pitch);
  return new Float32Array([
    cosY, sinX * sinY, -cosX * sinY,
    0, cosX, sinX,
    sinY, -sinX * cosY, cosX * cosY,
  ]);
}

function project(data: Geometry, index: number, matrix: Float32Array, fit: number, width: number, height: number) {
  const x = data.vertices[index * 3];
  const y = data.vertices[index * 3 + 1];
  const z = data.vertices[index * 3 + 2];
  const dx = matrix[0] * x + matrix[3] * y + matrix[6] * z;
  const dy = matrix[1] * x + matrix[4] * y + matrix[7] * z;
  const dz = matrix[2] * x + matrix[5] * y + matrix[8] * z;
  const depth = 3.4 / (3.4 - dz);
  return { x: width / 2 + dx * fit * depth, y: height / 2 - dy * fit * depth, depth: dz };
}

function visible(filter: AnatomyFilter, cell: number, family: number) {
  return (!filter.isolated || filter.selected === cell) && (filter.family < 0 || filter.family === family);
}

export interface Renderer {
  mode: 'webgl' | 'canvas';
  draw: (camera: Camera, filter: AnatomyFilter) => void;
  pick: (x: number, y: number, camera: Camera, filter: AnatomyFilter) => number;
  dispose: () => void;
}

export function createRenderer(canvas: HTMLCanvasElement, data: Geometry, forceCanvas: boolean): Renderer {
  const gl = forceCanvas ? null : canvas.getContext('webgl2', { alpha: true, antialias: true, depth: false });
  const shaderRenderer = gl ? createWebGL(gl, data) : undefined;
  const context = gl ? null : canvas.getContext('2d');
  if (!shaderRenderer && !context) throw new Error('This browser does not support canvas rendering.');

  function dimensions() {
    const { width, height } = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, shaderRenderer ? 1.6 : 1.25);
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr);
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr);
    return { width, height, dpr };
  }

  return {
    mode: shaderRenderer ? 'webgl' : 'canvas',
    draw(camera, filter) {
      const { width, height, dpr } = dimensions();
      if (!width || !height) return;
      const matrix = rotation(camera);
      const scale = frameSize(width, height, camera.zoom);
      if (shaderRenderer) {
        shaderRenderer.draw(matrix, scale, filter);
        return;
      }
      if (!context) return;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      const stride = 2 * Math.max(1, Math.ceil(data.indices.length / 42000));
      const plot = (pass: "selected" | "compass" | "base") => {
        context.beginPath();
        for (const [cell, section] of data.sections.entries()) {
          const family = data.families[section.firstVertex];
          const spotlight = filter.selected === cell || filter.hovered === cell;
          const compass = filter.selected < 0 && filter.family < 0 && family === 0;
          const category = spotlight ? 'selected' : compass ? 'compass' : 'base';
          if (category !== pass || !visible(filter, cell, family)) continue;
          for (let edge = section.index; edge < section.index + section.count; edge += spotlight ? 2 : stride) {
            const a = project(data, data.indices[edge], matrix, scale.fit, width, height);
            const b = project(data, data.indices[edge + 1], matrix, scale.fit, width, height);
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
          }
        }
        context.lineWidth = pass === 'selected' ? 1.05 : 0.76;
        context.strokeStyle = pass === 'selected' ? '#65f3ff' :
          pass === 'compass' ? '#69ced18c' : filter.selected >= 0 ? '#99b9c120' : '#bedbe68b';
        context.stroke();
      };
      plot('base');
      if (filter.selected < 0 && filter.family < 0) plot('compass');
      if (filter.selected >= 0 || filter.hovered >= 0) plot('selected');
    },
    pick(x, y, camera, filter) {
      const { width, height } = canvas.getBoundingClientRect();
      const matrix = rotation(camera);
      const { fit } = frameSize(width, height, camera.zoom);
      let nearest = -1;
      let distance = 144;
      for (const [cell, section] of data.sections.entries()) {
        if (!visible(filter, cell, data.families[section.firstVertex])) continue;
        const step = Math.max(1, Math.ceil(section.vertices / 85));
        for (let i = section.firstVertex; i < section.firstVertex + section.vertices; i += step) {
          const point = project(data, i, matrix, fit, width, height);
          const delta = (point.x - x) ** 2 + (point.y - y) ** 2 - point.depth * 5;
          if (delta < distance) {
            nearest = cell;
            distance = delta;
          }
        }
      }
      return nearest;
    },
    dispose() { shaderRenderer?.dispose(); },
  };
}

function createWebGL(gl: WebGL2RenderingContext, data: Geometry) {
  const program = gl.createProgram();
  const vao = gl.createVertexArray();
  if (!program || !vao) throw new Error('Anatomy renderer could not be initialized.');
  const shaders: WebGLShader[] = [];
  const buffers: WebGLBuffer[] = [];
  function dispose() {
    for (const buffer of buffers) gl.deleteBuffer(buffer);
    for (const shader of shaders) gl.deleteShader(shader);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
  }
  function shader(type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Anatomy shader could not be created.');
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Anatomy shader failed.');
    return shader;
  }
  function upload(target: number, array: BufferSource, location?: number, size = 1) {
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error('Anatomy buffer could not be created.');
    buffers.push(buffer);
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, array, gl.STATIC_DRAW);
    if (location !== undefined) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    }
  }

  try {
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Anatomy shader did not link.');
    gl.bindVertexArray(vao);
    upload(gl.ARRAY_BUFFER, data.vertices, 0, 3);
    upload(gl.ARRAY_BUFFER, data.cells, 1);
    upload(gl.ARRAY_BUFFER, data.families, 2);
    upload(gl.ELEMENT_ARRAY_BUFFER, data.indices);
    gl.bindVertexArray(null);
  } catch (error) {
    dispose();
    throw error;
  }

  const scale = gl.getUniformLocation(program, 'scale');
  const matrix = gl.getUniformLocation(program, 'rotation');
  const selected = gl.getUniformLocation(program, 'selectedCell');
  const hovered = gl.getUniformLocation(program, 'hoveredCell');
  const family = gl.getUniformLocation(program, 'selectedFamily');
  const isolated = gl.getUniformLocation(program, 'isolate');

  return {
    draw(rotation: Float32Array, frame: { x: number; y: number }, filter: AnatomyFilter) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniformMatrix3fv(matrix, false, rotation);
      gl.uniform2f(scale, frame.x, frame.y);
      gl.uniform1i(selected, filter.selected);
      gl.uniform1i(hovered, filter.hovered);
      gl.uniform1i(family, filter.family);
      gl.uniform1i(isolated, Number(filter.isolated));
      if (!filter.isolated) gl.drawElements(gl.LINES, data.indices.length, gl.UNSIGNED_INT, 0);
      const cell = data.sections[filter.selected];
      if (cell) gl.drawElements(gl.LINES, cell.count, gl.UNSIGNED_INT, cell.index * 4);
      gl.bindVertexArray(null);
    },
    dispose,
  };
}
