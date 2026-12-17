import { expect, it } from 'vitest';
import { Raycaster, Vector3 } from 'three';
import { createBlankPlan } from '#lib/cad/templates.js';
import { getActiveLevel } from '#lib/cad/levels.js';
import { buildTerrain } from './terrain.js';

it('cuts the ground above the driveway and slopes down to the garage threshold', () => {
	const level = getActiveLevel(createBlankPlan('Garage'));
	level.elevationM = -1.24;
	level.walls = [{
		baseOffsetM: -0.5,
		id: 'west', x1: 0, y1: 4, x2: 0, y2: 0, height: 2.18,
		thickness: 0.35, exterior: true, material: 'brick'
	}];
	level.openings = [{
		id: 'gate', wallId: 'west', kind: 'door_double', t: 0.5, width: 2.5,
		height: 2, sillHeight: 0, swingDir: 1, swingSide: 1, rampRunM: -8
	}];
	const terrain = buildTerrain([level]);
	terrain.updateMatrixWorld(true);
	const at = (x: number, z: number) =>
		new Raycaster(new Vector3(x, 2, z), new Vector3(0, -1, 0)).intersectObject(terrain)[0].point.y;
	expect(at(-4, 2)).toBeCloseTo(-0.865);
	expect(at(-0.01, 2)).toBeCloseTo(-1.73);
	expect(at(-4, 4)).toBeCloseTo(-0.005);
	expect(at(4, 2)).toBeCloseTo(-0.005);
});
