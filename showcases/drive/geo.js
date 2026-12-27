import * as THREE from 'three';
// join plain (not indexed) geometries that share the same attributes
export function mergeGeo(L) { const g = new THREE.BufferGeometry(); for (const k in L[0].attributes) { const w = L[0].attributes[k].itemSize, n = L.reduce((a, q) => a + q.attributes[k].count, 0), A = new Float32Array(n * w); let o = 0; for (const q of L) { A.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(A, w)); } return g; }
