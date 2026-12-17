import * as THREE from 'three';
import { drivewayCorners, drivewayThreshold } from '#lib/cad/driveway.js';
import type { FloorLevel } from '#lib/cad/types.js';

export function buildTerrain(levels: FloorLevel[]): THREE.Group {
	const terrain = new THREE.Group();
	const ground = new THREE.Shape();
	ground.moveTo(-80, -80);
	ground.lineTo(80, -80);
	ground.lineTo(80, 80);
	ground.lineTo(-80, 80);
	ground.closePath();

	for (const level of levels) {
		for (const op of level.openings) {
			if (!op.rampRunM) continue;
			const wall = level.walls.find(w => w.id === op.wallId);
			if (!wall) continue;
			const corners = drivewayCorners(wall, op, level.elevationM);
			if (!corners) continue;
			ground.holes.push(new THREE.Path(corners.map(p => new THREE.Vector2(p.x, -p.y))));

			// Two low corners at the threshold, two at grade, then the retaining wall tops.
			const vertices = [...corners, corners[0], corners[1]].map((p, i) =>
				new THREE.Vector3(p.x, i < 2 ? drivewayThreshold(wall, op, level.elevationM) + 0.01 : 0, p.y)
			);
			const geometry = new THREE.BufferGeometry().setFromPoints(vertices);
			geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 1, 5, 2]);
			geometry.computeVertexNormals();
			const ramp = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
				color: '#939aa3', side: THREE.DoubleSide, flatShading: true
			}));
			ramp.receiveShadow = true;
			terrain.add(ramp);
		}
	}

	const surface = new THREE.Mesh(
		new THREE.ShapeGeometry(ground),
		new THREE.MeshStandardMaterial({ color: '#E4E7EC', roughness: 0.95 })
	);
	surface.rotation.x = -Math.PI / 2;
	surface.position.y = -0.005;
	surface.receiveShadow = true;
	terrain.add(surface);
	if (!ground.holes.length) {
		const grid = new THREE.GridHelper(80, 80, 0xcbd2dc, 0xd8dde4);
		grid.position.y = 0.001;
		terrain.add(grid);
	}
	return terrain;
}
