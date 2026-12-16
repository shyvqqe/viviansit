import * as THREE from 'three';
import {
  VIVIAN_SYSTEM_LAYERS,
  VivianModuleId,
  computeCoreKinematics,
  computeLayerExplosion,
} from './vivianLogic';
import { VivianMaterials } from './materials';

export interface VivianSpatialSculpture {
  root: THREE.Group;
  sculpturePivot: THREE.Group;
  layers: Map<VivianModuleId, THREE.Group>;
  interactables: THREE.Object3D[];
  updateKinematics: (
    elapsed: number,
    boostActive: boolean,
    explodeProgress: number,
  ) => void;
  getMaterialsForModule: (moduleId: VivianModuleId | null) => THREE.Material[];
  dispose: () => void;
}

const _dummy = new THREE.Object3D();

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createHollowRectShape(
  outerW: number,
  outerH: number,
  outerR: number,
  innerW: number,
  innerH: number,
  innerR: number,
): THREE.Shape {
  const shape = createRoundedRectShape(outerW, outerH, outerR);
  const hole = new THREE.Path();
  const hw = innerW / 2;
  const hh = innerH / 2;
  const r = Math.min(innerR, hw, hh);
  hole.moveTo(-hw + r, -hh);
  hole.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
  hole.lineTo(-hw, hh - r);
  hole.quadraticCurveTo(-hw, hh, -hw + r, hh);
  hole.lineTo(hw - r, hh);
  hole.quadraticCurveTo(hw, hh, hw, hh - r);
  hole.lineTo(hw, -hh + r);
  hole.quadraticCurveTo(hw, -hh, hw - r, -hh);
  hole.lineTo(-hw + r, -hh);
  shape.holes.push(hole);
  return shape;
}

