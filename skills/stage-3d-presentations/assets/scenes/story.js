(() => {
  function shapeMesh(T, mesh, parent, contour, material, depth, bevel = 0) {
    return mesh(parent, new T.ExtrudeGeometry(contour, {
      depth,
      steps: 1,
      curveSegments: 10,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2
    }), material);
  }

  function polygon(T, vertices) {
    const path = new T.Shape();
    path.moveTo(...vertices[0]);
    for (const vertex of vertices.slice(1)) path.lineTo(...vertex);
    path.closePath();
    return path;
  }

  function tube(T, mesh, parent, points, radius, material, segments = 28) {
    const path = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
    return mesh(parent, new T.TubeGeometry(path, segments, radius, 6, false), material);
  }

  function radialMarks(T, parent, count, radius, z, width, height, depth, material, start = 0) {
    const geometry = new T.BoxGeometry(width, height, depth);
    const marks = new T.InstancedMesh(geometry, material, count);
    const locator = new T.Group();
    for (let index = 0; index < count; index++) {
      const angle = start + index * Math.PI * 2 / count;
      locator.position.set(Math.sin(angle) * radius, Math.cos(angle) * radius, z);
      locator.rotation.z = -angle;
      locator.updateMatrix();
      marks.setMatrixAt(index, locator.matrix);
    }
    parent.add(marks);
  }

  function facingCylinder(cyl, parent, radius, depth, material, x, y, z, segments = 48) {
    const disk = cyl(parent, radius, radius, depth, material, x, y, z, segments);
    disk.rotation.x = Math.PI / 2;
    return disk;
  }

  SCENES['gallery-walk'] = function(ctx) {
    const { T, root, p, box, cyl, ring, group, mesh, mat, rod } = ctx;
    const gallery = group(root);
    const dark = mat('#253730', .33, .47);
    const copper = mat(p.accent, .7, .29);
    const bronze = mat('#786c50', .53, .32);
    const bone = mat(p.fg, .03, .72);
    const mint = mat(p.soft, .18, .49);
    const black = mat('#0f251f', .19, .78);
    const surround = mat('#485b50', .24, .56);
    const backing = box(gallery, 4.95, .16, 1.8, dark, 0, -1.83, -.18, .07);
    backing.rotation.y = .025;
    box(gallery, 4.71, .035, 1.59, copper, 0, -1.735, -.18, .014);
    box(gallery, 4.58, .045, 1.49, surround, 0, -1.7, -.18, .018);
    box(gallery, 4.75, .1, .36, dark, 0, 1.9, -.2, .04);
    box(gallery, 4.62, .024, .3, bronze, 0, 1.842, -.2, .008);
    for (const side of [-1, 1]) {
      const x = side * 2.28;
      box(gallery, .22, .035, .44, dark, x, -1.667, -.16, .012);
      box(gallery, .19, .035, .42, dark, x, 1.808, -.16, .012);
      cyl(gallery, .04, .04, .035, copper, x, -1.64, .015, 14);
      rod(gallery, [x, -1.66, -.22], [x, 1.8, -.22], .034, copper);
    }

    const panels = [
      { x: -1.46, y: -.03, z: -.18, width: 1.1, height: 1.85, tilt: .23, ground: mint },
      { x: 0, y: -.1, z: .39, width: 1.51, height: 2.39, tilt: -.07, ground: bone },
      { x: 1.46, y: .14, z: -.16, width: 1.1, height: 1.77, tilt: -.19, ground: black }
    ];
    const leaves = panels.map(({ x, y, z, width, height, tilt, ground }, index) => {
      const pivot = group(gallery, x, 1.79, z);
      const leaf = group(pivot, 0, y - 1.79, 0);
      const border = index === 1 ? copper : bronze;
      const imageWidth = width - .24;
      const imageHeight = height - .37;
      const top = height / 2 + .01;
      box(leaf, width, height, .105, dark, 0, 0, 0, .045);
      box(leaf, width - .025, height - .026, .036, border, 0, 0, .065, .029);
      box(leaf, width - .083, height - .086, .025, index === 1 ? bone : dark, 0, 0, .091, .019);
      box(leaf, imageWidth, imageHeight, .025, ground, 0, .056, .109, .012);
      box(leaf, index === 1 ? .27 : .16, .025, .013, index === 2 ? mint : bronze, -(width - .3) / 2 + .08, -height / 2 + .136, .111, .006);
      for (const side of [-1, 1]) {
        const anchor = side * (width / 2 - .17);
        cyl(leaf, .049, .049, .044, border, anchor, top, .039, 14);
        rod(leaf, [anchor, top, .039], [anchor, 1.79 - y, .039], .012, bronze);
        cyl(pivot, .041, .041, .06, border, anchor, -.029, .039, 14);
      }
      if (index === 1 && ctx.photo) {
        const source = ctx.photo.map?.image;
        const aspect = source?.width > 0 && source?.height > 0 ? source.width / source.height : imageWidth / imageHeight;
        const fittedWidth = Math.min(imageWidth, imageHeight * aspect);
        const fittedHeight = fittedWidth / aspect;
        mesh(leaf, new T.PlaneGeometry(fittedWidth, fittedHeight), ctx.photo, 0, .056, .125);
      } else if (index === 1) {
        const relief = group(leaf, 0, .053, .135);
        facingCylinder(cyl, relief, .51, .056, black, 0, .19, .012);
        ring(relief, .43, .012, bronze, 0, .19, .048);
        const crest = polygon(T, [[-.41, -.53], [.15, -.41], [.44, -.085], [.31, -.63], [-.36, -.56]]);
        shapeMesh(T, mesh, relief, crest, mint, .041, .008);
        for (let line = 0; line < 6; line++) {
          const offset = -.32 + .126 * line;
          const extent = Math.sqrt(.41 * .41 - offset * offset);
          const band = box(relief, 2 * extent, .019, .012, copper, 0, .19 + offset, .051, .006);
          band.rotation.z = -.09;
        }
      } else if (index === 0) {
        const relief = group(leaf, 0, .05, .14);
        for (let line = 0; line < 4; line++) {
          const radius = .17 + line * .076;
          const arch = new T.TorusGeometry(radius, .012, 6, 28, Math.PI * 1.23);
          const curve = mesh(relief, arch, line % 2 ? dark : bronze, 0, -.2, line * .012);
          curve.rotation.z = -.35;
        }
        box(relief, .57, .03, .012, dark, 0, -.43, .018, .006);
      } else {
        const relief = group(leaf, 0, .06, .14);
        const oval = ring(relief, .31, .018, mint, 0, .12, .025);
        oval.scale.set(.7, 1.29, 1);
        facingCylinder(cyl, relief, .135, .028, copper, .11, -.19, .049, 32);
        rod(relief, [-.27, -.46, .033], [.24, .51, .033], .011, bronze);
      }
      return { pivot, tilt };
    });

    return (t, u) => {
      gallery.rotation.set(.065 + .025 * Math.sin(.46 * t), -.12 + .035 * Math.sin(.28 * t), -.025);
      leaves.forEach(({ pivot, tilt }, index) => {
        const phase = t * .73 + index * 1.37;
        pivot.rotation.y = tilt + .06 * Math.sin(phase);
        pivot.rotation.x = .014 * Math.cos(phase);
        pivot.rotation.z = .014 * Math.sin(phase) + (1 - u) * (index - 1) * .095;
      });
    };
  };

  SCENES['crossroads'] = function(ctx) {
    const { root, p, box, cyl, group, mat, ink } = ctx;
    const stage = group(root);
    stage.scale.setScalar(.98);
    const steel = mat('#2c2435', .39, .41);
    const floor = mat('#40334b', .26, .49);
    const shadow = mat('#120d19', .1, .7);
    const casing = mat('#665364', .33, .48);
    const trim = mat('#bf8d71', .69, .34);
    const hardware = mat('#dcb395', .67, .28);
    const panels = [mat('#513e58', .24, .48), mat('#523a4d', .22, .48), mat('#3f4059', .24, .48)];
    const detail = mat('#75617a', .42, .44);
    const light = mat(p.accent, .06, .5, { emissive: p.accent, emissiveIntensity: .45 });
    box(stage, 5.12, .18, 2.55, steel, 0, -1.67, .19, .07);
    box(stage, 4.91, .11, 2.36, floor, 0, -1.53, .15, .05);
    box(stage, 4.65, .052, 2.17, shadow, 0, -1.451, .12, .019);
    box(stage, 4.74, .024, .032, trim, 0, -1.54, 1.331, .006);
    const lamp = ink('#e0aaa4');

    const portals = [-1.55, 0, 1.55].map((x, index) => {
      const bay = group(stage, x, -.055, index === 1 ? -.36 : -.13);
      const panel = panels[index];
      const sign = group(bay);
      sign.rotation.y = (1 - index) * .09;
      box(sign, 1.38, 2.76, .25, steel, 0, 0, -.165, .034);
      box(sign, 1.166, 2.57, .031, light, 0, -.06, -.021, .014);
      box(sign, 1.095, 2.51, .029, shadow, 0, -.083, .002, .009);
      box(sign, 1.34, .11, .21, casing, 0, 1.302, .023, .02);
      box(sign, 1.29, .022, .048, hardware, 0, 1.295, .134, .006);
      for (const side of [-1, 1]) {
        box(sign, .105, 2.61, .19, casing, side * .618, -.028, .021, .015);
        box(sign, .017, 2.56, .022, trim, side * .567, -.037, .126, .004);
      }
      box(sign, 1.332, .039, .39, steel, 0, -1.315, .083, .012);
      box(sign, 1.12, .013, .042, hardware, 0, -1.284, .28, .004);
      box(bay, 1.36, .028, .14, floor, 0, -1.343, .95, .016);
      box(bay, .73, .014, .027, lamp, 0, -1.321, .967, .006);

      const hinge = group(sign, -.549, -.04, .1);
      box(hinge, 1.088, 2.51, .092, panel, .55, .009, .033, .031);
      box(hinge, 1.004, 2.424, .017, shadow, .55, .009, .081, .017);
      box(hinge, .982, 2.403, .031, panel, .55, .009, .085, .015);
      for (const [height, y] of [[1.083, .539], [.829, -.676]]) {
        box(hinge, .815, height, .02, detail, .55, y, .106, .018);
        box(hinge, .775, height - .045, .026, shadow, .55, y, .12, .013);
        box(hinge, .731, height - .089, .018, panel, .55, y, .136, .009);
      }
      box(hinge, .1, .227, .021, trim, .935, -.077, .123, .02);
      facingCylinder(cyl, hinge, .045, .052, hardware, .935, -.046, .164, 20);
      box(hinge, .196, .036, .052, hardware, .851, -.046, .189, .015);
      for (const y of [-.94, .91]) cyl(hinge, .03, .03, .14, trim, .007, y, .068, 12);
      return hinge;
    });

    return (t, u) => {
      stage.rotation.set(.105, -.075 + .043 * Math.sin(t * .27), 0);
      portals.forEach((door, index) => {
        const local = Math.max(0, u * 1.18 - Math.abs(1 - index) * .18);
        door.rotation.y = -.18 * Math.min(1, local) + .019 * Math.sin(t * .65 + index * .44);
      });
    };
  };

  SCENES['stopwatch'] = function(ctx) {
    const { T, root, p, box, cyl, ring, group, mesh, mat, ink } = ctx;
    const watch = group(root);
    const caseMetal = mat('#8ba1ad', .78, .25);
    const polished = mat('#b4c5cc', .77, .21);
    const recess = mat('#243745', .43, .42);
    const dialMat = mat('#122533', .17, .53);
    const markings = ink('#d1dbd7');
    const fine = ink('#7b969e');
    const needle = ink(p.accent);

    const caseProfile = [[0, -.44], [1.24, -.44], [1.43, -.39], [1.57, -.28], [1.63, -.1], [1.63, .14], [1.56, .27], [1.51, .35], [1.46, .39], [1.39, .39], [1.33, .32], [0, .32]];
    const body = mesh(watch, new T.LatheGeometry(caseProfile.map(([r, d]) => new T.Vector2(r, d)), 72), caseMetal);
    body.rotation.x = Math.PI / 2;
    facingCylinder(cyl, watch, 1.575, .145, recess, 0, 0, -.119, 72);
    ring(watch, 1.574, .021, polished, 0, 0, -.253);
    ring(watch, 1.61, .025, recess, 0, 0, .074);
    ring(watch, 1.536, .033, polished, 0, 0, .294);
    ring(watch, 1.455, .028, polished, 0, 0, .37);
    ring(watch, 1.404, .027, recess, 0, 0, .355);
    facingCylinder(cyl, watch, 1.376, .046, dialMat, 0, 0, .35, 64);
    ring(watch, 1.31, .01, fine, 0, 0, .38);
    ring(watch, 1.096, .006, fine, 0, 0, .381);
    radialMarks(T, watch, 60, 1.256, .382, .014, .084, .006, fine);
    radialMarks(T, watch, 12, 1.224, .389, .043, .151, .009, markings);
    facingCylinder(cyl, watch, .312, .012, recess, 0, -.5, .382, 48);
    const subDial = group(watch, 0, -.5, .394);
    ring(subDial, .287, .008, fine);
    radialMarks(T, subDial, 12, .247, .001, .011, .043, .005, fine);
    const smallHand = group(subDial, 0, 0, .02);
    box(smallHand, .018, .195, .011, markings, 0, .056, 0, .004);
    facingCylinder(cyl, subDial, .026, .022, polished, 0, 0, .033, 20);

    const sweep = group(watch, 0, 0, .459);
    const pointer = polygon(T, [[-.036, -.3], [.038, -.3], [.021, .57], [0, 1.24], [-.018, .57]]);
    shapeMesh(T, mesh, sweep, pointer, needle, .009);
    facingCylinder(cyl, sweep, .053, .018, needle, 0, -.26, .005, 20);
    facingCylinder(cyl, watch, .1, .062, recess, 0, 0, .452, 28);
    facingCylinder(cyl, watch, .068, .055, polished, 0, 0, .486, 28);
    facingCylinder(cyl, watch, .038, .013, needle, 0, 0, .518, 22);

    const crown = group(watch, 0, 1.671, -.068);
    cyl(crown, .133, .177, .221, recess, 0, .031, 0, 32);
    cyl(crown, .232, .225, .182, caseMetal, 0, .165, 0, 42);
    cyl(crown, .192, .229, .052, polished, 0, .27, 0, 42);
    cyl(crown, .093, .093, .102, caseMetal, 0, .324, 0, 26);
    ring(crown, .218, .034, polished, 0, .49, 0).scale.set(1.03, .88, 1);
    const knurl = group(crown, 0, .166, 0);
    knurl.rotation.x = -Math.PI / 2;
    radialMarks(T, knurl, 24, .226, 0, .02, .023, .139, recess);

    for (const side of [-1, 1]) {
      const pusher = group(watch, side * 1.024, 1.254, -.041);
      pusher.rotation.z = side * -.63;
      cyl(pusher, .079, .116, .192, recess, 0, .039, 0, 22);
      cyl(pusher, .159, .161, .086, polished, 0, .158, 0, 26);
      cyl(pusher, .139, .157, .027, caseMetal, 0, .211, 0, 26);
    }

    if (ctx.slide.timer && (matchMedia('(prefers-reduced-motion: reduce)').matches ||
        new URLSearchParams(location.search).has('proof'))) sweep.visible = false;
    return (t, u) => {
      watch.rotation.set(.17 - .07 * u, -.42 + .24 * u + .065 * Math.sin(t * .39), -.15 + .055 * u);
      watch.position.y = -.13 + .045 * Math.sin(t * .85);
      const duration = ctx.slide.timer || 60;
      sweep.rotation.z = -Math.min(t, duration) * 2 * Math.PI / duration;
      smallHand.rotation.z = -.82 - t * Math.PI / 1800;
      crown.position.y = 1.671 - (1 - u) * .058;
    };
  };

  SCENES['paper-trail'] = function(ctx) {
    const { T, root, p, box, group, mesh, mat, rod } = ctx;
    const file = group(root);
    const red = mat('#a34d42', .04, .67);
    const redShadow = mat('#713a35', .13, .6);
    const kraft = mat('#cab28a', .03, .78);
    const cream = mat(p.fg, .02, .79);
    const warm = mat('#e4d5b9', .02, .8);
    const edge = mat('#ba9e79', .05, .7);
    const print = mat('#8a6f59', .03, .7);
    const wire = mat('#c7ab87', .79, .26);
    const rust = mat('#a0513d', .08, .6);
    const indigo = mat('#596667', .11, .57);

    const coverContour = new T.Shape();
    coverContour.moveTo(-1.99, -1.51);
    coverContour.lineTo(1.96, -1.51);
    coverContour.quadraticCurveTo(2.01, -1.51, 2.01, -1.44);
    coverContour.lineTo(2.01, 1.17);
    coverContour.quadraticCurveTo(2.01, 1.24, 1.94, 1.24);
    coverContour.lineTo(.64, 1.24);
    coverContour.lineTo(.47, 1.47);
    coverContour.lineTo(-1.78, 1.47);
    coverContour.lineTo(-1.96, 1.27);
    coverContour.quadraticCurveTo(-2, 1.22, -2, 1.15);
    coverContour.closePath();
    const bottom = shapeMesh(T, mesh, file, coverContour, redShadow, .095, .045);
    bottom.position.set(.04, -.13, -.27);
    const inside = shapeMesh(T, mesh, file, coverContour, kraft, .045, .02);
    inside.position.set(.035, -.1, -.136);

    const back = group(file, .097, -.029, -.032);
    back.rotation.z = -.13;
    const innerContour = polygon(T, [[-1.67, -1.36], [1.64, -1.36], [1.66, 1.12], [1.48, 1.12], [1.33, 1.37], [.46, 1.37], [.32, 1.15], [-1.65, 1.15]]);
    shapeMesh(T, mesh, back, innerContour, red, .064, .02);
    box(back, .46, .072, .01, warm, .894, 1.254, .067, .019);
    for (let index = 0; index < 5; index++) {
      const sheet = group(file, .06 - index * .067, -.06 + index * .045, .04 + index * .039);
      sheet.rotation.z = .009 + .034 * index;
      box(sheet, 3.16, 2.48, .034, index % 2 ? warm : cream, 0, 0, 0, .022);
      box(sheet, .39, .17, .026, index % 2 ? red : indigo, 1.618, .82 - index * .29, .009, .019);
    }

    const report = group(file, -.14, .237, .33);
    const reportContour = polygon(T, [[-1.49, -1.19], [1.47, -1.19], [1.47, .89], [1.199, 1.17], [-1.49, 1.17]]);
    shapeMesh(T, mesh, report, reportContour, cream, .038, .01);
    const turnedCorner = shapeMesh(T, mesh, report, polygon(T, [[1.195, 1.17], [1.195, .887], [1.47, .887]]), edge, .012, .004);
    turnedCorner.position.z = .043;
    box(report, .094, 1.91, .01, rust, -1.23, -.008, .052, .004);
    box(report, 1.05, .049, .01, rust, -.435, .796, .052, .006);
    box(report, .77, .024, .008, print, .579, .798, .052, .004);
    const excerpt = group(report, -.183, .097, .056);
    box(excerpt, 1.84, .95, .017, warm, 0, 0, 0, .019);
    box(excerpt, 1.711, .824, .019, indigo, 0, 0, .016, .01);
    const silhouette = polygon(T, [[-.855, -.415], [-.855, -.28], [-.43, .14], [-.27, .08], [.026, .34], [.22, .265], [.85, -.35], [.85, -.415]]);
    shapeMesh(T, mesh, excerpt, silhouette, edge, .012).position.z = .031;
    const foreground = polygon(T, [[-.522, -.415], [-.1, -.11], [.093, -.17], [.39, .045], [.83, -.324], [.85, -.415]]);
    shapeMesh(T, mesh, excerpt, foreground, rust, .01).position.z = .047;
    for (let index = 0; index < 4; index++) {
      const width = [1.81, 1.46, 1.69, .92][index];
      box(report, width, .022, .008, print, -1.075 + width / 2, -.525 - index * .102, .051, .003);
    }

    const clip = group(report, -.91, .96, .074);
    clip.rotation.z = -.17;
    tube(T, mesh, clip, [[-.063, -.249, .004], [-.071, .17, .004], [-.06, .276, .001], [.032, .287, .001], [.09, .192, -.006], [.088, -.221, -.006], [.078, -.304, -.003], [.006, -.345, .007], [-.145, -.285, .027], [-.151, .173, .027]], .016, wire, 54);
    rod(file, [-1.73, -1.452, -.093], [1.91, -1.451, -.093], .022, edge);
    const strap = group(file, 1.232, -.6, .18);
    strap.rotation.z = -.09;
    box(strap, .153, 1.82, .037, redShadow, 0, -.1, 0, .01);
    box(strap, .204, .319, .042, wire, 0, -.704, .027, .025);
    box(strap, .119, .23, .019, redShadow, 0, -.704, .052, .018);

    return (t, u) => {
      file.rotation.set(.21 + .1 * (1 - u), -.234 + .034 * Math.sin(t * .52), -.196);
      report.position.y = .227 - .39 * (1 - u);
      report.position.x = -.145 + .17 * (1 - u);
      report.rotation.z = .118 - .098 * (1 - u) + .012 * Math.sin(t * .47);
    };
  };

  SCENES['theatre-seat'] = function(ctx) {
    const { T, root, p, box, cyl, group, mesh, mat, ring } = ctx;
    const house = group(root);
    house.scale.setScalar(.95);
    const cast = mat('#302230', .55, .47);
    const shell = mat('#492638', .28, .5);
    const velvet = mat('#a63356', .03, .7);
    const velvetLight = mat('#c14668', .04, .68);
    const velvetDark = mat('#692439', .02, .73);
    const welt = mat('#d27485', .15, .56);
    const wood = mat('#a0675f', .22, .49);
    const rearVelvet = mat('#663147', .04, .72);
    const rearSeam = mat('#8b5067', .1, .59);
    const brass = mat('#a67b71', .71, .35);
    const shine = mat(p.accent, .09, .47, { emissive: p.accent, emissiveIntensity: .37 });
    const floor = mat('#422639', .22, .68);
    const foundation = mat('#2a1a2a', .24, .66);

    box(house, 4.96, .15, 3.05, foundation, 0, -1.641, .02, .076);
    box(house, 4.69, .066, 2.87, floor, 0, -1.53, .017, .032);
    box(house, 4.77, .02, .035, brass, 0, -1.6, 1.51, .006);
    box(house, 4.72, .241, .95, foundation, 0, -1.432, -.96, .049);
    box(house, 4.59, .035, .893, floor, 0, -1.3, -.965, .017);
    for (const side of [-1, 1]) {
      box(house, .1, .022, 2.43, foundation, side * 2.12, -1.484, .074, .01);
      for (const z of [.21, .76, 1.29]) box(house, .055, .016, .13, shine, side * 2.12, -1.468, z, .008);
    }

    const shield = new T.Shape();
    shield.moveTo(-.66, -.76);
    shield.quadraticCurveTo(-.76, -.4, -.73, .55);
    shield.quadraticCurveTo(-.72, .85, -.49, .9);
    shield.quadraticCurveTo(0, .978, .49, .9);
    shield.quadraticCurveTo(.72, .85, .73, .55);
    shield.quadraticCurveTo(.76, -.4, .66, -.76);
    shield.quadraticCurveTo(0, -.866, -.66, -.76);
    shield.closePath();

    function seatAt(x, y, z, scale, hero) {
      const seat = group(house, x, y, z);
      seat.scale.setScalar(scale);
      const upholstery = hero ? velvet : rearVelvet;
      const stitch = hero ? welt : rearSeam;
      const back = group(seat, 0, .432, -.429);
      back.rotation.x = -.19;
      shapeMesh(T, mesh, back, shield, shell, .135, .042);
      const padded = shapeMesh(T, mesh, back, shield, upholstery, .137, .064);
      padded.scale.set(.877, .898, 1);
      padded.position.set(0, .026, .163);
      const headrest = box(back, 1.137, .486, .15, hero ? velvetLight : upholstery, 0, .551, .323, .074);
      headrest.rotation.x = .019;
      for (const side of [-1, 1]) {
        const dx = side * .5;
        const piping = [[dx, -.62, .323], [dx * 1.14, -.47, .367], [dx * 1.19, .07, .374], [dx * 1.17, .59, .394], [dx * .94, .745, .395]];
        tube(T, mesh, back, piping, .013, stitch, 18);
        box(seat, .375, .079, .999, cast, side * .535, -1.075, .068, .037);
        const leg = box(seat, .155, .596, .19, cast, side * .565, -.764, -.056, .035);
        leg.rotation.x = -.17;
        box(seat, .086, .554, .163, brass, side * .565, -.742, -.003, .015);
        const armSide = side * .828;
        const arm = box(seat, .14, .716, .174, cast, armSide, -.49, .23, .036);
        arm.rotation.x = -.24;
        box(seat, .268, .118, 1.096, shell, armSide, -.092, .162, .053);
        box(seat, .239, .07, 1.035, wood, armSide, -.032, .153, .03);
        cyl(seat, .089, .085, .025, cast, armSide, .009, .522, 20);
        ring(seat, .087, .009, brass, armSide, .023, .522).rotation.x = -Math.PI / 2;
      }

      const pivot = group(seat, 0, -.428, -.532);
      box(pivot, 1.4, .123, 1.096, shell, 0, 0, .506, .07);
      const cushion = box(pivot, 1.32, .242, 1.025, upholstery, 0, .102, .54, .11);
      cushion.rotation.x = -.047;
      tube(T, mesh, pivot, [[-.58, .164, .456], [-.595, .186, .885], [-.52, .19, 1.044], [0, .207, 1.065], [.52, .19, 1.044], [.595, .186, .885], [.58, .164, .456]], .012, stitch, 30);
      return pivot;
    }

    seatAt(-1.555, -.528, -.86, .69, false);
    seatAt(1.555, -.528, -.86, .69, false);
    const cushion = seatAt(0, -.365, .231, 1.035, true);

    return (t, u) => {
      house.rotation.set(.14 + .025 * Math.cos(.36 * t), -.2 + .055 * Math.sin(t * .29), -.012);
      cushion.rotation.x = -.89 * (1 - u) - .034;
    };
  };

  SCENES['midnight-orbit'] = function(ctx) {
    const { T, root, p, group, mesh, sphere, mat, ink } = ctx;
    const assembly = group(root, .02, -.015, 0);
    const stars = group(root, 0, 0, -1.62);
    const starInk = ink('#7888af');
    const silver = mat(p.soft, .67, .38);
    const gold = mat(p.accent, .56, .31);
    const cobalt = mat('#7385de', .47, .35);
    const dusk = mat('#303b79', .6, .44);
    const stone = mat('#6272a7', .27, .49);
    const hot = ink('#ffdeaa');
    const blue = ink('#c8c7ff');

    const pinpricks = new T.InstancedMesh(new T.IcosahedronGeometry(.027, 0), starInk, 36);
    const marker = new T.Group();
    for (let index = 0; index < 36; index++) {
      const angle = index * 2.39996;
      const radius = 1.6 + ((index * 13) % 17) * .052;
      marker.position.set(radius * Math.cos(angle), radius * .87 * Math.sin(angle), .13 * Math.sin(index * 3.91));
      marker.scale.setScalar(.35 + (index % 5) * .12);
      marker.updateMatrix();
      pinpricks.setMatrixAt(index, marker.matrix);
    }
    stars.add(pinpricks);

    const kernel = group(assembly);
    sphere(kernel, .68, dusk);
    const solid = new T.SphereGeometry(.688, 48, 26, -.75, 1.14, .011, Math.PI - .022);
    mesh(kernel, solid, silver);
    mesh(kernel, new T.SphereGeometry(.686, 40, 20, 2.02, .105, .012, Math.PI - .024), gold);
    mesh(kernel, new T.TorusGeometry(.68, .013, 6, 72), cobalt).rotation.x = Math.PI / 2;
    mesh(kernel, new T.TorusGeometry(.703, .021, 8, 72, 3.9), silver).rotation.y = .57;

    const lanes = [
      { radius: 1.05, x: -.58, y: -.16, twist: .2, material: gold, tint: hot, speed: .77, start: .66, size: .073 },
      { radius: 1.4, x: 1.04, y: .34, twist: .44, material: silver, tint: blue, speed: -.47, start: 2.27, size: .102 },
      { radius: 1.79, x: -.74, y: .62, twist: -.36, material: cobalt, tint: blue, speed: .39, start: 4.59, size: .086 },
      { radius: 2.155, x: .52, y: -.47, twist: -.17, material: stone, tint: hot, speed: -.27, start: 1.79, size: .12 }
    ];
    const satellites = lanes.map(({ radius, x, y, twist, material, tint, speed, start, size }, index) => {
      const lane = group(assembly);
      lane.rotation.set(x, y, twist);
      const band = mesh(lane, new T.TorusGeometry(radius, .016 + index * .002, 8, 84, Math.PI * 1.72), material);
      band.rotation.z = index * 1.03;
      const inlay = mesh(lane, new T.TorusGeometry(radius - .049, .009, 6, 52, Math.PI * .57), tint);
      inlay.rotation.z = 1.89 + index * .87;
      const dot = group(lane);
      mesh(dot, new T.IcosahedronGeometry(size, 1), material);
      mesh(dot, new T.IcosahedronGeometry(size * .47, 0), tint, .013, .018, size * .87);
      if (index === 3) {
        const moonRing = mesh(dot, new T.TorusGeometry(size * 1.46, .011, 6, 26), gold);
        moonRing.rotation.set(.39, .21, -.44);
      }
      return { dot, radius, start, speed };
    });

    return (t, u) => {
      assembly.rotation.set(.124, -.47 * (1 - u) + .13 * Math.sin(t * .24), -.12 + t * .045);
      kernel.rotation.set(-.23, t * .27 + .5, .23);
      satellites.forEach(({ dot, radius, start, speed }) => {
        const angle = start + t * speed;
        dot.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0);
        dot.rotation.z = angle;
      });
    };
  };

  SCENES['kinetic-type'] = function(ctx) {
    const { T, root, p, slide, box, cyl, group, mesh, mat, ink, label } = ctx;
    const sign = group(root);
    const dark = mat('#253538', .45, .43);
    const recess = mat('#131f22', .28, .47);
    const casting = mat('#828a79', .61, .39);
    const gloss = mat(p.accent, .25, .43);
    const brass = mat('#c3a454', .62, .39);
    const paper = ink(p.fg);
    const textColor = '#253538';
    const inkDark = ink(textColor);
    const yellow = ink(p.accent);

    box(sign, 4.73, 3.52, .369, dark, 0, .135, -.09, .088);
    box(sign, 4.68, 3.47, .15, casting, 0, .135, .145, .062);
    box(sign, 4.53, 3.31, .17, recess, 0, .135, .208, .054);
    box(sign, 4.415, 2.83, .055, brass, 0, .142, .315, .038);
    box(sign, 4.37, 2.77, .047, recess, 0, .142, .336, .031);
    box(sign, 4.42, .118, .05, gloss, 0, 1.686, .326, .022);
    box(sign, 4.42, .118, .05, gloss, 0, -1.412, .326, .022);
    box(sign, 4.31, .39, .305, dark, 0, -.013, -.317, .05);
    for (const side of [-1, 1]) {
      box(sign, .075, 2.677, .052, brass, side * 2.212, .14, .34, .011);
      box(sign, .46, .098, .67, dark, side * 1.571, -1.654, -.138, .027);
      for (const y of [-1.412, 1.686]) facingCylinder(cyl, sign, .036, .02, casting, side * 2.083, y, .364, 14);
    }

    const metric = String(slide.metric ?? '').trim();
    const title = String(slide.title ?? '').replace(/\*/gu, '').trim();
    const compact = metric && Array.from(metric).length <= 10 ? metric : title;
    const words = compact.length > 0 && compact.length <= 13 ? compact.split(/\s+/u) : [];
    const tiles = [];

    function addTile(x, y, width, height, payload, motifIndex) {
      const flip = group(sign, x, y, .438);
      const color = motifIndex % 3 === 0 ? yellow : paper;
      box(flip, width, height, .116, dark, 0, 0, 0, .058);
      for (const side of [-1, 1]) {
        box(flip, width - .035, height / 2 - .039, .063, color, 0, side * height / 4, .094, .028);
        const pin = cyl(flip, .032, .032, .062, brass, side * (width / 2 + .018), 0, .012, 12);
        pin.rotation.z = Math.PI / 2;
      }
      if (payload) {
        label(flip, payload, width * .92, height * .88, 0, 0, .137, textColor);
      } else {
        const arc = new T.TorusGeometry(height * .223, height * .063, 10, 48, motifIndex % 2 === 0 ? Math.PI * 1.5 : Math.PI);
        mesh(flip, arc, inkDark, 0, 0, .133).rotation.z = motifIndex * Math.PI / 2;
      }
      box(flip, width - .021, .033, .019, recess, 0, 0, .157, .007);
      tiles.push(flip);
    }

    if (words.length === 1 && Array.from(words[0]).length <= 4 && /^[a-zA-Z0-9%$?!#&+.,-]+$/u.test(words[0])) {
      const glyphs = Array.from(words[0]);
      const pitch = 4.185 / glyphs.length;
      const height = glyphs.length > 2 ? 2.21 : 2.51;
      glyphs.forEach((glyph, index) => addTile(pitch * (index - (glyphs.length - 1) / 2), .142, pitch - .084, height, glyph, index));
    } else if (words.length === 1) {
      addTile(0, .142, 4.19, 2.49, words[0], 0);
    } else if (words.length === 2) {
      addTile(0, .787, 4.19, 1.24, words[0], 1);
      addTile(0, -.503, 4.19, 1.24, words[1], 0);
    } else {
      for (let index = 0; index < 3; index++) {
        addTile((index - 1) * 1.4, .142, 1.32, 1.88, '', index);
      }
    }

    return (t, u) => {
      sign.rotation.set(.13 - .07 * u, -.32 + .26 * u + .026 * Math.sin(t * .39), .055);
      tiles.forEach((tile, index) => {
        const cue = Math.min(1, Math.max(0, u * 1.52 - index * .14));
        const settle = cue * cue * (3 - 2 * cue);
        tile.rotation.x = -(1 - settle) * 1.15 + .047 * Math.sin(cue * Math.PI * 1.6) * (1 - cue);
      });
    };
  };

  SCENES['origami-flight'] = function(ctx) {
    const { T, root, p, group, mesh, sphere, mat, ink, rod } = ctx;
    const airspace = group(root);
    const glider = group(airspace);
    const ivory = mat(p.fg, .04, .81, { side: T.DoubleSide });
    const light = mat('#f8dfbf', .04, .8, { side: T.DoubleSide });
    const shadow = mat('#b9c2af', .06, .71, { side: T.DoubleSide });
    const mint = mat(p.soft, .07, .65, { side: T.DoubleSide });
    const folded = mat('#739f97', .11, .63, { side: T.DoubleSide });
    const warm = mat(p.accent, .08, .6, { side: T.DoubleSide });
    const fineTrail = ink('#517f83');
    const brightTrail = ink('#dfaa78');
    const faintTrail = ink('#315764');

    function facet(parent, material, points) {
      const positions = new Float32Array(points.flat());
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setIndex(points.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]);
      geometry.computeVertexNormals();
      return mesh(parent, geometry, material);
    }

    const nose = [2.17, .13, 0];
    const tail = [-1.43, -.034, 0];
    const belly = [-1.39, -.42, 0];
    for (const side of [-1, 1]) {
      const rootCrease = [-1.12, -.024, .45 * side];
      const flap = [-1.54, .074, .58 * side];
      const outerWing = [-1.78, .19, 1.39 * side];
      const edgeCrease = [-1.59, .156, 1.14 * side];
      const lift = [-1.47, .249, 1.17 * side];
      const insideEdge = [-1.43, -.051, .355 * side];

      facet(glider, side > 0 ? ivory : light, [nose, edgeCrease, flap, rootCrease]);
      facet(glider, side > 0 ? mint : ivory, [nose, outerWing, edgeCrease]);
      facet(glider, side > 0 ? light : mint, [outerWing, lift, edgeCrease]);
      facet(glider, side > 0 ? light : shadow, [nose, rootCrease, tail]);
      facet(glider, folded, [tail, rootCrease, flap, insideEdge]);
      facet(glider, side > 0 ? shadow : folded, [nose, insideEdge, belly]);
      facet(glider, side > 0 ? warm : shadow, [belly, insideEdge, tail]);
      const lowerNose = [2.169, .112, .002 * side];
      const lowerOuter = [-1.78, .173, 1.39 * side];
      const lowerFlap = [-1.54, .057, .58 * side];
      facet(glider, shadow, [lowerNose, lowerOuter, lowerFlap, insideEdge]);
      facet(glider, light, [nose, lowerNose, lowerOuter, outerWing]);
      facet(glider, ivory, [outerWing, lowerOuter, lowerFlap, flap]);
      rod(glider, nose, rootCrease, .007, side > 0 ? shadow : folded);
      rod(glider, flap, edgeCrease, .005, shadow);
    }
    rod(glider, nose, tail, .009, shadow);
    rod(glider, nose, belly, .007, light);

    const flightPath = [
      [-2.145, -1.432, .186],
      [-2.411, -1.102, -.31],
      [-2.18, -.656, -.74],
      [-1.554, -.466, -.994],
      [-.898, -.549, -1.09],
      [-.55, -.783, -.93],
      [-.7, -1.145, -.672],
      [-1.21, -1.251, -.364],
      [-1.771, -1.127, -.202],
      [-2.013, -.849, -.33],
      [-1.766, -.47, -.585],
      [-1.271, -.25, -.68]
    ];
    tube(T, mesh, airspace, flightPath, .015, brightTrail, 80);
    tube(T, mesh, airspace, [[-2.65, -.843, -.37], [-2.42, -.43, -.89], [-1.619, -.224, -1.37], [-.76, -.324, -1.41], [-.37, -.705, -1.18]], .012, fineTrail, 40);
    tube(T, mesh, airspace, [[-2.585, -1.4, -.19], [-2.45, -1.61, -.08], [-2.16, -1.749, .24], [-1.75, -1.832, .49]], .009, faintTrail, 32);
    sphere(airspace, .045, brightTrail, ...flightPath[0]);
    sphere(airspace, .041, fineTrail, -.37, -.705, -1.18);

    return (t, u) => {
      airspace.rotation.y = -.13 + .048 * Math.sin(.35 * t);
      glider.position.set(-.13 + .4 * u + .09 * Math.sin(.57 * t), .26 + .36 * u + .08 * Math.sin(.94 * t), .11);
      glider.rotation.set(-.73 + .18 * (1 - u) + .075 * Math.sin(.72 * t), -.18 + .08 * Math.sin(.56 * t), .335 + .084 * Math.sin(.61 * t));
    };
  };
})();
