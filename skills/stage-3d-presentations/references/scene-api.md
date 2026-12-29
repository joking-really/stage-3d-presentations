# Extending the scene library

Work in a copy of the skill directory. Existing styles are concise functions in [product.js](../assets/scenes/product.js), [systems.js](../assets/scenes/systems.js) and [story.js](../assets/scenes/story.js). Adapt the nearest model first. The compiler includes the whole selected module. Use only trusted JS.

For a new ID, create a matching JSON and JS pair in assets/scenes, or append to one pair. Add keywords to SIGNALS in scripts/stage.py. Every JSON record has an id, name, tags array, fit, avoid, story, camera, palette, layout, typography and example. Use one of editorial, grotesk, mono and display for typography. Select the module by its JSON filename. No remote imports.

```js
SCENES['example-axis'] = ({root, p, group, ring, cyl, mat}) => {
  const mount = group(root)
  const axle = cyl(mount, .25, .25, 2, mat(p.metal, .8, .28))
  axle.rotation.x = Math.PI / 2
  const wheel = ring(mount, 1.6, .12, p.accent)
  return (t, u) => {
    mount.rotation.y = .52 + .1 * Math.sin(t)
    wheel.position.z = (1 - u) * .75
  }
}
```

Use `root` for physical geometry. Local origin is centred, camera faces from positive Z. Target width 5.4, height 5.1, depth within ±2.3. The player measures the settled bounding box, centres and scales the group. Allow space for motion. Keep within roughly 115 draw calls and 50k triangles per cue. Reuse geometry or instance repeated parts.

- `ctx.T` exposes the bundled subset of Three.js r171. Check the existing modules for examples. Create a project-specific bundle if you need other exports.
- `ctx.p` contains bg, fg, accent, soft and metal. `ctx.slide` is the validated cue. `ctx.photo` is an optional material made from the local image.
- `group(parent,x,y,z)`, `mesh(parent,geometry,material,x,y,z)`, `mat(colour,metalness,roughness,options)` and `ink(colour)` return scene objects and materials.
- `box(parent,w,h,d,m,x,y,z,cornerRadius)`, `cyl(parent,rt,rb,h,m,x,y,z,segments)`, `sphere(parent,r,m,x,y,z)`, `ring(parent,major,tube,m,x,y,z)`, `rod(parent,startArray,endArray,r,m)` and `label(parent,text,w,h,x,y,z,fg,bg)` are local helpers. Position defaults to the origin. Use a colour or material for m.
- Return a function of elapsed seconds, eased entry progress 0–1, zero-based cue index and cue count. It must be deterministic on seek and reverse. Allocate geometry once. Avoid frame-dependent accumulation. For long tours, animate a single parent and use the same coordinate system.
