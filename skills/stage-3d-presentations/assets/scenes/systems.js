(() => {
  const TAU = Math.PI * 2;
  const blend = (T, a, b, fraction) => '#' + new T.Color(a).lerp(new T.Color(b), fraction).getHexString();
  const batch = (ctx, parent, pieces, surface) => {
    if (!pieces.length) return;
    const { T } = ctx;
    const tiles = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), surface, pieces.length);
    const matrix = new T.Matrix4();
    const dimensions = new T.Vector3();
    pieces.forEach(([x, y, z, w, h, d, yaw = 0], index) => {
      matrix.makeRotationY(yaw);
      matrix.scale(dimensions.set(w, h, d));
      matrix.setPosition(x, y, z);
      tiles.setMatrixAt(index, matrix);
    });
    tiles.instanceMatrix.needsUpdate = true;
    tiles.computeBoundingSphere();
    parent.add(tiles);
  };
  const extrude = (ctx, parent, outline, depth, surface, x = 0, y = 0, z = 0) => {
    const shape = new ctx.T.Shape();
    outline.forEach(([px, py], index) => {
      if (index) shape.lineTo(px, py);
      else shape.moveTo(px, py);
    });
    shape.closePath();
    return ctx.mesh(parent, new ctx.T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), surface, x, y, z);
  };
  const strip = (ctx, parent, points, width, surface) => {
    const positions = [];
    const indices = [];
    points.forEach(([x, y, z], index) => {
      positions.push(x, y - width / 2, z, x, y + width / 2, z);
      if (index) {
        const a = index * 2;
        indices.push(a - 2, a - 1, a, a, a - 1, a + 1);
      }
    });
    const geometry = new ctx.T.BufferGeometry();
    geometry.setAttribute('position', new ctx.T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return ctx.mesh(parent, geometry, surface);
  };
  const series = (slide) => Array.isArray(slide.values) ? slide.values.slice(0, 8).filter(Number.isFinite) : [];
  const shortNumber = (value) => {
    const string = String(value);
    if (string.length <= 8) return string;
    const rounded = Number(value.toPrecision(4));
    return (rounded === value ? '' : '≈') + String(rounded);
  };

  SCENES['data-columns'] = function(ctx) {
    const { T, root, p, slide, box, cyl, group, mat, ink, label } = ctx;
    const values = series(slide);
    const stage = group(root);
    const face = mat(p.accent, .32, .25);
    const negative = mat(p.soft, .3, .28);
    const plate = mat(blend(T, p.bg, p.metal, .6), .58, .37);
    const foundation = group(stage, 0, -1.96, 0);
    box(foundation, 4.91, .22, 1.46, plate, 0, 0, 0, .06);
    box(foundation, 4.77, .045, 1.33, mat(p.metal, .6, .25), 0, .12, 0, .02);
    box(foundation, 4.55, .035, .025, ink(p.soft), 0, .027, .739);
    const pegs = [];
    if (values.length) {
      const limit = Math.max(...values.map(Math.abs), Number.MIN_VALUE);
      const hasMagnitude = values.some((value) => value !== 0);
      const high = hasMagnitude ? Math.max(0, ...values.map((value) => value / limit)) : 1;
      const low = hasMagnitude ? Math.min(0, ...values.map((value) => value / limit)) : -1;
      const unit = 3.13 / (high - low);
      const zero = -1.55 - low * unit;
      const spacing = 4.25 / Math.max(values.length, 2);
      const barWidth = Math.min(.72, spacing * .67);
      const grid = mat(blend(T, p.bg, p.soft, .21), .1, .75);
      const goldLine = ink(p.fg);
      box(stage, .019, 3.16, .035, grid, -2.31, .015, -.145);
      for (let tick = 0; tick <= 4; tick++) {
        const y = -1.55 + tick * 3.13 / 4;
        box(stage, 4.72, .012, .015, grid, .04, y, -.16);
      }
      box(stage, 4.73, .024, .035, goldLine, .035, zero, .402);
      label(stage, '0', .23, .15, -2.48, zero, .42, p.fg);
      values.forEach((value, index) => {
        const x = (index - (values.length - 1) / 2) * spacing;
        const h = value / limit * unit;
        const peg = group(stage, x, zero, 0);
        if (h === 0) {
          box(peg, barWidth, .026, .59, mat(p.metal, .42, .3));
        } else {
          box(peg, barWidth, Math.abs(h), .64, h > 0 ? face : negative, 0, h / 2, 0);
          box(peg, barWidth * .78, .01, .045, ink(h > 0 ? p.soft : p.accent), 0, h, .241);
        }
        if (values.length <= 6 && (value !== 0 || values.length === 1)) {
          label(stage, shortNumber(value), spacing * .86, .135, x, zero + h + (h < 0 ? -.115 : .115), .365, p.fg);
        }
        if (slide.labels?.[index]) {
          label(stage, String(slide.labels[index]), spacing * .91, .15, x, -1.76, .402, p.fg);
        }
      });
    } else {
      const anodized = mat(p.metal, .69, .25);
      const enamel = [face, negative, anodized, face, negative];
      [-1.77, -.89, 0, .89, 1.77].forEach((x, index) => {
        const peg = group(stage, x, -1.8, -.012 + index % 2 * .19);
        const height = [1.41, 2.39, 3.29, 2.36, 1.59][index];
        for (let tier = 0; tier < 6; tier++) {
          const spacing = height / 6;
          cyl(peg, .29 + tier * .014, .34 + tier * .009, spacing * .72, enamel[index], 0, spacing * (tier + .55), 0, 24);
          cyl(peg, .235 + tier * .014, .235 + tier * .014, spacing * .19, anodized, 0, spacing * (tier + 1), 0, 24);
        }
        pegs.push(peg);
      });
    }
    return (t, u) => {
      stage.position.z = -.55 * (1 - u);
      stage.position.y = -.12 * (1 - u);
      if (!values.length) {
        stage.rotation.set(.14, -.38 + Math.sin(t * .45) * .07, .025);
        pegs.forEach((peg, index) => { peg.scale.y = Math.max(.001, u) * (1 + Math.sin(t * 1.3 + index * .6) * .035); });
      }
    };
  };

  SCENES['trend-ribbon'] = function(ctx) {
    const { T, root, p, slide, box, cyl, sphere, group, mat, ink, rod, label } = ctx;
    const values = series(slide);
    const stage = group(root);
    const enamel = mat(p.accent, .4, .24, { side: T.DoubleSide });
    const dark = mat(blend(T, p.bg, p.metal, .36), .45, .44);
    const edge = mat(p.soft, .35, .3);
    const guides = mat(blend(T, p.bg, p.soft, .22), .2, .64);
    const ticks = [];
    if (values.length) {
      const maxMagnitude = Math.max(...values.map(Math.abs), Number.MIN_VALUE);
      const normalized = values.map((value) => value / maxMagnitude);
      const min = Math.min(0, ...normalized);
      const max = Math.max(0, ...normalized);
      const range = max - min || 1;
      const xAt = (index) => values.length === 1 ? 0 : -2.03 + index * 4.06 / (values.length - 1);
      const yAt = (value) => min === max ? 0 : -1.38 + (value - min) * 2.79 / range;
      const zero = yAt(0);
      box(stage, 4.84, .29, 1.26, dark, 0, -1.92, -.18, .08);
      box(stage, 4.67, .048, 1.19, mat(p.metal, .44, .33), 0, -1.75, -.18, .02);
      for (let step = 0; step < 5; step++) {
        const y = -1.38 + step * 2.79 / 4;
        if (Math.abs(y - zero) > .02) box(stage, 4.57, .012, .018, guides, 0, y, -.04);
      }
      box(stage, 4.57, .022, .02, ink(p.soft), 0, zero, -.037);
      box(stage, .025, 2.8, .02, guides, -2.285, .015, -.04);
      label(stage, '0', .16, .145, -2.42, zero, .22, p.fg);
      const points = normalized.map((value, index) => [xAt(index), yAt(value), .2]);
      if (points.length > 1) {
        strip(ctx, stage, points.map(([x, y, z]) => [x, y, z - .19]), .175, enamel);
        for (let point = 1; point < points.length; point++) {
          const previous = points[point - 1];
          const next = points[point];
          rod(stage, previous, next, .039, ink(p.accent));
          const [ax, ay] = previous;
          const [bx, by] = next;
          strip(ctx, stage, [[ax, ay, .01], [bx, by, .01]], .024, enamel);
        }
      }
      points.forEach(([x, y, z], index) => {
        rod(stage, [x, y, -.015], [x, y, z], .035, edge);
        const point = sphere(stage, .058, ink(p.fg), x, y, z + .004);
        ticks.push(point);
        if (slide.labels?.[index]) {
          const textWidth = Math.min(.88, 3.75 / values.length);
          label(stage, String(slide.labels[index]), textWidth, .136, x, -1.56, .2, p.fg);
        }
        if (values.length <= 4 || index === 0 || index === values.length - 1) {
          const offset = y > 1.2 ? .15 : -.16;
          label(stage, shortNumber(values[index]), Math.min(.9, 3.8 / values.length), .14, x, y + offset, .255, p.fg);
        }
      });
    } else {
      box(stage, 4.52, .27, 1.61, dark, 0, -1.83, .03, .07);
      box(stage, 4.35, .048, 1.46, mat(p.metal, .6, .24), 0, -1.68, .03, .03);
      for (let band = 0; band < 3; band++) {
        const ribbon = group(stage, 0, (band - 1) * .35, (band - 1) * .27);
        const crossSection = [];
        const rim = [];
        for (let segment = 0; segment <= 58; segment++) {
          const s = segment / 58;
          const x = 4.42 * (s - .5);
          const y = -.57 + 1.95 * s + .54 * Math.sin(s * TAU * 1.07 - band * .52);
          const z = .52 * Math.cos(s * TAU * .83 + band * .54);
          crossSection.push([x, y, z]);
          rim.push(new T.Vector3(x, y + .12, z));
        }
        strip(ctx, ribbon, crossSection, .24, band === 1 ? enamel : mat(band === 0 ? p.soft : p.metal, .52, .3, { side: T.DoubleSide }));
        ctx.mesh(ribbon, new T.TubeGeometry(new T.CatmullRomCurve3(rim), 42, .018, 7, false), edge);
        cyl(ribbon, .073, .105, .36, edge, -2.19, -.54, crossSection[0][2], 14);
        ticks.push(ribbon);
      }
    }
    return (t, u) => {
      stage.position.z = -.7 * (1 - u);
      if (!values.length) {
        stage.rotation.set(.12, -.31 + .09 * Math.sin(t * .49), -.07);
        ticks.forEach((ribbon, index) => { ribbon.rotation.x = .16 * Math.sin(t * 1.15 + index * .85); });
      }
    };
  };

  // A receipt, the finance ledger, and the application hold share a reference.
  function paymentTrace(ctx) {
    const {T,root,group,mesh,mat,cyl,ring,label,sphere,ink,slide}=ctx;
    const box=(p,w,h,d,r,m,x,y,z)=>ctx.box(p,w,h,d,m,x,y,z,r);
    const site=group(root),slab=mat('#20383d',.46,.37),face=mat('#dabf8a',.79,.23)
    const gold=mat('#ffca76',.74,.23),bronze=mat('#845329',.7,.3)
    const silk=mat('#fff2d6',.37,.4),ebony=mat('#132128',.42,.32)
    const graphite=mat('#2d3740',.71,.38),steel=mat('#adbdc5',.77,.25)
    const mint=ink('#85ffe2'),warm=ink('#ffca79'),bright=ink('#d3e0df')
    const brick=mat('#b79665',.58,.33),win=mat('#0c242b',.67,.18)
    const signals=[]
    const platforms=[[-2.04,.87],[.03,-1.32],[2.17,1.06]]
    box(site,6.15,.27,5.1,.12,slab,0,-.26,0)
    box(site,6.18,.043,5.13,.02,gold,0,-.32,0)
    for(let i=-10;i<=10;i++){
     box(site,.009,.008,5,0,ebony,i*.293,-.117,0)
     box(site,6.08,.008,.009,0,ebony,0,-.117,i*.244)
    }
    for(let j=0;j<3;j++){
     const [x,z]=platforms[j],building=group(site,x,0,z)
     box(building,1.84,.205,1.74,.062,graphite,0,.015,0)
     box(building,1.78,.047,1.68,.022,bronze,0,.13,0)
     if(j===0){
      for(let d=0;d<3;d++)box(building,1.7-d*.105,.068,1.47-d*.17,0,face,0,.21+d*.059,.021)
      box(building,1.36,.8,.79,0,brick,0,.71,-.157)
      for(let i=0;i<5;i++){
       cyl(building,.06,.08,.826,silk,(i-2)*.305,.753,.426)
       for(let y of [.355,1.134])box(building,.19,.073,.19,.007,gold,(i-2)*.305,y,.426)
      }
      box(building,1.64,.13,1.32,.015,face,0,1.22,0)
      let ped=new T.Shape();ped.moveTo(-.86,0);ped.lineTo(.86,0);ped.lineTo(0,.42);ped.closePath()
      mesh(building,new T.ExtrudeGeometry(ped,{depth:1.34,bevelEnabled:false}),silk,0,1.29,-.67)
      ring(building,.096,.024,gold,0,1.43,.685)
     }else if(j===1){
      for(let x of [-.47,.47]){
       box(building,.84,2,1.03,.045,steel,x,1.18,0)
       box(building,.79,1.86,.08,.028,ebony,x,1.18,.51)
       for(let k=0;k<9;k++){
        box(building,.697,.143,.066,.012,graphite,x,.39+.193*k,.579)
        box(building,.38,.013,.025,0,bright,x-.093,.39+.193*k,.614)
        box(building,.044,.045,.026,0,k%3?mint:warm,x+.254,.39+.193*k,.614)
       }
      }
     }else{
      box(building,1.45,1.42,1.02,.025,brick,0,.91,-.076)
      for(let i=0;i<3;i++)box(building,1.25,.204,.041,0,win,0,.68+i*.329,.44)
      for(let i=0;i<5;i++)box(building,.052,1.1,.07,0,silk,i*.287-.569,1.053,.461)
      box(building,1.62,.11,1.32,.015,face,0,1.62,-.06)
      let sp=cyl(building,.008,.58,.33,bronze,0,1.84,0,4);sp.rotation.y=Math.PI/4
      box(building,.66,.58,.24,0,silk,0,.48,.56);box(building,.43,.46,.21,0,win,0,.41,.61)
     }
     const name=['BANK','FINANCE','PORTAL'][j]
     label(building,name,1.64,.36,0,.18,.96,'#ffedc7','#09191e')
     signals.push(sphere(building,.095,graphite,0,j===1?2.44:2.01,0))
    }
    const paths=[]
    for(let j=0;j<2;j++){
     const [x,z]=platforms[j],[a,b]=platforms[j+1]
     const path=new T.CatmullRomCurve3([[x,.14,z],[x,.08,0],[(a+x)*.5,-.023,-.12],[a,.08,.08],[a,.14,b]].map(v=>new T.Vector3(...v)))
     const tube=new T.TubeGeometry(path,64,.048,8,false)
     mesh(site,tube,graphite)
     const line=new T.TubeGeometry(path,64,.052,8,false)
     mesh(site,line,mint)
     paths.push({path,line,point:sphere(site,.112,warm)})
    }
    return (t,u)=>{
     const phase=Math.min(1,t/slide.seconds)
     site.rotation.order='YXZ'
     site.rotation.set(.55+.05*Math.sin(phase*6),-.27+.55*phase-.56*(1-u),0)
     signals.forEach((s,j)=>{s.material=phase>=[0,.58,.82][j]?mint:graphite})
     paths.forEach(({path,line,point},j)=>{
       const pos=Math.max(0,Math.min(1,(phase-[.32,.61][j])/[.26,.21][j]))
       line.setDrawRange(0,48*Math.floor(64*pos))
       point.visible=pos>0&&pos<1
       point.position.copy(path.getPointAt(pos))
     })
    }
  }

  SCENES['network-atlas'] = function(ctx) {
    if (ctx.slide.variant === 'payment') return paymentTrace(ctx);
    const { T, root, p, cyl, mesh, group, mat, rod, sphere, box } = ctx;
    const atlas = group(root);
    atlas.scale.setScalar(.81);
    const dark = mat(blend(T, p.bg, p.metal, .21), .52, .44);
    const polished = mat(p.metal, .68, .24);
    const light = mat(p.soft, .3, .34);
    const amber = mat(p.accent, .38, .34);
    const lamp = ctx.ink(p.accent);
    cyl(atlas, 2.17, 2.3, .2, dark, 0, -1.71, 0, 6).rotation.y = Math.PI / 6;
    cyl(atlas, 2.15, 2.15, .056, polished, 0, -1.58, 0, 6).rotation.y = Math.PI / 6;
    const motherboard = ctx.ring(atlas, 1.61, .012, light, 0, -1.538, 0);
    motherboard.rotation.x = -Math.PI / 2;
    const stations = [
      [-1.58, -.49, .43], [-.83, .34, -.92], [.79, .85, -.51], [1.72, -.48, .24],
      [.9, -.98, 1.15], [-.56, -.49, 1.2], [-1.74, .78, -.17], [.25, .07, .06]
    ];
    const hardware = [];
    stations.forEach(([x, y, z], index) => {
      const terminal = group(atlas, x, y, z);
      const hub = index === stations.length - 1;
      const r = hub ? .32 : .187;
      cyl(terminal, r * .95, r * 1.12, .06, polished, 0, -.145, 0, 6).rotation.y = Math.PI / 6;
      cyl(terminal, r * .95, r, .15, dark, 0, -.053, 0, 6).rotation.y = Math.PI / 6;
      cyl(terminal, r * .75, r * .9, .03, hub ? amber : light, 0, .03, 0, 6).rotation.y = Math.PI / 6;
      const jewel = mesh(terminal, new T.OctahedronGeometry(hub ? .2 : .09), hub ? light : amber, 0, hub ? .24 : .13, 0);
      hardware.push(jewel);
      const baseY = -1.55;
      rod(atlas, [x, baseY, z], [x, y - .19, z], .018, polished);
      cyl(atlas, .08, .109, .045, dark, x, baseY + .02, z, 12);
    });
    const connections = [[0, 1], [0, 5], [0, 6], [1, 2], [1, 7], [2, 3], [2, 7], [3, 4], [3, 7], [4, 5], [4, 7], [5, 7], [6, 7]];
    const streams = [];
    connections.forEach(([a, b], index) => {
      const start = stations[a];
      const end = stations[b];
      const radius = a === 7 || b === 7 ? .023 : .015;
      rod(atlas, start, end, radius, radius > .02 ? light : polished);
      if (index % 2 === 0) {
        const pulse = sphere(atlas, .044, lamp, ...start);
        streams.push({ pulse, start, end, phase: index * .173 });
      }
    });
    batch(ctx, atlas, Array.from({ length: 11 }, (_, index) => [(index - 5) * .11, -1.704, 1.946, .056, .022, .011]), lamp);
    box(atlas, 1.4, .08, .045, dark, 0, -1.704, 1.923);
    return (t, u) => {
      atlas.rotation.set(.24, -.38 + .16 * Math.sin(t * .37), .04);
      atlas.position.y = -.28 * (1 - u);
      hardware.forEach((jewel, index) => { jewel.rotation.y = (index % 2 ? 1 : -1) * (t * .8 + index); });
      for (const { pulse, start, end, phase } of streams) {
        const k = (t * .33 + phase) % 1;
        pulse.position.set(...start.map((value, axis) => value + (end[axis] - value) * k));
      }
    };
  };

  SCENES['logistics-port'] = function(ctx) {
    const { T, root, p, box, group, mat, rod, cyl, ink } = ctx;
    const port = group(root);
    port.scale.setScalar(.87);
    const water = mat(blend(T, p.bg, p.metal, .47), .48, .24);
    const surf = mat(blend(T, p.soft, p.metal, .58), .38, .37);
    const concrete = mat(blend(T, p.fg, p.metal, .52), .14, .68);
    const hullMetal = mat(blend(T, p.bg, p.accent, .24), .38, .38);
    const iron = mat(blend(T, p.bg, p.metal, .38), .5, .4);
    const paint = mat(p.accent, .31, .4);
    const window = mat(p.metal, .57, .25);
    const warning = ink(p.accent);
    box(port, 5.02, .21, 3.4, water, 0, -1.34, 0, .11);
    box(port, 5.02, .4, 1.48, concrete, 0, -1.26, -.91, .045);
    box(port, 4.94, .06, .13, iron, 0, -1.035, -.19);
    batch(ctx, port, Array.from({ length: 12 }, (_, index) => [-2.31 + index * .42, -1.044, -.13, .17, .034, .052]), warning);
    batch(ctx, port, [[-1.96,-1.224,1.48,.71,.013,.018],[-1.36,-1.224,1.29,.32,.013,.012],[-.57,-1.224,1.56,1.23,.013,.012],[.58,-1.224,1.37,.71,.013,.012],[1.72,-1.224,1.54,.93,.013,.017],[2.12,-1.224,.96,.48,.013,.012]], surf);
    const ship = group(port, -.19, -1.17, .77);
    const outline = [[-1.95, -.34], [1.11, -.34], [1.63, -.14], [2.055, 0], [1.63, .19], [1.16, .38], [-1.74, .38], [-1.97, .24]];
    const hull = extrude(ctx, ship, outline, .39, hullMetal, 0, -.13);
    hull.rotation.x = -Math.PI / 2;
    const deck = extrude(ctx, ship, outline.map(([x, y]) => [x * .97, y * .9]), .055, iron, 0, .23);
    deck.rotation.x = -Math.PI / 2;
    box(ship, 2.83, .039, .02, warning, -.3, .195, .348);
    box(ship, .57, .35, .51, concrete, -1.51, .433, .012, .025);
    box(ship, .49, .068, .02, window, -1.51, .554, .269);
    box(ship, .43, .16, .39, concrete, -1.54, .689, .024, .015);
    rod(ship, [-1.63,.74,.04], [-1.63,1.02,.04], .019, iron);
    rod(ship, [-1.76,.925,.04], [-1.50,.925,.04], .014, iron);
    const cargoColors = [paint, mat(p.soft, .27, .45), mat(p.metal, .37, .39)];
    const cargo = (parent, x, y, z, color, width = .54) => {
      box(parent, width, .224, .31, cargoColors[color], x, y, z, .011);
      const ribs = [];
      for (let rib = 1; rib <= 5; rib++) ribs.push([x - width / 2 + width * rib / 6, y, z + .159, .015, .182, .013]);
      ribs.push([x, y + .099, z + .16, width * .96, .018, .014], [x, y - .099, z + .16, width * .96, .018, .014]);
      batch(ctx, parent, ribs, iron);
    };
    [[-.82,.39,.17,0],[-.23,.39,.17,2],[.36,.39,.17,1],[.95,.39,.17,0],[-.82,.62,.17,2],[-.23,.62,.17,1],[.36,.62,.17,0],[-.36,.39,-.178,1],[.24,.39,-.178,2],[.84,.39,-.178,2]].forEach((spec) => cargo(ship, ...spec));
    [[-1.91,-.914,-1.0,0],[-1.29,-.914,-1.0,2],[-.66,-.914,-1.0,1],[-1.91,-.686,-1.0,1],[1.71,-.914,-1.06,2]].forEach((spec) => cargo(port, ...spec));
    const crane = group(port, .99, 0, -.36);
    for (const side of [-1, 1]) {
      box(crane, .19, .17, .39, iron, side * .44, -.958, -.15, .025);
      for (const z of [-.35, .002]) rod(crane, [side*.44,-.93,z], [side*.29,1.1,-.14], .047, paint);
      rod(crane, [side*.44,-.94,-.35], [side*.29,.17,-.14], .021, iron);
    }
    box(crane, .97, .16, .13, paint, 0, .74, -.15);
    rod(crane, [-.36,.15,-.17], [.36,.71,-.17], .024, iron);
    rod(crane, [.36,.15,-.17], [-.36,.71,-.17], .024, iron);
    box(crane, .66, .16, 2.1, paint, 0, 1.11, .19);
    box(crane, .48, .076, 2.16, iron, 0, 1.226, .2);
    rod(crane, [0,1.79,-.28], [0,1.17,1.26], .023, window);
    rod(crane, [0,1.79,-.28], [0,1.15,-.86], .023, iron);
    box(crane, .12, .68, .16, paint, 0, 1.46, -.26);
    box(crane, .41, .28, .34, concrete, -.31, 1.01, -.49, .025);
    box(crane, .38, .144, .02, window, -.31, 1.036, -.31);
    const trolley = group(crane, 0, 1.013, .56);
    box(trolley, .32, .145, .26, iron, 0, 0, 0, .018);
    const cables = [-.16, .16].map((z) => cyl(trolley, .012, .012, 1, iron, 0, -.37, z * .67, 7));
    const sling = group(trolley, 0, -.77, 0);
    box(sling, .63, .075, .32, paint, 0, 0, 0, .02);
    cargo(sling, 0, -.158, 0, 1);
    for (const x of [-2.12, 2.12]) cyl(port, .062, .08, .125, iron, x, -.998, -.29, 12);
    return (t, u) => {
      port.rotation.set(.34, -.44 + Math.sin(t * .42) * .095, -.058);
      port.position.y = -.24 * (1 - u);
      ship.position.y = -1.17 + Math.sin(t * 1.36) * .024;
      trolley.position.z = .47 + .25 * Math.sin(t * .7);
      const extension = .49 + .113 * Math.cos(t * 1.4);
      sling.position.y = -extension - .088;
      for (const cable of cables) {
        cable.scale.y = extension;
        cable.position.y = -extension / 2 - .06;
      }
    };
  };

  SCENES['city-block'] = function(ctx) {
    const { T, root, p, box, cyl, group, mat, mesh, ink } = ctx;
    const district = group(root);
    district.scale.setScalar(.72);
    const paving = mat(blend(T, p.fg, p.metal, .34), .13, .67);
    const asphalt = mat(blend(T, p.bg, p.metal, .35), .17, .64);
    const foundation = mat(blend(T, p.bg, p.metal, .24), .42, .44);
    const darkGlass = mat(blend(T, p.bg, p.metal, .53), .55, .23);
    const facade = [mat(p.fg, .23, .51), mat(p.metal, .49, .39), mat(p.soft, .17, .57)];
    const lawn = mat(blend(T, p.soft, p.bg, .44), .15, .8);
    const foliage = [mat(p.soft, .1, .65), mat(blend(T, p.soft, p.accent, .49), .18, .54)];
    const white = ink(p.fg);
    box(district, 4.89, .38, 3.72, foundation, 0, -1.52, 0, .08);
    box(district, 4.81, .1, 3.64, asphalt, 0, -1.29, 0, .06);
    box(district, 4.68, .021, .026, ink(p.accent), 0, -1.51, 1.876);
    const parcels = [[-1.28,-.985,2.0,1.45],[1.27,-.985,2.01,1.45],[-1.28,.999,2.0,1.41],[1.27,.999,2.01,1.41]];
    for (const [x,z,w,d] of parcels) box(district, w, .082, d, paving, x, -1.205, z);
    box(district, 1.99, .035, 1.23, lawn, 1.273, -1.145, .995, .03);
    const lines = [];
    for (let i = -4; i <= 4; i++) {
      if (i) lines.push([i * .5,-1.233,0,.195,.012,.02]);
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 7; i++) lines.push([sign * .43,-1.232,(i-3)*.064,.186,.012,.03]);
      for (let i = 0; i < 7; i++) lines.push([(i-3)*.059,-1.232,sign*.432,.026,.012,.19]);
      for (let i = 0; i < 3; i++) lines.push([0,-1.233,sign * (.64 + i*.42),.025,.013,.18]);
    }
    batch(ctx, district, lines, white);
    const skyline = [
      [-1.65,-1.08,.73,.83,2.64,1,5,3],[-.81,-.96,.62,.72,2.03,0,4,3],
      [.82,-1.05,.7,.91,3.03,0,6,3],[1.75,-1.01,.77,.73,1.61,2,4,3],
      [-1.54,.82,1.03,.63,1.16,2,3,5],[-.74,1.28,.76,.41,.64,0,2,4]
    ];
    const glazing = [];
    const lit = [];
    const sills = [];
    skyline.forEach(([x,z,w,d,h,color,floors,bays], tower) => {
      const base = -1.15;
      box(district, w, h, d, facade[color], x, base + h / 2, z, .027);
      box(district, w * 1.02, .064, d * 1.02, facade[(color+1)%3], x, base + h - .037, z, .012);
      box(district, w * .4, .15, d * .43, facade[color], x - w * .12, base + h + .071, z, .01);
      if (h > 2.5) cyl(district, .02, .034, .26, darkGlass, x + w * .22, base + h + .14, z, 10);
      for (let level = 0; level < floors; level++) {
        const y = base + (level + .72) * h / (floors + .16);
        for (let bay = 0; bay < bays; bay++) {
          const xx = x + ((bay + .5) / bays - .5) * w * .84;
          const piece = [xx,y,z+d/2+.007,w/bays*.53,.17,.014];
          (level > 0 && (tower * 2 + bay + level) % 7 === 0 ? lit : glazing).push(piece);
        }
        for (const side of [-1, 1]) {
          for (let lane = 0; lane < 2; lane++) {
            glazing.push([x+side*(w/2+.007),y,z+(lane-.5)*d*.37,.014,.17,d*.25]);
          }
        }
        sills.push([x,y-.13,z+d/2+.012,w*.87,.024,.043]);
      }
    });
    batch(ctx, district, glazing, darkGlass);
    batch(ctx, district, lit, ink(p.accent));
    batch(ctx, district, sills, facade[1]);
    box(district, 1.92, .025, .16, paving, 1.28, -1.122, 1.08);
    box(district, .158, .025, 1.2, paving, 1.43, -1.122, 1);
    cyl(district, .34, .36, .074, paving, 1.44, -1.09, 1.078, 34);
    cyl(district, .268, .272, .025, darkGlass, 1.44, -1.048, 1.078, 34);
    cyl(district, .045, .087, .14, facade[0], 1.44, -1.002, 1.078, 12);
    const leaf = new T.IcosahedronGeometry(.14, 1);
    [[.57,.57],[.92,.55],[1.98,.59],[.6,1.49],[.98,1.48],[1.98,1.49],[-2.12,1.4],[-2.15,-.46],[-.44,-1.54]].forEach(([x,z], index) => {
      cyl(district, .024, .038, .244, foundation, x,-1,z,8);
      const tree = mesh(district, leaf, foliage[index%2], x,-.836 + (index % 3) * .026,z);
      tree.scale.set(1, 1.4 + (index % 3) * .24, .94);
      tree.rotation.y = index * 1.7;
    });
    const vehicle = (x,z,material) => {
      const van = group(district,x,-1.17,z);
      box(van, .31,.09,.13,material,0,0,0,.023);
      box(van, .177,.073,.107,darkGlass,-.026,.06,0,.019);
      batch(ctx, van, [[-.09,-.036,.069,.062,.059,.021],[.09,-.036,.069,.062,.059,.021],[-.09,-.036,-.069,.062,.059,.021],[.09,-.036,-.069,.062,.059,.021]], foundation);
      return van;
    };
    const delivery = vehicle(-1,-.112,mat(p.accent,.24,.44));
    const shuttle = vehicle(1,.116,facade[0]);
    return (t,u) => {
      district.rotation.set(.46, -.53 + .105 * Math.sin(t * .45), -.05);
      district.position.z = -.63 * (1-u);
      delivery.position.x = -2.24 + ((t * .51 + .6) % 4.48);
      shuttle.position.x = 2.24 - ((t * .46 + 2.5) % 4.48);
      shuttle.rotation.y = Math.PI;
    };
  };

  SCENES['floor-cutaway'] = function(ctx) {
    const { T, root, p, box, mat, cyl, group, rod, mesh } = ctx;
    if(ctx.slide.variant === 'lab'){
      const room=group(root),steel=mat('#263345',.74,.31),tile=mat('#d9dcd9'),timber=mat('#a87651'),seat=mat('#3c7184'),screen=ctx.ink('#2ccacc')
      box(room,5.15,.19,4.84,steel,0,-.16,0,.044)
      box(room,5.04,.10,4.74,tile,0,-.02,0,.028)
      box(room,5,.94,.1,timber,0,.45,-2.3)
      box(room,5,.12,.12,steel,0,1.01,-2.3)
      box(room,3.1,.9,.14,steel,0,.77,-2.235)
      box(room,2.95,.77,.018,'#eff4ed',0,.77,-2.158)
      const rows=[]
      for(let r=0;r<4;r++){
        const bay=group(room,0,0,-1.70+r*1.10)
        const hardware=[],covers=[],display=[],chairs=[]
        for(let side of [-1,1]){
          const x=1.24*side
          box(bay,2,.08,.55,timber,x,.49,0,.026)
          for(let d of [-1,1]){
            hardware.push([x+d*.89,.23,0,.061,.44,.45])
            const sx=x+d*.49
            hardware.push([sx,.79,-.12,.60,.37,.053],[sx,.602,-.125,.05,.19,.07],[sx,.547,-.13,.24,.027,.13],[sx,.547,.12,.37,.02,.102],[sx,.18,.47,.067,.33,.068],[sx,.06,.47,.36,.04,.27])
            display.push([sx,.798,-.091,.535,.297,.008])
            covers.push([sx-.09,.78,-.08,.26,.195,.009],[sx+.143,.806,-.08,.16,.14,.009])
            chairs.push([sx,.332,.465,.402,.073,.37],[sx,.482,.64,.402,.32,.067])
          }
        }
        batch(ctx,bay,hardware,steel);batch(ctx,bay,display,screen);batch(ctx,bay,covers,mat('#134157'));batch(ctx,bay,chairs,seat)
        rows.push(bay)
      }
      room.rotation.order='YXZ'
      return (t,u)=>{
        room.rotation.x=.49
        room.rotation.y=-.43+.07*Math.sin(t*.64)
        rows.forEach((row,r)=>{row.position.y=(1-u)*(.3+r*.45)})
      }
    }
    const apartment = group(root);
    apartment.scale.setScalar(.84);
    const masonry = mat(p.fg,.16,.62);
    const section = mat(p.accent,.24,.43);
    const oak = mat(blend(T,p.accent,p.fg,.48),.12,.67);
    const oakAlternate = mat(blend(T,p.accent,p.fg,.61),.1,.68);
    const blackened = mat(blend(T,p.bg,p.metal,.44),.43,.42);
    const worktop = mat(p.metal,.36,.34);
    const fabric = mat(p.soft,.14,.73);
    const window = mat(p.soft,.42,.21,{transparent:true,opacity:.41});
    box(apartment,4.72,.24,3.22,blackened,0,-1.25,.04,.043);
    box(apartment,4.62,.062,3.1,oak,0,-1.108,.04,.019);
    const boards = [];
    for(let row=0;row<14;row++){
      const z=-1.442+row*.227;
      const offset = row % 3 * .113;
      boards.push([-.04+offset,-1.072,z,4.27-offset*2,.008,.013]);
      for(let index=0;index<5;index++){
        boards.push([-1.91+index*.83+offset,-1.069,z+.114,.012,.006,.21]);
      }
    }
    batch(ctx,apartment,boards,oakAlternate);
    const roomShell = [
      [-1.69,-.104,-1.48,1.13,1.93,.14],[.278,-.104,-1.48,.87,1.93,.14],[1.855,-.104,-1.48,.883,1.93,.14],
      [-.731,-.901,-1.48,.824,.336,.14],[-.731,.679,-1.48,.824,.364,.14],[1.093,-.901,-1.48,.754,.336,.14],[1.093,.679,-1.48,.754,.364,.14],
      [-2.262,-.104,-.755,.14,1.93,1.5],[-2.262,-.719,.362,.14,.7,.75],[2.262,-.545,-.811,.14,1.05,1.4],
      [.449,-.506,.862,.12,1.133,1.25],[.449,-.487,-1.176,.12,1.16,.53]
    ];
    batch(ctx,apartment,roomShell,masonry);
    const cutEdges = [[-2.267,.87,-.753,.165,.054,1.525],[-2.26,-.358,.366,.158,.052,.76],[2.262,.0,-.812,.165,.054,1.43],[.447,.087,.862,.134,.052,1.27],[.447,.104,-1.168,.134,.052,.554],[0,.875,-1.48,4.66,.052,.17]];
    batch(ctx,apartment,cutEdges,section);
    for(const [x,w] of [[-.731,.824],[1.093,.754]]) {
      box(apartment,w,.58,.028,window,x,-.22,-1.475);
      box(apartment,w,.031,.054,blackened,x,-.21,-1.431);
      box(apartment,.031,.59,.054,blackened,x,-.215,-1.43);
    }
    box(apartment,1.6,.016,1.045,fabric,-.91,-1.053,.785,.084);
    batch(ctx,apartment,Array.from({length:9},(_,i)=>[-1.579+i*.168,-1.042,.786,.015,.005,.944]),oakAlternate);
    const couch = group(apartment,-1.18,-.87,.385);
    box(couch,1.31,.23,.48,fabric,0,0,0,.06);
    box(couch,1.3,.38,.16,fabric,0,.207,-.214,.055);
    box(couch,.14,.27,.55,masonry,-.597,.118,.014,.05);
    box(couch,.14,.27,.55,masonry,.598,.118,.014,.05);
    for(const x of [-.31,.22]){
      box(couch,.48,.094,.38,masonry,x,.129,.019,.042);
      const cushion=box(couch,.246,.234,.107,section,x-.034,.276,-.127,.039);
      cushion.rotation.z=x*.29;
    }
    box(apartment,.82,.088,.43,worktop,-1.035,-.819,1.097,.048);
    for(const x of [-1.32,-.76]){
      for(const z of [.948,1.241]) rod(apartment,[x,-1.055,z],[x,-.86,z],.021,blackened);
    }
    box(apartment,.25,.033,.18,section,-1.01,-.758,1.1,.016);
    box(apartment,.19,.014,.155,masonry,-.995,-.738,1.104,.009);
    box(apartment,1.18,.51,.46,worktop,1.503,-.81,-1.14,.025);
    box(apartment,1.24,.06,.53,masonry,1.504,-.53,-1.124,.026);
    box(apartment,.37,.029,.27,blackened,1.652,-.489,-1.114,.054);
    box(apartment,.3,.013,.212,worktop,1.652,-.473,-1.114,.045);
    rod(apartment,[1.64,-.48,-1.3],[1.64,-.316,-1.3],.019,blackened);
    rod(apartment,[1.64,-.316,-1.3],[1.64,-.316,-1.19],.019,blackened);
    batch(ctx,apartment,[[1.13,-.683,-.903,.23,.032,.025],[1.5,-.683,-.903,.23,.032,.025],[1.865,-.683,-.903,.23,.032,.025]],blackened);
    box(apartment,1.12,.27,1.19,blackened,1.42,-.901,.846,.045);
    box(apartment,1.09,.21,1.19,masonry,1.42,-.69,.849,.061);
    box(apartment,1.09,.065,.704,fabric,1.42,-.551,1.093,.038);
    box(apartment,1.17,.63,.118,oak,1.42,-.765,.25,.03);
    for(const x of [1.16,1.678]) box(apartment,.39,.102,.27,masonry,x,-.532,.476,.041);
    box(apartment,.3,.37,.294,worktop,2.059,-.889,.436,.025);
    const table = group(apartment,-.93,-1.07,-.773);
    cyl(table,.45,.457,.055,oak,0,.541,.009,36);
    cyl(table,.056,.21,.46,blackened,0,.26,0,18);
    for(const [x,z,orientation] of [[-.584,-.01,Math.PI/2],[.57,.036,-Math.PI/2],[.03,.525,Math.PI]]) {
      const chair=group(table,x,.01,z);
      chair.rotation.y=orientation;
      box(chair,.29,.055,.284,fabric,0,.32,0,.026);
      box(chair,.29,.244,.052,oak,0,.43,-.128,.019);
      for(const xx of [-.101,.101]){
        for(const zz of [-.085,.085]) rod(chair,[xx,.012,zz],[xx,.31,zz],.019,blackened);
      }
    }
    const fixture = group(apartment,-.93,1.3,-.773);
    rod(fixture,[0,0,0],[0,-.71,0],.016,blackened);
    cyl(fixture,.095,.269,.201,section,0,-.79,0,24);
    cyl(fixture,.226,.229,.015,masonry,0,-.895,0,24);
    const planter = group(apartment,-1.995,-.96,1.266);
    cyl(planter,.134,.098,.213,section,0,0,0,16);
    const leaf = new T.IcosahedronGeometry(.1,0);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      const sprig=mesh(planter,leaf,fabric,Math.sin(a)*.069,.149+(i%3)*.047,Math.cos(a)*.069);
      sprig.scale.set(.56,1.6,.71);
      sprig.rotation.z=Math.sin(a)*.52;
    }
    return (t,u) => {
      apartment.rotation.set(.42,-.37+Math.sin(t*.43)*.09,.028);
      apartment.position.y=-.14*(1-u);
      fixture.rotation.z=.045*Math.sin(t*.95);
    };
  };

  SCENES['process-line'] = function(ctx) {
    const { T, root, p, box, group, mat, cyl, ink, rod, ring } = ctx;
    const line = group(root);
    line.scale.setScalar(.96);
    const charcoal = mat(blend(T,p.bg,p.metal,.25),.48,.47);
    const base = mat(p.metal,.52,.38);
    const aluminum = mat(p.fg,.59,.32);
    const safety = mat(p.accent,.34,.37);
    const coated = mat(p.soft,.32,.4);
    const idle = ink(blend(T,p.accent,p.bg,.39));
    const active = ink(p.accent);
    box(line,4.95,.194,2.35,charcoal,0,-1.32,-.12,.05);
    box(line,4.79,.04,2.22,base,0,-1.202,-.12,.025);
    box(line,4.5,.136,.94,charcoal,0,-.611,.15,.036);
    const ribs=[];
    const stops=[];
    for(let i=0;i<27;i++) ribs.push([-2.145+i*.165,-.527,.151,.106,.051,.874]);
    for(let i=0;i<8;i++) stops.push([-2.09+i*.595,-.691,.65,.058,.08,.035],[-2.09+i*.595,-.691,-.35,.058,.08,.035]);
    batch(ctx,line,ribs,base);
    batch(ctx,line,stops,aluminum);
    for(const z of [-.349,.65]){
      box(line,4.55,.091,.06,aluminum,0,-.537,z,.015);
      box(line,4.39,.052,.053,charcoal,0,-.48,z,.012);
      for(const x of [-1.86,1.86]) {
        box(line,.16,.481,.146,base,x,-.926,z,.019);
        box(line,.35,.056,.25,charcoal,x,-1.16,z,.018);
      }
    }
    for(const x of [-2.21,2.21]){
      const shaft=cyl(line,.13,.13,1.124,aluminum,x,-.581,.15,20);
      shaft.rotation.x=Math.PI/2;
      ring(line,.073,.019,charcoal,x,-.58,.724);
    }
    const machines=[];
    [-1.39,0,1.39].forEach((x,index)=>{
      const station=group(line,x,0,.09);
      for(const z of [-.65,.75]){
        box(station,.24,1.44,.23,base,0,.096,z,.024);
        box(station,.08,1.18,.028,charcoal,0,.123,z+.118,.012);
        box(station,.34,.087,.34,charcoal,0,-.598,z,.019);
      }
      box(station,.82,.37,1.69,safety,0,.861,.05,.052);
      box(station,.71,.115,1.51,charcoal,0,1.101,.043,.029);
      box(station,.53,.11,.028,charcoal,0,.876,.901,.015);
      const indicator=box(station,.27,.049,.016,idle,-.058,.877,.921,.01);
      batch(ctx,station,[[-.25,.879,.923,.04,.048,.02],[.197,.879,.923,.041,.048,.02],[.255,.879,.923,.039,.048,.02]],aluminum);
      const actuator=group(station,0,.625,.005);
      cyl(actuator,.107,.135,.292,aluminum,0,-.18,0,20);
      if(index===0){
        const roller=cyl(actuator,.172,.172,.43,coated,0,-.365,0,20);
        roller.rotation.x=Math.PI/2;
      }else if(index===1){
        box(actuator,.58,.101,.489,coated,0,-.343,0,.034);
        box(actuator,.48,.033,.373,aluminum,0,-.409,0,.02);
      }else{
        cyl(actuator,.182,.235,.154,coated,0,-.338,0,24);
        cyl(actuator,.143,.15,.045,active,0,-.421,0,18);
      }
      machines.push({actuator,indicator,x,stroke:[.29,.395,.32][index]});
    });
    const components=[];
    for(let i=0;i<6;i++){
      const fixture=group(line,0,-.423,.15);
      box(fixture,.51,.106,.61,charcoal,0,0,0,.029);
      box(fixture,.49,.043,.587,aluminum,0,.067,0,.024);
      const item=cyl(fixture,.167,.208,.125,coated,0,.15,0,24);
      cyl(fixture,.075,.075,.016,charcoal,0,.22,0,16);
      components.push({fixture,item});
    }
    box(line,.417,.49,.45,charcoal,1.485,-.911,.874,.025);
    box(line,.316,.279,.026,base,1.486,-.889,1.11,.016);
    batch(ctx,line,[[1.408,-.842,1.129,.034,.047,.014],[1.487,-.842,1.129,.034,.047,.014],[1.565,-.842,1.129,.034,.047,.014]],active);
    rod(line,[1.6,-.671,.85],[1.6,-.59,.85],.035,safety);
    return (t,u)=>{
      line.rotation.set(.33,-.37+.075*Math.sin(t*.48),-.068);
      line.position.z=-.56*(1-u);
      for(let i=0;i<components.length;i++){
        const {fixture,item}=components[i];
        const progress=(t*.167+i/components.length)%1;
        fixture.position.x=-2.24+progress*4.48;
        fixture.scale.setScalar(Math.min(1,progress*36,(1-progress)*36));
        item.rotation.y=t*.53+i;
      }
      for(const {actuator,indicator,x,stroke} of machines){
        const nearest=Math.min(...components.map(({fixture})=>Math.abs(fixture.position.x-x)));
        const pressure=Math.max(0,1-nearest/.25);
        actuator.position.y=.625-stroke*pressure;
        indicator.material=pressure>.48?active:idle;
      }
    };
  };

  SCENES['energy-grid'] = function(ctx) {
    const { T, root, p, box, cyl, mat, ink, rod, group, mesh } = ctx;
    const farm = group(root);
    farm.scale.setScalar(.88);
    const ocean = mat(blend(T,p.bg,p.metal,.31),.42,.31);
    const soil = mat(blend(T,p.bg,p.soft,.38),.18,.74);
    const moss = mat(blend(T,p.soft,p.bg,.26),.19,.68);
    const vegetation = mat(blend(T,p.soft,p.accent,.31),.22,.68);
    const shell = mat(p.fg,.29,.37);
    const hardware = mat(p.metal,.56,.37);
    const tip = mat(p.accent,.37,.31);
    const blue = mat(blend(T,p.bg,p.metal,.66),.55,.25);
    const cellGrid = mat(blend(T,p.metal,p.fg,.49),.53,.34);
    box(farm,4.82,.223,3.32,ocean,0,-1.489,.023,.102);
    const island = [[-2.32,-.66],[-1.76,-1.14],[-.33,-1.46],[.85,-1.41],[2.24,-.82],[2.28,.75],[1.82,1.33],[.22,1.51],[-.91,1.42],[-1.98,1.07]];
    const land = extrude(ctx,farm,island,.29,soil,0,-1.49);
    land.rotation.x=-Math.PI/2;
    const grasses = extrude(ctx,farm,island.map(([x,y])=>[x*.987,y*.98]),.027,moss,0,-1.199);
    grasses.rotation.x=-Math.PI/2;
    const walk = [];
    for(const [x,z,length,yaw] of [[-1.52,.57,1.04,-.42],[-.67,.51,.85,.47],[.15,.153,.97,.47],[.84,-.33,.81,.76],[1.44,-.72,.89,.37]]){
      walk.push([x,-1.164,z,length,.011,.1,yaw]);
    }
    batch(ctx,farm,walk,vegetation);
    const arrangements = [
      [-1.61,.135,2.07,.86,-.07],[-.01,-.613,2.43,.935,.22],[1.54,-.37,1.77,.702,.51]
    ];
    const rotors=[];
    arrangements.forEach(([x,z,height,span,phase])=>{
      const tower=group(farm,x,-1.175,z);
      cyl(tower,.191,.231,.052,soil,0,.029,0,26);
      cyl(tower,.129,.167,.096,hardware,0,.093,0,24);
      cyl(tower,.058,.115,height,shell,0,height/2+.087,0,28);
      cyl(tower,.093,.091,.062,tip,0,.586,0,20);
      const drive=group(tower,0,height+.086,0);
      drive.rotation.y=.135+phase*.33;
      box(drive,.224,.174,.36,shell,0,.0,.045,.067);
      box(drive,.175,.028,.239,hardware,0,.086,.033,.018);
      const hub=group(drive,0,0,.26);
      const cone=cyl(hub,.067,.117,.15,hardware,0,0,.024,24);
      cone.rotation.x=Math.PI/2;
      for(let blade=0;blade<3;blade++){
        const spar=group(hub,0,0,.038);
        spar.rotation.z=blade*TAU/3;
        const outline=[[-.049,.062],[-.096,span*.39],[-.078,span*.714],[-.007,span*.973],[.035,span],[.06,span*.84],[.117,span*.437],[.078,span*.176],[.035,.059]];
        const vane=extrude(ctx,spar,outline,.037,shell);
        vane.rotation.y=.133;
        extrude(ctx,spar,[[-.028,span*.892],[-.007,span*.973],[.035,span],[.046,span*.91]],.039,tip,0,0,.004);
      }
      rotors.push({hub,phase});
    });
    for(const [originX,originZ] of [[.07,1.02],[1.09,.986],[1.08,.55],[-1.16,1.11]]) {
      const panel=group(farm,originX,-.989,originZ);
      panel.rotation.x=-.38;
      rod(farm,[originX,-1.161,originZ],[originX,-.968,originZ],.027,hardware);
      box(panel,.75,.055,.45,hardware,0,0,0,.021);
      box(panel,.707,.023,.405,blue,0,.037,0,.009);
      batch(ctx,panel,[[-.177,.053,0,.015,.009,.398],[0,.053,0,.015,.009,.398],[.177,.053,0,.015,.009,.398],[0,.053,0,.696,.008,.012]],cellGrid);
    }
    const boulder=new T.IcosahedronGeometry(.066,0);
    [[-2.045,.37],[-1.851,.891],[-1.507,-.962],[-1.951,-.626],[1.9,-.604],[2.01,.21],[1.74,1.054],[-.57,1.248],[-.437,1.177]].forEach(([x,z],index)=>{
      const stone=mesh(farm,boulder,index%2?soil:vegetation,x,-1.136,z);
      stone.scale.set(1+(index%3)*.33,.52,1.36);
      stone.rotation.y=index;
    });
    batch(ctx,farm,[[-.93,-1.386,1.703,.71,.025,.015],[.17,-1.386,1.703,1.05,.025,.015],[1.25,-1.386,1.703,.7,.025,.015]],ink(p.soft));
    return (t,u)=>{
      farm.rotation.set(.26,-.43+Math.sin(t*.38)*.075,-.05);
      farm.position.y=-.13*(1-u);
      for(const {hub,phase} of rotors) hub.rotation.z=phase*TAU-t*(.91+phase*.45);
    };
  };
})();
