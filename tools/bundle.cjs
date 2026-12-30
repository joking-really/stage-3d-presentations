const fs=require('fs'),es=require('esbuild')
let src=`
export {TextureLoader,LoadingManager,WebGLRenderer,Scene,Group,Vector3,Mesh,Matrix4,MeshStandardMaterial,MeshBasicMaterial,Color,BoxGeometry,PlaneGeometry,SphereGeometry,TubeGeometry,CylinderGeometry,ConeGeometry,ExtrudeGeometry,Shape,TorusGeometry,CircleGeometry,IcosahedronGeometry,OctahedronGeometry,LatheGeometry,Vector2,CatmullRomCurve3,DoubleSide,BufferGeometry,Float32BufferAttribute,CanvasTexture,SRGBColorSpace,MathUtils,InstancedMesh,TorusKnotGeometry,EdgesGeometry,LineSegments,LineBasicMaterial,PerspectiveCamera,HemisphereLight,DirectionalLight,PMREMGenerator,Box3,Texture,AmbientLight,PointLight} from 'three';
export {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';`
let out=es.buildSync({stdin:{contents:src,resolveDir:__dirname},minify:true,format:'iife',bundle:true,write:false,globalName:'StageGL',target:'es2020',legalComments:'inline'}).outputFiles[0].text
let p=require('node:path').resolve(__dirname,'../skills/stage-3d-presentations/assets')+'/'
const lic=fs.readFileSync(require.resolve('three').replace('build/three.cjs','LICENSE'),'utf8')
fs.writeFileSync(p+'three.js','/* Three.js r171 | bundled runtime subset\n'+lic+'*/\n'+out)
console.log(out.length)
