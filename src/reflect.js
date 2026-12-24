import * as THREE from 'three';
// Planar water reflection: the scene is rendered a second time from a camera mirrored at the water surface into a texture,
// which the water shader samples (with wave distortion). Quality: 0 off, 1 half resolution every second frame, 2 full every frame.
export function createReflection(renderer, scene, mainCamera, waterU, hide) {
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType }); rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const vcam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), clip = [plane];
  const mirrorPos = new THREE.Vector3(), normal = new THREE.Vector3(0, 1, 0), view = new THREE.Vector3(), target = new THREE.Vector3(), lookAt = new THREE.Vector3(), rot = new THREE.Matrix4();
  const bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), size = new THREE.Vector2();
  waterU.uRefl.value = rt.texture;
  const last=new THREE.Vector3(Infinity,0,0),rotation=new THREE.Quaternion();
  let frame=0,levelY=Infinity;
  function render(level, waterY, camera=mainCamera) {
    waterU.uReflOn.value = 0; if (!level || waterY == null) return; waterU.uReflY.value = waterY;
    if (camera.position.y < waterY + .05) return; // under water: nothing to mirror
    renderer.getDrawingBufferSize(size); const k = level >= 2 ? .75 : .5, w = Math.max(64, Math.floor(size.x * k)), h = Math.max(64, Math.floor(size.y * k));
    const resize=rt.width!==w||rt.height!==h;
    if(resize)rt.setSize(w,h);
    const changed=resize||Math.abs(waterY-levelY)>.09||last.distanceToSquared(camera.position)>.55||rotation.angleTo(camera.quaternion)>.08;
    if(changed)frame=1;
    frame++; if (level < 2 && frame % 2) { waterU.uReflOn.value = 1; return; } // reuse last frame's picture
    levelY=waterY;last.copy(camera.position);rotation.copy(camera.quaternion);
    mirrorPos.set(camera.position.x, waterY, camera.position.z);
    view.subVectors(mirrorPos, camera.position).reflect(normal).negate().add(mirrorPos);
    rot.extractRotation(camera.matrixWorld); lookAt.set(0, 0, -1).applyMatrix4(rot).add(camera.position);
    target.subVectors(mirrorPos, lookAt).reflect(normal).negate().add(mirrorPos);
    vcam.position.copy(view); vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal); vcam.lookAt(target);
    vcam.fov = camera.fov; vcam.aspect = camera.aspect; vcam.near = camera.near; vcam.far = Math.min(camera.far, level >= 2 ? 600 : 260); vcam.updateProjectionMatrix(); vcam.updateMatrixWorld();
    waterU.uReflMat.value.copy(bias).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
    plane.set(normal, -waterY - .03);
    const hidden = hide().filter(o => o && o.visible); hidden.forEach(o => o.visible = false);
    const sh = renderer.shadowMap.autoUpdate, oldClip = renderer.clippingPlanes, oldRT = renderer.getRenderTarget();
    renderer.shadowMap.autoUpdate = false; renderer.clippingPlanes = clip;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, vcam);
    renderer.setRenderTarget(oldRT); renderer.clippingPlanes = oldClip; renderer.shadowMap.autoUpdate = sh; hidden.forEach(o => o.visible = true);
    waterU.uReflOn.value = 1;
  }
  return { render };
}
