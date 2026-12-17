import { isDoorKind, wallLength } from './geometry.js';
import type { Opening, Wall } from './types.js';

export function drivewayThreshold(wall: Wall, opening: Opening, floorElevation: number): number {
	return floorElevation + (wall.baseOffsetM ?? 0) + opening.sillHeight;
}

export function drivewayCorners(wall: Wall, opening: Opening, elevation: number) {
	const run = opening.rampRunM;
	if (!run || !Number.isFinite(run) || Math.abs(run) > 100 || drivewayThreshold(wall, opening, elevation) >= 0 ||
		!isDoorKind(opening.kind)) return null;

	const length = wallLength(wall);
	if (length < 0.01) return null;
	const dx = (wall.x2 - wall.x1) / length;
	const dy = (wall.y2 - wall.y1) / length;
	const half = opening.width / 2;
	const center = length * opening.t;
	const point = (along: number, across: number) => ({
		x: wall.x1 + dx * along - dy * across,
		y: wall.y1 + dy * along + dx * across
	});
	return [
		point(center - half, 0), point(center + half, 0),
		point(center + half, run), point(center - half, run)
	];
}
