// Universal mock for HTML5 Canvas in server/worker environments
const mockContext = {
  fillRect: () => {},
  clearRect: () => {},
  getImageData: (x, y, w, h) => ({ data: new Array((w || 1) * (h || 1) * 4).fill(0) }),
  putImageData: () => {},
  createImageData: () => [],
  setTransform: () => {},
  drawImage: () => {},
  save: () => {},
  fillText: () => {},
  restore: () => {},
  beginPath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  closePath: () => {},
  stroke: () => {},
  translate: () => {},
  scale: () => {},
  rotate: () => {},
  arc: () => {},
  fill: () => {},
  measureText: () => ({ width: 0 }),
  transform: () => {},
  rect: () => {},
  clip: () => {}
};

const mockCanvas = {
  getContext: () => mockContext,
  toDataURL: () => '',
  width: 100,
  height: 100
};

export default mockCanvas;
export { mockCanvas, mockContext };
