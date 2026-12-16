import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { createVivianMaterials } from '../three/materials';
import { createVivianTextures } from '../three/textures';
import { createVivianSpatialSculpture } from '../three/vivianCoreModel';
import {
  LocaleCode,
  STUDIO_FINISHES,
  StudioFinishId,
  VIVIAN_SYSTEM_LAYERS,
  VivianModuleId,
  WorkspaceTabId,
  computeScrollStage,
  dampValue,
} from '../three/vivianLogic';

interface VivianViewportProps {
  scrollProgressRef: MutableRefObject<number>;
  explodeOverride: number | null;
  finishId: StudioFinishId;
  selectedModuleId: VivianModuleId | null;
  displayTab: WorkspaceTabId;
  locale: LocaleCode;
  boostActive: boolean;
  resetViewSeq: number;
  onSelectModule: (moduleId: VivianModuleId | null) => void;
  onReady?: () => void;
}

const _pointer = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function VivianViewport({
  scrollProgressRef,
  explodeOverride,
  finishId,
  selectedModuleId,
  displayTab,
  locale,
  boostActive,
  resetViewSeq,
  onSelectModule,
  onReady,
}: VivianViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    explodeOverride,
    finishId,
    selectedModuleId,
    displayTab,
    locale,
    boostActive,
  });
  stateRef.current = {
    explodeOverride,
    finishId,
    selectedModuleId,
    displayTab,
    locale,
    boostActive,
  };

  const callbacksRef = useRef({ onSelectModule, onReady });
  callbacksRef.current = { onSelectModule, onReady };

  const dragStateRef = useRef({
    dragging: false,
    userRotated: false,
    targetYaw: -0.22,
    targetPitch: 0.06,
    currentYaw: -0.22,
    currentPitch: 0.06,
    parallaxX: 0,
    parallaxY: 0,
  });

  const sceneRefsRef = useRef<{
    applyFinish: (f: StudioFinishId) => void;
    applySelectedModule: (m: VivianModuleId | null) => void;
    applyDisplayScreen: (tabId: WorkspaceTabId, loc: LocaleCode) => void;
  } | null>(null);

  useEffect(() => {
    sceneRefsRef.current?.applyFinish(finishId);
  }, [finishId]);

  useEffect(() => {
    sceneRefsRef.current?.applyDisplayScreen(displayTab, locale);
  }, [displayTab, locale]);

  useEffect(() => {
    sceneRefsRef.current?.applySelectedModule(selectedModuleId);
    if (selectedModuleId) {
      const spec = VIVIAN_SYSTEM_LAYERS.find((m) => m.id === selectedModuleId);
      if (spec) {
        dragStateRef.current.targetYaw = spec.focusRotation.yaw;
        dragStateRef.current.targetPitch = spec.focusRotation.pitch;
        dragStateRef.current.userRotated = false;
      }
    }
  }, [selectedModuleId]);

  useEffect(() => {
    if (resetViewSeq > 0) {
      dragStateRef.current.targetYaw = -0.22;
      dragStateRef.current.targetPitch = 0.06;
      dragStateRef.current.userRotated = false;
    }
  }, [resetViewSeq]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL недоступен в текущем браузере.');
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initFinish = STUDIO_FINISHES[stateRef.current.finishId];
    scene.background = new THREE.Color(initFinish.backgroundHex);
    scene.fog = new THREE.FogExp2(initFinish.fogHex, 0.04);

    // Studio PBR environment reflection on all devices
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.15;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const computeFov = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect < 0.78) return 52;
      if (aspect < 1.1) return 44;
      return 36;
    };

    const camera = new THREE.PerspectiveCamera(
      computeFov(width, height),
      width / height,
      0.1,
      100,
    );
    const initStage = computeScrollStage(scrollProgressRef.current, width < 768);
    camera.position.set(...initStage.cameraPos);
    camera.lookAt(...initStage.cameraTarget);

    // High-contrast studio rim lighting for dark-gray-white hardware silhouette
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.75);
    keyLight.position.set(5.4, 7.6, 6.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xf3f6fa, 0x22252b, 0.92);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xdbe6f6, 2.25);
    rimLight.position.set(-5.6, 4.6, -4.4);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxLeft = new THREE.RectAreaLight(0xffffff, 2.8, 5.2, 3.0);
      softboxLeft.position.set(-4.5, 2.5, 3.5);
      softboxLeft.lookAt(0, 0, 0);
      scene.add(softboxLeft);
    }

    const maxAnisotropy = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
    const textures = createVivianTextures(maxAnisotropy);
    textures.updateCoreDisplay(stateRef.current.displayTab, stateRef.current.locale);
    const materials = createVivianMaterials(textures, isSoftwareGl, stateRef.current.finishId);
    const sculpture = createVivianSpatialSculpture(materials, !isSoftwareGl);
    scene.add(sculpture.root);

    sceneRefsRef.current = {
      applyFinish: (f) => {
        const spec = STUDIO_FINISHES[f];
        (scene.background as THREE.Color).setHex(spec.backgroundHex);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.setHex(spec.fogHex);
        }
        materials.applyFinish(f);
      },
      applySelectedModule: (m) => {
        materials.setHighlightedMaterials(sculpture.getMaterialsForModule(m));
      },
      applyDisplayScreen: (tabId, loc) => {
        textures.updateCoreDisplay(tabId, loc);
      },
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster on layer 1 interactables + smooth pointer drag rotation
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastHoverCheck = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragStateRef.current.dragging = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      dragStateRef.current.parallaxX = nx * 0.08;
      dragStateRef.current.parallaxY = ny * 0.05;

      if (dragStateRef.current.dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        dragStateRef.current.userRotated = true;
        dragStateRef.current.targetYaw += dx * 0.0085;
        dragStateRef.current.targetPitch = THREE.MathUtils.clamp(
          dragStateRef.current.targetPitch + dy * 0.006,
          -0.55,
          0.55,
        );
        return;
      }

      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;

      _pointer.set(nx, ny);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(sculpture.interactables, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasDragging = dragStateRef.current.dragging;
      dragStateRef.current.dragging = false;
      if (!wasDragging || Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(sculpture.interactables, false);
      if (hits.length > 0) {
        const moduleId = hits[0].object.userData.moduleId as VivianModuleId | undefined;
        if (moduleId) {
          callbacksRef.current.onSelectModule(
            stateRef.current.selectedModuleId === moduleId ? null : moduleId,
          );
          return;
        }
      }
      if (stateRef.current.selectedModuleId !== null) {
        callbacksRef.current.onSelectModule(null);
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Контекст WebGL был временно приостановлен.');
    };
    const onContextRestored = () => setWebglError(null);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let viewportW = width;
    let viewportH = height;

    const onResize = () => {
      viewportW = container.clientWidth || window.innerWidth;
      viewportH = container.clientHeight || window.innerHeight;
      camera.aspect = viewportW / viewportH;
      camera.fov = computeFov(viewportW, viewportH);
      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, viewportH);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let currentExplode = 0;
    let currentModelX = initStage.modelX;
    let currentModelY = initStage.modelY;
    let currentScale = initStage.modelScale;
    let notifiedReady = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      elapsed += dt;

      const isMobile = viewportW < 768;
      const stage = computeScrollStage(scrollProgressRef.current, isMobile);
      const { explodeOverride: manualExplode, boostActive: boost } = stateRef.current;

      const targetExplode = manualExplode !== null ? manualExplode : stage.scrollExplode;
      currentExplode = dampValue(currentExplode, targetExplode, 7.0, dt);
      currentModelX = dampValue(currentModelX, stage.modelX, 6.5, dt);
      currentModelY = dampValue(currentModelY, stage.modelY, 6.5, dt);
      currentScale = dampValue(currentScale, stage.modelScale, 6.5, dt);

      const dState = dragStateRef.current;
      dState.currentYaw = dampValue(dState.currentYaw, dState.targetYaw, 7.5, dt);
      dState.currentPitch = dampValue(dState.currentPitch, dState.targetPitch, 7.5, dt);

      sculpture.root.position.set(currentModelX, currentModelY, 0);
      sculpture.root.scale.setScalar(currentScale);

      const scrollAddYaw = dState.userRotated ? 0 : stage.scrollYaw;
      sculpture.sculpturePivot.rotation.y =
        dState.currentYaw + scrollAddYaw + dState.parallaxX;
      sculpture.sculpturePivot.rotation.x = dState.currentPitch - dState.parallaxY;

      sculpture.updateKinematics(elapsed, boost, currentExplode);

      _targetCamPos.set(...stage.cameraPos);
      _targetLookAt.set(...stage.cameraTarget);
      camera.position.lerp(_targetCamPos, 1 - Math.exp(-6.0 * dt));
      camera.lookAt(_targetLookAt);

      renderer.render(scene, camera);

      if (!notifiedReady) {
        notifiedReady = true;
        callbacksRef.current.onReady?.();
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      sculpture.dispose();
      materials.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRefsRef.current = null;
    };
  }, [scrollProgressRef]);

  if (webglError) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#1c1e22] px-6 text-center">
        <div className="max-w-md border border-white/15 bg-[#24272d] p-8 rounded-xl">
          <h2 className="font-display text-xl font-semibold text-[#f3f5f7]">
            3D-сцена недоступна
          </h2>
          <p className="mt-3 text-sm text-[#a6adb8] leading-relaxed">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="vivian-viewport"
      className="fixed inset-0 z-0 w-full h-full overflow-hidden bg-[#1c1e22]"
    />
  );
}
