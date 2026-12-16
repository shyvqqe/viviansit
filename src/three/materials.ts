import * as THREE from 'three';
import { STUDIO_FINISHES, StudioFinishId } from './vivianLogic';
import { VivianTextures } from './textures';

export interface VivianMaterials {
  unibodyAluminumMat: THREE.MeshPhysicalMaterial;
  graphiteChassisMat: THREE.MeshPhysicalMaterial;
  copperBusMat: THREE.MeshPhysicalMaterial;
  stainlessPinMat: THREE.MeshStandardMaterial;
  orbitalArcMat: THREE.MeshStandardMaterial;
  accentLimeMat: THREE.MeshPhysicalMaterial;
  hostingFaceMat: THREE.MeshStandardMaterial;
  gatewayFaceMat: THREE.MeshStandardMaterial;
  databaseFaceMat: THREE.MeshStandardMaterial;
  modulesFaceMat: THREE.MeshStandardMaterial;
  coreDisplayMat: THREE.MeshStandardMaterial;
  matteCeramicMat: THREE.MeshStandardMaterial;
  floorMat: THREE.MeshStandardMaterial;
  floorRingMat: THREE.MeshBasicMaterial;
  floorTickMat: THREE.MeshBasicMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  applyFinish: (finishId: StudioFinishId) => void;
  setHighlightedMaterials: (mats: THREE.Material[]) => void;
  dispose: () => void;
}

export function createVivianMaterials(
  textures: VivianTextures,
  _isSoftwareGl: boolean,
  initialFinish: StudioFinishId,
): VivianMaterials {
  const spec = STUDIO_FINISHES[initialFinish];

  // Crisp bright silver-white anodized Apple aluminum
  const unibodyAluminumMat = new THREE.MeshPhysicalMaterial({
    color: spec.unibodyHex,
    metalness: 0.9,
    roughness: 0.19,
    anisotropy: 0.85,
    bumpMap: textures.brushedBump,
    bumpScale: 0.0022,
    clearcoat: 0.28,
    clearcoatRoughness: 0.2,
  });

  // Deep space-graphite CNC chassis
  const graphiteChassisMat = new THREE.MeshPhysicalMaterial({
    color: spec.graphiteHex,
    metalness: 0.72,
    roughness: 0.32,
    bumpMap: textures.brushedBump,
    bumpScale: 0.003,
    clearcoat: 0.26,
    clearcoatRoughness: 0.26,
  });

  // Brushed gold-copper bus traces & heatpipes
  const copperBusMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a35d,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.32,
  });

  // Brushed stainless steel alignment guide pins (visible on explode)
  const stainlessPinMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6de,
    metalness: 0.92,
    roughness: 0.22,
    transparent: true,
    opacity: 0,
  });

  // Sleek titanium architectural orbital arcs
  const orbitalArcMat = new THREE.MeshStandardMaterial({
    color: 0xe2e6ec,
    metalness: 0.88,
    roughness: 0.24,
    transparent: true,
    opacity: 0.42,
  });

  // Signature Vivian botanical-lime precision accents
  const accentLimeMat = new THREE.MeshPhysicalMaterial({
    color: spec.accentHex,
    metalness: 0.34,
    roughness: 0.2,
    emissive: 0x3f6610,
    emissiveIntensity: 0.35,
    clearcoat: 0.45,
    clearcoatRoughness: 0.14,
  });

  const makeScreenMat = (map: THREE.CanvasTexture) =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map,
      metalness: 0.04,
      roughness: 0.52,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.52,
    });

  const hostingFaceMat = makeScreenMat(textures.hostingMap);
  const gatewayFaceMat = makeScreenMat(textures.gatewayMap);
  const databaseFaceMat = makeScreenMat(textures.databaseMap);
  const modulesFaceMat = makeScreenMat(textures.modulesMap);

  // Razor-sharp high-contrast OLED front display
  const coreDisplayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.coreDisplayMap,
    metalness: 0.03,
    roughness: 0.5,
    emissive: 0xffffff,
    emissiveMap: textures.coreDisplayMap,
    emissiveIntensity: 0.56,
  });

  // Crisp off-white brushed ceramic substrate (provides high contrast against dark charcoal)
  const matteCeramicMat = new THREE.MeshStandardMaterial({
    color: 0xeef0f3,
    metalness: 0.08,
    roughness: 0.65,
    bumpMap: textures.stoneBump,
    bumpScale: 0.004,
  });

  // Dark charcoal studio cyclorama floor
  const floorMat = new THREE.MeshStandardMaterial({
    color: spec.floorHex,
    metalness: 0.08,
    roughness: 0.88,
  });

  const floorRingMat = new THREE.MeshBasicMaterial({
    color: 0xe6eaf0,
    transparent: true,
    opacity: 0.14,
  });

  const floorTickMat = new THREE.MeshBasicMaterial({
    color: 0xe6eaf0,
    transparent: true,
    opacity: 0.18,
  });

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  const allMaterials: THREE.Material[] = [
    unibodyAluminumMat,
    graphiteChassisMat,
    copperBusMat,
    stainlessPinMat,
    orbitalArcMat,
    accentLimeMat,
    hostingFaceMat,
    gatewayFaceMat,
    databaseFaceMat,
    modulesFaceMat,
    coreDisplayMat,
    matteCeramicMat,
    floorMat,
    floorRingMat,
    floorTickMat,
    contactShadowMat,
  ];

  const applyFinish = (finishId: StudioFinishId) => {
    const f = STUDIO_FINISHES[finishId];
    unibodyAluminumMat.color.setHex(f.unibodyHex);
    graphiteChassisMat.color.setHex(f.graphiteHex);
    accentLimeMat.color.setHex(f.accentHex);
    floorMat.color.setHex(f.floorHex);
  };

  const setHighlightedMaterials = (mats: THREE.Material[]) => {
    for (const m of allMaterials) {
      if (
        m === coreDisplayMat ||
        m === hostingFaceMat ||
        m === gatewayFaceMat ||
        m === databaseFaceMat ||
        m === modulesFaceMat ||
        m === stainlessPinMat ||
        m === orbitalArcMat ||
        m === floorRingMat ||
        m === floorTickMat
      ) {
        continue;
      }
      if ('emissive' in m && m instanceof THREE.MeshStandardMaterial) {
        const active = mats.includes(m);
        if (m === accentLimeMat) {
          m.emissive.setHex(0x3f6610);
          m.emissiveIntensity = active ? 0.75 : 0.35;
        } else {
          m.emissive.setHex(active ? 0x3b5914 : 0x000000);
          m.emissiveIntensity = active ? 0.32 : 0;
        }
      }
    }
  };

  return {
    unibodyAluminumMat,
    graphiteChassisMat,
    copperBusMat,
    stainlessPinMat,
    orbitalArcMat,
    accentLimeMat,
    hostingFaceMat,
    gatewayFaceMat,
    databaseFaceMat,
    modulesFaceMat,
    coreDisplayMat,
    matteCeramicMat,
    floorMat,
    floorRingMat,
    floorTickMat,
    contactShadowMat,
    applyFinish,
    setHighlightedMaterials,
    dispose: () => {
      for (const m of allMaterials) m.dispose();
    },
  };
}
