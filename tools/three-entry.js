// The parts of three.js that Science Quest uses. tools/build-three.sh bundles
// this into js/vendor/three.min.js as a plain script that sets window.THREE.
// Add a name here (and rebuild) before using a new three.js class.
export {
  WebGLRenderer, Scene, Color, PerspectiveCamera, Object3D, Group, Mesh, InstancedMesh, Points, Sprite, LineSegments,
  SphereGeometry, IcosahedronGeometry, ConeGeometry, CylinderGeometry, BoxGeometry, TorusGeometry, PlaneGeometry, EdgesGeometry, BufferGeometry, BufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, PointsMaterial, SpriteMaterial, LineBasicMaterial,
  AmbientLight, HemisphereLight, DirectionalLight,
  CanvasTexture, Raycaster, Vector2, Vector3, Plane, Shape, ExtrudeGeometry, LatheGeometry, TubeGeometry, CapsuleGeometry, DodecahedronGeometry, ShapeGeometry,
  CatmullRomCurve3, QuadraticBezierCurve3, PointLight, SpotLight, MathUtils, CircleGeometry,
  SRGBColorSpace, ACESFilmicToneMapping, AdditiveBlending, BackSide, DoubleSide, PCFSoftShadowMap, REVISION,
} from "three";
