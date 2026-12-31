// Pose: lean, twist, chest x, chest z, right hand xyz, left hand xyz, head pitch. x is forward, y to its left, z is up.
export const P = (lean, twist, cx, cz, r, l, head = 0) => [lean, twist, cx, cz, ...r, ...l, head];
