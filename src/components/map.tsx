import React from 'react';

// Deliberately coarse continent outlines (lon, lat). Only used to place decorative dots.
const land: number[][][] = [
  [[-168,66],[-160,71],[-128,70],[-95,72],[-82,70],[-78,62],[-64,60],[-55,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-83,29],[-90,30],[-97,27],[-97,21],[-91,19],[-87,21],[-88,16],[-83,10],[-78,9],[-85,11],[-95,16],[-106,23],[-112,29],[-117,32],[-124,40],[-125,49],[-135,57],[-150,60],[-158,56],[-166,60]],
  [[-55,60],[-45,60],[-20,70],[-18,80],[-35,83],[-62,82],[-72,78],[-55,70]],
  [[-80,9],[-72,12],[-60,9],[-50,1],[-35,-6],[-39,-17],[-48,-26],[-58,-39],[-65,-42],[-69,-52],[-74,-52],[-73,-38],[-70,-18],[-81,-6],[-78,2]],
  [[-17,15],[-17,28],[-6,36],[10,37],[20,31],[32,31],[35,28],[43,12],[51,12],[40,-3],[40,-15],[35,-24],[27,-34],[18,-35],[12,-17],[9,-1],[9,5],[-8,4]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[8,57],[12,56],[19,55],[24,57],[30,60],[22,60],[18,63],[22,65],[21,70],[30,71],[41,67],[60,69],[75,72],[105,77],[130,72],[160,70],[180,66],[170,60],[162,60],[156,51],[156,58],[142,59],[135,54],[140,48],[130,42],[129,35],[126,35],[122,40],[118,38],[122,31],[110,21],[106,20],[109,12],[105,9],[100,13],[104,1],[98,8],[97,17],[91,22],[86,20],[80,15],[77,8],[73,17],[68,23],[57,25],[48,30],[56,24],[60,22],[52,17],[43,13],[35,28],[36,36],[27,37],[26,40],[23,37],[19,40],[14,45],[18,40],[16,38],[10,44],[3,43],[0,39],[-5,36]],
  [[-6,50],[1,51],[-2,56],[-3,58],[-6,57],[-3,53]],
  [[113,-22],[122,-17],[130,-12],[137,-12],[142,-11],[146,-19],[153,-28],[150,-37],[140,-38],[131,-31],[115,-34]],
  [[95,5],[106,-6],[102,-5]], [[109,1],[117,7],[119,1],[114,-4],[110,-2]], [[131,-1],[141,-3],[150,-10],[138,-8]],
  [[130,31],[136,35],[141,36],[142,45],[140,42],[135,36]], [[44,-25],[43,-16],[49,-12],[50,-16],[47,-25]],
];
const W = 1000, H = 480;
const px = (lon: number) => ((lon + 180) / 360) * W;
const py = (lat: number) => ((82 - lat) / 142) * H;
const inside = (x: number, y: number, poly: number[][]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
let cache = '';
function dots() {
  if (cache) return cache;
  for (let lat = 80; lat > -56; lat -= 2.9)
    for (let lon = -178; lon < 180; lon += 3)
      if (land.some((p) => inside(lon, lat, p))) cache += `M${px(lon).toFixed(1)} ${py(lat).toFixed(1)}h0`;
  return cache;
}
// Abstract nodes and arcs: decorative only, not real locations or routes.
const nodes: [number, number][] = [[205, 150], [330, 300], [488, 118], [545, 255], [640, 190], [755, 150], [845, 330]];
const arcs: [number, number, number][] = [[4, 2, 0], [4, 5, 0], [2, 0, 1], [4, 3, 1], [3, 1, 2], [5, 6, 2], [4, 6, 3], [0, 1, 3]];
const arc = (a: [number, number], b: [number, number]) => `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - Math.abs(a[0] - b[0]) * 0.28 - 20} ${b[0]} ${b[1]}`;

export const TradeMap = () => (
  <figure className="map" data-map>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Decorative world map with abstract connecting lines, illustrating international trade connectivity">
      <g className="map-sea">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-20 ${70 + i * 76}C180 ${30 + i * 76} 330 ${120 + i * 76} 520 ${74 + i * 76}S840 ${30 + i * 76} 1020 ${80 + i * 76}`} />)}</g>
      <path className="map-land" d={dots()} />
      <g className="map-routes">{arcs.map(([a, b, g], i) => <path key={i} d={arc(nodes[a], nodes[b])} pathLength={1} data-group={g} style={{ ['--i' as string]: i }} />)}</g>
      <g className="map-nodes">{nodes.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r="9" className="ring" /><circle r="3.2" /></g>)}</g>
    </svg>
    <figcaption>Illustrative only. The lines and markers do not represent specific countries, locations or shipping routes.</figcaption>
  </figure>
);
