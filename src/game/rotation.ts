import type { PlayerPosition } from './types';

const POSITIONS: PlayerPosition[] = ['bottom', 'left', 'top', 'right'];

/**
 * Given a logical position and the local player's logical position,
 * return where it should appear on screen.
 * E.g., if I'm 'top', then rotatePosition('top', 'top') → 'bottom' (I see myself at bottom)
 */
export function rotatePosition(
  logicalPosition: PlayerPosition,
  myPosition: PlayerPosition
): PlayerPosition {
  const offset = POSITIONS.indexOf(myPosition);
  const logicalIdx = POSITIONS.indexOf(logicalPosition);
  const screenIdx = (logicalIdx - offset + 4) % 4;
  return POSITIONS[screenIdx];
}

/**
 * Returns a map from screen position → logical position.
 * E.g., getScreenLayout('top') → { bottom: 'top', left: 'right', top: 'bottom', right: 'left' }
 */
export function getScreenLayout(myPosition: PlayerPosition): Record<PlayerPosition, PlayerPosition> {
  const layout = {} as Record<PlayerPosition, PlayerPosition>;
  for (const logical of POSITIONS) {
    const screen = rotatePosition(logical, myPosition);
    layout[screen] = logical;
  }
  return layout;
}