function createSlabXY(
  w: number,
  h: number,
  r: number,
  depth: number,
  bevel = 0.025,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(createRoundedRectShape(w, h, r), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function tagLayer(group: THREE.Object3D, moduleId: VivianModuleId, interactables: THREE.Object3D[]) {
  group.userData.moduleId = moduleId;
  group.traverse((child) => {
    child.userData.moduleId = moduleId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
      interactables.push(child);
    }
  });
}

export function createVivianSpatialSculpture(
  materials: VivianMaterials,
  enableShadows: boolean,
): VivianSpatialSculpture {
  const disposables: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };

  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const layers = new Map<VivianModuleId, THREE.Group>();

  // -------------------------------------------------------------------------
  // ARCHITECTURAL STUDIO PLINTH FLOOR (Concentric CAD Rings + 48 Radial Ticks)
  // -------------------------------------------------------------------------
  const floorY = -1.68;
  const floorMesh = new THREE.Mesh(
    track(new THREE.CircleGeometry(42, 64)).rotateX(-Math.PI / 2),
    materials.floorMat,
  );
  floorMesh.position.y = floorY;
  floorMesh.receiveShadow = enableShadows;
  root.add(floorMesh);

  const outerRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.78, 1.805, 96)).rotateX(-Math.PI / 2),
    materials.floorRingMat,
  );
  outerRing.position.y = floorY + 0.012;
  root.add(outerRing);

  const innerRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.24, 1.258, 96)).rotateX(-Math.PI / 2),
    materials.floorRingMat,
  );
  innerRing.position.y = floorY + 0.012;
  root.add(innerRing);

  // 48 instanced precision radial CAD measurement ticks on turntable ring
  const tickGeo = track(new THREE.BoxGeometry(0.014, 0.004, 0.09));
  const tickMesh = new THREE.InstancedMesh(tickGeo, materials.floorTickMat, 48);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = i % 4 === 0 ? 1.88 : 1.84;
    _dummy.position.set(Math.cos(a) * rad, floorY + 0.014, Math.sin(a) * rad);
    _dummy.rotation.set(0, -a + Math.PI / 2, 0);
    _dummy.scale.set(1, 1, i % 4 === 0 ? 1.5 : 0.75);
    _dummy.updateMatrix();
    tickMesh.setMatrixAt(i, _dummy.matrix);
  }
  tickMesh.instanceMatrix.needsUpdate = true;
  tickMesh.computeBoundingSphere();
  root.add(tickMesh);

  const contactShadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(2.75, 48)).rotateX(-Math.PI / 2),
    materials.contactShadowMat,
  );
  contactShadow.position.y = floorY + 0.01;
  root.add(contactShadow);

  const sculpturePivot = new THREE.Group();
  root.add(sculpturePivot);

  // -------------------------------------------------------------------------
  // SWEPT ARCHITECTURAL ORBITAL ARCS + FLOATING HARDWARE SATELLITES
  // -------------------------------------------------------------------------
  const orbitalRig = new THREE.Group();
  sculpturePivot.add(orbitalRig);

  const arcPrimary = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.62, 0.011, 12, 96)),
    materials.orbitalArcMat,
  );
  arcPrimary.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
  orbitalRig.add(arcPrimary);

  const arcSecondary = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.44, 0.008, 12, 96)),
    materials.orbitalArcMat,
  );
  arcSecondary.rotation.set(-Math.PI * 0.28, -Math.PI * 0.18, 0.25);
  orbitalRig.add(arcSecondary);

  // Satellite 1 (Lower-Left): Studio Audio 24/7 DAC Pod (/play YouTube)
  const audioSatellite = new THREE.Group();
  const audioBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.24, 0.30, 32)),
    materials.unibodyAluminumMat,
  );
  audioBody.castShadow = enableShadows;
  const audioTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 32)),
    materials.graphiteChassisMat,
  );
  audioTop.position.y = 0.155;
  const audioRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.145, 0.013, 10, 32)).rotateX(Math.PI / 2),
    materials.accentLimeMat,
  );
  audioRing.position.y = 0.178;
  audioSatellite.add(audioBody, audioTop, audioRing);
  audioSatellite.position.set(-1.38, -0.72, 0.34);
  audioSatellite.rotation.set(0.24, 0.35, -0.18);
  tagLayer(audioSatellite, 'modules', interactables);
  orbitalRig.add(audioSatellite);

  // Satellite 2 (Upper-Right): Guard & VirusTotal Security Enclave Shield
  const guardSatellite = new THREE.Group();
  const guardCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.22, 0.15, 6)).rotateX(Math.PI / 2),
    materials.graphiteChassisMat,
  );
  guardCore.castShadow = enableShadows;
  const guardRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.235, 0.017, 10, 6)),
    materials.unibodyAluminumMat,
  );
  const guardBeacon = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.075, 0)),
    materials.accentLimeMat,
  );
  guardBeacon.position.z = 0.09;
  guardSatellite.add(guardCore, guardRim, guardBeacon);
  guardSatellite.position.set(1.30, 0.78, 0.24);
  guardSatellite.rotation.set(-0.18, -0.35, 0.12);
  tagLayer(guardSatellite, 'gateway', interactables);
  orbitalRig.add(guardSatellite);

  // Satellite 3 (Lower-Right): Database / Casino NVMe Tensor Module
  const dbSatellite = new THREE.Group();
  const dbStick = new THREE.Mesh(
    track(createSlabXY(0.42, 0.20, 0.045, 0.065, 0.014)),
    materials.matteCeramicMat,
  );
  dbStick.castShadow = enableShadows;
  const dbHeatsink = new THREE.Mesh(
    track(createSlabXY(0.30, 0.13, 0.025, 0.085, 0.01)),
    materials.graphiteChassisMat,
  );
  const dbPins = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.03, 0.024)),
    materials.copperBusMat,
  );
  dbPins.position.y = -0.11;
  dbSatellite.add(dbStick, dbHeatsink, dbPins);
  dbSatellite.position.set(1.32, -0.66, -0.18);
  dbSatellite.rotation.set(0.18, -0.4, -0.22);
  tagLayer(dbSatellite, 'database', interactables);
  orbitalRig.add(dbSatellite);

  // Precision steel CAD alignment guide rails (fade in during explosion)
  const railGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 3.85, 12)).rotateX(Math.PI / 2);
  const railMesh = new THREE.InstancedMesh(railGeo, materials.stainlessPinMat, 4);
  const railCoords: [number, number][] = [
    [-0.84, 0.84],
    [0.84, 0.84],
    [-0.84, -0.84],
    [0.84, -0.84],
  ];
  railCoords.forEach(([rx, ry], i) => {
    _dummy.position.set(rx, ry, 0);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    railMesh.setMatrixAt(i, _dummy.matrix);
  });
  railMesh.instanceMatrix.needsUpdate = true;
  railMesh.computeBoundingSphere();
  sculpturePivot.add(railMesh);

  // -------------------------------------------------------------------------
  // LAYER 0 (BACK): 01 · HOSTING & CLOUD NODE (Heatsink fins + Copper heatpipes)
  // -------------------------------------------------------------------------
  const hostingGroup = new THREE.Group();
  const hostingZ = -0.34;

  const hostingHousing = new THREE.Mesh(
    track(createSlabXY(1.98, 1.98, 0.27, 0.13, 0.03)),
    materials.graphiteChassisMat,
  );
  hostingHousing.position.z = hostingZ;
  hostingHousing.castShadow = enableShadows;
  hostingGroup.add(hostingHousing);

  const hostingScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.76, 1.76)),
    materials.hostingFaceMat,
  );
  hostingScreen.position.z = hostingZ + 0.10;
  hostingGroup.add(hostingScreen);

  // 14 CNC aluminum heatsink blades on rear
  const finGeo = track(new THREE.BoxGeometry(0.036, 1.46, 0.075));
  const finMesh = new THREE.InstancedMesh(finGeo, materials.unibodyAluminumMat, 14);
  for (let i = 0; i < 14; i++) {
    const fx = -0.72 + (i / 13) * 1.44;
    _dummy.position.set(fx, 0, hostingZ - 0.10);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    finMesh.setMatrixAt(i, _dummy.matrix);
  }
  finMesh.instanceMatrix.needsUpdate = true;
  finMesh.computeBoundingSphere();
  hostingGroup.add(finMesh);

  // Dual copper thermal bus bars across rear heatsink
  const pipeGeo = track(new THREE.BoxGeometry(1.56, 0.045, 0.035));
  const pipeTop = new THREE.Mesh(pipeGeo, materials.copperBusMat);
  pipeTop.position.set(0, 0.42, hostingZ - 0.13);
  const pipeBot = new THREE.Mesh(pipeGeo, materials.copperBusMat);
  pipeBot.position.set(0, -0.42, hostingZ - 0.13);
  hostingGroup.add(pipeTop, pipeBot);

  const screwGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 16)).rotateX(Math.PI / 2);
  const screwMesh = new THREE.InstancedMesh(screwGeo, materials.unibodyAluminumMat, 4);
  railCoords.forEach(([sx, sy], i) => {
    _dummy.position.set(sx * 1.02, sy * 1.02, hostingZ - 0.095);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    screwMesh.setMatrixAt(i, _dummy.matrix);
  });
  screwMesh.instanceMatrix.needsUpdate = true;
  screwMesh.computeBoundingSphere();
  hostingGroup.add(screwMesh);

  tagLayer(hostingGroup, 'hosting', interactables);
  layers.set('hosting', hostingGroup);
  sculpturePivot.add(hostingGroup);

  // -------------------------------------------------------------------------
  // LAYER 1: 02 · DISCORD GATEWAY v10 (CNC Aluminum Frame + Gold Edge Pins)
  // -------------------------------------------------------------------------
  const gatewayGroup = new THREE.Group();
  const gatewayZ = -0.15;

  const gatewaySlab = new THREE.Mesh(
    track(createSlabXY(1.98, 1.98, 0.27, 0.065, 0.025)),
    materials.unibodyAluminumMat,
  );
  gatewaySlab.position.z = gatewayZ;
  gatewaySlab.castShadow = enableShadows;
  gatewayGroup.add(gatewaySlab);

  const gatewayFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.74, 1.74)),
    materials.gatewayFaceMat,
  );
  gatewayFace.position.z = gatewayZ + 0.06;
  gatewayGroup.add(gatewayFace);

  const pinGeo = track(new THREE.BoxGeometry(0.03, 0.09, 0.03));
  const pinMesh = new THREE.InstancedMesh(pinGeo, materials.copperBusMat, 12);
  for (let i = 0; i < 12; i++) {
    _dummy.position.set(-0.44 + i * 0.08, 1.01, gatewayZ);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    pinMesh.setMatrixAt(i, _dummy.matrix);
  }
  pinMesh.instanceMatrix.needsUpdate = true;
  pinMesh.computeBoundingSphere();
  gatewayGroup.add(pinMesh);

  tagLayer(gatewayGroup, 'gateway', interactables);
  layers.set('gateway', gatewayGroup);
  sculpturePivot.add(gatewayGroup);

  // -------------------------------------------------------------------------
  // LAYER 2: 03 · DATABASE & CACHE (Ceramic Substrate + Brushed Tabs)
  // -------------------------------------------------------------------------
  const databaseGroup = new THREE.Group();
  const databaseZ = 0.02;

  const databaseSlab = new THREE.Mesh(
    track(createSlabXY(1.92, 1.92, 0.25, 0.055, 0.02)),
    materials.matteCeramicMat,
  );
  databaseSlab.position.z = databaseZ;
  databaseSlab.castShadow = enableShadows;
  databaseGroup.add(databaseSlab);

  const databaseFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.70, 1.70)),
    materials.databaseFaceMat,
  );
  databaseFace.position.z = databaseZ + 0.05;
  databaseGroup.add(databaseFace);

  const tabGeo = track(new THREE.BoxGeometry(0.045, 0.56, 0.075));
  const leftTab = new THREE.Mesh(tabGeo, materials.unibodyAluminumMat);
  leftTab.position.set(-0.96, 0, databaseZ);
  const rightTab = new THREE.Mesh(tabGeo, materials.unibodyAluminumMat);
  rightTab.position.set(0.96, 0, databaseZ);
  databaseGroup.add(leftTab, rightTab);

  tagLayer(databaseGroup, 'database', interactables);
  layers.set('database', databaseGroup);
  sculpturePivot.add(databaseGroup);

  // -------------------------------------------------------------------------
  // LAYER 3: 04 · BOT MODULES & AI ENGINE (SoC Logic Board + Gyro Prism)
  // -------------------------------------------------------------------------
  const modulesGroup = new THREE.Group();
  const modulesZ = 0.18;

  const modulesSlab = new THREE.Mesh(
    track(createSlabXY(1.9, 1.9, 0.24, 0.055, 0.02)),
    materials.graphiteChassisMat,
  );
  modulesSlab.position.z = modulesZ;
  modulesSlab.castShadow = enableShadows;
  modulesGroup.add(modulesSlab);

  const modulesFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.72, 1.72)),
    materials.modulesFaceMat,
  );
  modulesFace.position.z = modulesZ + 0.05;
  modulesGroup.add(modulesFace);

  const engineBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.045, 0.065)),
    materials.accentLimeMat,
  );
  engineBar.position.set(0.50, 0.96, modulesZ);
  const copperTrace = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.62, 0.025, 0.06)),
    materials.copperBusMat,
  );
  copperTrace.position.set(-0.32, 0.96, modulesZ);
  modulesGroup.add(engineBar, copperTrace);

  const neuralRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.15, 0.016, 14, 36)),
    materials.unibodyAluminumMat,
  );
  neuralRing.position.set(0.66, 0.66, modulesZ + 0.09);
  const neuralPrism = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.085, 0)),
    materials.accentLimeMat,
  );
  neuralPrism.position.set(0.66, 0.66, modulesZ + 0.09);
  modulesGroup.add(neuralRing, neuralPrism);

  tagLayer(modulesGroup, 'modules', interactables);
  layers.set('modules', modulesGroup);
  sculpturePivot.add(modulesGroup);

  // -------------------------------------------------------------------------
  // LAYER 4 (FRONT): 05 · UNIBODY CNC BEZEL + SIDE VENTS + LIVE OLED DISPLAY
  // -------------------------------------------------------------------------
  const clientGroup = new THREE.Group();
  const clientZ = 0.34;

  const outerBezelGeo = track(
    new THREE.ExtrudeGeometry(createHollowRectShape(2.14, 2.14, 0.32, 1.88, 1.88, 0.24), {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 20,
    }).translate(0, 0, -0.055),
  );
  outerBezelGeo.computeVertexNormals();
  const outerBezel = new THREE.Mesh(outerBezelGeo, materials.unibodyAluminumMat);
  outerBezel.position.z = clientZ + 0.02;
  outerBezel.castShadow = enableShadows;
  clientGroup.add(outerBezel);

  const sideBtnGeo = track(new THREE.BoxGeometry(0.03, 0.28, 0.045));
  const sideButton = new THREE.Mesh(sideBtnGeo, materials.graphiteChassisMat);
  sideButton.position.set(1.09, 0.24, clientZ + 0.02);
  const sideAccent = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.03, 0.11, 0.045)),
    materials.accentLimeMat,
  );
  sideAccent.position.set(1.09, -0.06, clientZ + 0.02);
  clientGroup.add(sideButton, sideAccent);

  const ventGeo = track(new THREE.BoxGeometry(0.045, 0.025, 0.04));
  const ventMesh = new THREE.InstancedMesh(ventGeo, materials.graphiteChassisMat, 8);
  for (let i = 0; i < 8; i++) {
    _dummy.position.set(-0.35 + i * 0.10, -1.085, clientZ + 0.02);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    ventMesh.setMatrixAt(i, _dummy.matrix);
  }
  ventMesh.instanceMatrix.needsUpdate = true;
  ventMesh.computeBoundingSphere();
  clientGroup.add(ventMesh);

  const clientChassis = new THREE.Mesh(
    track(createSlabXY(1.94, 1.94, 0.24, 0.05, 0.015)),
    materials.graphiteChassisMat,
  );
  clientChassis.position.z = clientZ;
  clientGroup.add(clientChassis);

  const displayFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.76, 1.76)),
    materials.coreDisplayMat,
  );
  displayFace.position.z = clientZ + 0.048;
  clientGroup.add(displayFace);

  tagLayer(clientGroup, 'client', interactables);
  layers.set('client', clientGroup);
  sculpturePivot.add(clientGroup);

  // =========================================================================
  // ZERO-GC KINEMATICS & ORBITAL SATELLITE DYNAMICS
  // =========================================================================
  const totalLayers = VIVIAN_SYSTEM_LAYERS.length;

  const updateKinematics = (
    elapsed: number,
    boostActive: boolean,
    explodeProgress: number,
  ) => {
    const k = computeCoreKinematics(elapsed, boostActive);

    sculpturePivot.position.y = k.floatBob;
    neuralPrism.rotation.y = k.innerPrismAngle;
    neuralPrism.rotation.x = k.innerPrismAngle * 0.5;
    neuralRing.rotation.z = k.outerRingAngle;

    // Orbital arcs & floating hardware satellites breathe & expand smoothly with 100% explode
    const expand = 1 + explodeProgress * 0.18;
    orbitalRig.scale.setScalar(expand);
    arcPrimary.rotation.z = elapsed * 0.16;
    arcSecondary.rotation.z = -elapsed * 0.22;

    audioSatellite.position.y = -0.72 + Math.sin(elapsed * 1.45) * 0.05;
    audioSatellite.rotation.y = 0.35 + elapsed * 0.25;

    guardSatellite.position.y = 0.78 + Math.cos(elapsed * 1.25) * 0.05;
    guardBeacon.rotation.y = elapsed * 0.9;
    guardBeacon.rotation.x = elapsed * 0.45;

    dbSatellite.position.y = -0.66 + Math.sin(elapsed * 1.65 + 1.8) * 0.045;
    dbSatellite.rotation.z = -0.22 + Math.sin(elapsed * 0.8) * 0.06;

    const railAlpha = THREE.MathUtils.clamp((explodeProgress - 0.08) / 0.35, 0, 0.78);
    materials.stainlessPinMat.opacity = railAlpha;
    railMesh.visible = railAlpha > 0.01;
    railMesh.scale.z = Math.max(0.2, explodeProgress);

    for (const layerSpec of VIVIAN_SYSTEM_LAYERS) {
      const grp = layers.get(layerSpec.id);
      if (!grp) continue;
      const offset = computeLayerExplosion(layerSpec.layerIndex, totalLayers, explodeProgress);
      grp.position.set(0, offset.y, offset.z);
    }
  };

  const getMaterialsForModule = (moduleId: VivianModuleId | null): THREE.Material[] => {
    switch (moduleId) {
      case 'hosting':
        return [materials.graphiteChassisMat, materials.copperBusMat];
      case 'gateway':
        return [materials.unibodyAluminumMat, materials.copperBusMat];
      case 'database':
        return [materials.matteCeramicMat];
      case 'modules':
        return [materials.accentLimeMat];
      case 'client':
        return [materials.unibodyAluminumMat];
      default:
        return [];
    }
  };

  return {
    root,
    sculpturePivot,
    layers,
    interactables,
    updateKinematics,
    getMaterialsForModule,
    dispose: () => {
      for (const g of disposables) g.dispose();
    },
  };
}
