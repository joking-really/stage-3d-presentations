// All media comes from the verified deck payload. Use image elements under the
// offline CSP, including for PNGs stored in GLB buffer views.
async function decodeStageModel(T, asset){
 if(asset.tree)return stagePart(T,asset)
 const manager=new T.LoadingManager()
 let failed=false
 manager.onError=()=>{failed=true}
 manager.setURLModifier(url=>{
  if(url.startsWith('blob:'))return url
  if(Object.hasOwnProperty.call(asset.maps,url))return asset.maps[url]
  throw new Error('Model dependency is missing')
 })
 const loader=new T.GLTFLoader(manager)
 loader.register(parser=>{
  parser.textureLoader=new T.TextureLoader(manager)
  return {name:'StageInlineImages'}
 })
 const buffer=Uint8Array.from(atob(asset.glb),c=>c.charCodeAt(0)).buffer
 const file=await loader.parseAsync(buffer,'')
 if(failed)throw new Error('Model texture failed to load')
 const bounds=new T.Box3().setFromObject(file.scene)
 if(bounds.isEmpty()||!Number.isFinite(bounds.min.length()+bounds.max.length()))throw new Error('Invalid model bounds')
 return file.scene
}

// Expand the licensed LDraw hierarchy into one monochrome mesh. Reverse Y and Z
// together so the part is upright while preserving the handedness of the model.
function stagePart(T,asset){
 const vertices=[]
 function add(path,parent){
  for(const row of asset.tree[path].split('\n')){
   if(!row)continue
   const a=row.split(' '),v=a.slice(2,14).map(Number)
   if(a[0]==='1'){
    const [x,y,z,A,B,C,D,E,F,G,H,I]=v
    add(a[14],parent.clone().multiply(new T.Matrix4().set(A,B,C,x,D,E,F,y,G,H,I,z,0,0,0,1)))
   }else{
    for(const i of (a[0]==='3'?[0,3,6]:[0,3,6,0,6,9])){
     const p=new T.Vector3(v[i],v[i+1],v[i+2]).applyMatrix4(parent)
     vertices.push(p.x,-p.y,-p.z)
    }
   }
  }
 }
 add(asset.root,new T.Matrix4())
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.computeVertexNormals()
 const result=new T.Group()
 result.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color:0xc8803d,metalness:.28,roughness:.46,side:T.DoubleSide})))
 return result
}
