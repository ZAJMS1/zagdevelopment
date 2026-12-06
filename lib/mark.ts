/**
 * The ZAG mark, traced from the original logo artwork into seven flat pieces.
 * Shared by the SVG logo and the 3D hero so both stay identical.
 *
 * Coordinates are image space (y points down), inside a 702 x 474 box.
 */
export type MarkTone = "navy" | "silver" | "graphite";

export interface MarkPiece {
  tone: MarkTone;
  points: [number, number][];
}

export const MARK_BOX = { x: 18, y: 16, width: 702, height: 474 };

export const MARK_PIECES: MarkPiece[] = [
  { tone: "graphite", points: [[20, 18], [135, 18], [275, 188], [215, 252]] },
  { tone: "navy", points: [[145, 18], [610, 18], [385, 250]] },
  { tone: "silver", points: [[620, 18], [718, 18], [440, 305], [392, 258]] },
  { tone: "navy", points: [[22, 488], [165, 488], [362, 278], [295, 212]] },
  { tone: "silver", points: [[168, 488], [285, 488], [428, 340], [366, 280]] },
  { tone: "graphite", points: [[288, 488], [586, 488], [428, 340]] },
  { tone: "graphite", points: [[460, 325], [525, 262], [718, 488], [600, 488]] },
];
