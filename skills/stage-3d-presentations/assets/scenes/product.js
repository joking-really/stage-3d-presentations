(() => {
  function axial(ctx, parent, radiusTop, radiusBottom, length, material, x = 0, y = 0, z = 0, segments = 44) {
    const part = ctx.cyl(parent, radiusTop, radiusBottom, length, material, x, y, z, segments);
    part.rotation.x = Math.PI / 2;
    return part;
  }

  function turned(ctx, parent, profile, material, x = 0, y = 0, z = 0, segments = 48) {
    const { T, mesh } = ctx;
    const points = profile.map(([radius, height]) => new T.Vector2(radius, height));
    return mesh(parent, new T.LatheGeometry(points, segments), material, x, y, z);
  }

  function collar(ctx, parent, outer, inner, length, material, z = 0) {
    const edge = Math.min((outer - inner) * .28, length * .22);
    const back = -length / 2;
    const front = length / 2;
    const part = turned(ctx, parent, [
      [inner, back + edge], [inner + edge, back],
      [outer - edge, back], [outer, back + edge],
      [outer, front - edge], [outer - edge, front],
      [inner + edge, front], [inner, front - edge],
      [inner, back + edge]
    ], material, 0, 0, z);
    part.rotation.x = Math.PI / 2;
    return part;
  }

  function instances(ctx, parent, geometry, material, poses) {
    const { T } = ctx;
    const result = new T.InstancedMesh(geometry, material, poses.length);
    const transform = new T.Matrix4();
    poses.forEach(([x, y, z, angle = 0], index) => {
      transform.makeRotationZ(angle).setPosition(x, y, z);
      result.setMatrixAt(index, transform);
    });
    result.instanceMatrix.needsUpdate = true;
    result.computeBoundingSphere();
    parent.add(result);
    return result;
  }

  function radialPoses(count, radius, z, offset = 0) {
    return Array.from({ length: count }, (_, i) => {
      const angle = Math.PI * 2 * i / count + offset;
      return [-radius * Math.sin(angle), radius * Math.cos(angle), z, angle];
    });
  }

  function tube(ctx, parent, points, radius, material, segments = 30) {
    const { T, mesh } = ctx;
    const path = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
    return mesh(parent, new T.TubeGeometry(path, segments, radius, 8, false), material);
  }

  SCENES['precision-launch'] = function (ctx) {
    const { T, root, p, box, ring, group, mat } = ctx;
    const watch = group(root);
    const titanium = mat(p.metal, .84, .28);
    const polished = mat('#dbd6c9', .92, .23);
    const bronze = mat(p.accent, .78, .3);
    const leather = mat('#263131', .04, .72);
    const leatherEdge = mat('#111819', .1, .61);
    const dial = mat('#132829', .52, .38);
    const dialDetail = mat('#42605d', .73, .34);
    const enamel = mat(p.fg, .34, .28);
    const dark = mat('#141c1d', .4, .47);
    const stitches = [];
    const lugPoses = [];
    for (const side of [-1, 1]) {
      box(watch, .87, 1.31, .205, leatherEdge, 0, side * 1.71, -.169, .083);
      box(watch, .78, 1.29, .085, leather, 0, side * 1.71, -.052, .039);
      for (const x of [-.317, .317]) {
        lugPoses.push([x * 1.62, side * 1.105, -.034, -side * x * .32]);
        for (let row = 0; row < 11; row++) {
          stitches.push([x, side * (1.204 + row * .098), -.007, side * .16]);
        }
      }
    }
    instances(ctx, watch, new T.BoxGeometry(.032, .055, .015), bronze, stitches);
    instances(ctx, watch, new T.BoxGeometry(.205, .471, .215), titanium, lugPoses);
    box(watch, .86, .129, .157, leatherEdge, 0, 1.78, .008, .024);
    box(watch, .85, .12, .152, leatherEdge, 0, 1.988, .008, .023);
    axial(ctx, watch, 1.208, 1.11, .125, polished, 0, 0, -.218);
    axial(ctx, watch, 1.247, 1.208, .293, titanium, 0, 0, -.03);
    instances(ctx, watch, new T.BoxGeometry(.033, .065, .112), leatherEdge, radialPoses(72, 1.23, -.038));
    collar(ctx, watch, 1.265, 1.075, .136, polished, .146);
    collar(ctx, watch, 1.217, 1.163, .026, bronze, .216);
    axial(ctx, watch, 1.166, 1.166, .031, dial, 0, 0, .193);
    ring(watch, .957, .006, dialDetail, 0, 0, .213);
    ring(watch, .935, .004, dialDetail, 0, 0, .213);
    const minuteTicks = radialPoses(60, 1.083, .223).filter((_, i) => i % 5 !== 0);
    instances(ctx, watch, new T.BoxGeometry(.011, .042, .012), enamel, minuteTicks);
    instances(ctx, watch, new T.BoxGeometry(.045, .137, .03), bronze, radialPoses(12, .97, .23));
    box(watch, .116, .141, .036, polished, 0, .976, .227, .009);
    box(watch, .024, .114, .041, dark, 0, .976, .245, .006);

    for (const x of [-.485, .485]) {
      axial(ctx, watch, .257, .257, .026, dark, x, .082, .216, 34);
      ring(watch, .247, .01, bronze, x, .082, .235);
      const marks = radialPoses(12, .197, .231).map(([mx, my, mz, turn]) => [mx + x, my + .082, mz, turn]);
      instances(ctx, watch, new T.BoxGeometry(.012, .033, .012), enamel, marks);
      const miniHand = group(watch, x, .082, .25);
      miniHand.rotation.z = x * -2.72;
      box(miniHand, .028, .202, .017, bronze, 0, .053, 0, .008);
      axial(ctx, miniHand, .038, .038, .021, polished, 0, 0, .011, 20);
    }

    const openHeart = group(watch, 0, -.514, .221);
    axial(ctx, openHeart, .255, .255, .024, dark, 0, 0, 0, 36);
    ring(openHeart, .243, .015, bronze, 0, 0, .017);
    const balance = group(openHeart, 0, 0, .024);
    ring(balance, .179, .019, polished);
    instances(ctx, balance, new T.BoxGeometry(.064, .165, .022), bronze, radialPoses(4, .102, 0));
    axial(ctx, balance, .065, .065, .03, bronze, 0, 0, .01, 24);
    axial(ctx, balance, .023, .023, .019, mat('#e66c75', .5, .23), 0, 0, .034, 20);

    const hour = group(watch, 0, 0, .29);
    hour.rotation.z = -1.016;
    box(hour, .076, .57, .031, polished, 0, .218, 0, .023);
    box(hour, .042, .316, .019, enamel, 0, .303, .019, .013);
    const minute = group(watch, 0, 0, .317);
    minute.rotation.z = .97;
    box(minute, .056, .742, .025, polished, 0, .295, 0, .018);
    box(minute, .025, .452, .014, enamel, 0, .407, .017, .01);
    const second = group(watch, 0, 0, .342);
    box(second, .019, .965, .017, bronze, 0, .327, 0, .005);
    ring(second, .056, .012, bronze, 0, -.164, 0);
    axial(ctx, watch, .077, .077, .04, bronze, 0, 0, .355, 24);

    const crown = group(watch, 1.311, 0, -.03);
    crown.rotation.y = Math.PI / 2;
    axial(ctx, crown, .119, .125, .147, titanium, 0, 0, .005, 24);
    axial(ctx, crown, .135, .135, .1, bronze, 0, 0, .102, 28);
    instances(ctx, crown, new T.BoxGeometry(.019, .027, .095), dark, radialPoses(24, .132, .102));
    axial(ctx, crown, .091, .106, .042, polished, 0, 0, .168, 28);

    return (t, u) => {
      watch.rotation.set(.16 + .33 * (1 - u) + .07 * Math.sin(t * .38), -.31 - .7 * (1 - u) + .1 * Math.sin(t * .52), -.28 + .22 * (1 - u));
      watch.position.y = -.21 * (1 - u) + .045 * Math.sin(t * .71);
      second.rotation.z = -.38 - t * .105;
      balance.rotation.z = .49 * Math.sin(t * 13.3);
    };
  };

  SCENES['exploded-lens'] = function (ctx) {
    const { T, root, p, group, mesh, mat, ring, rod } = ctx;
    const optics = group(root);
    const anodized = mat('#303a48', .78, .37);
    const dark = mat('#151c25', .43, .45);
    const alloy = mat(p.metal, .85, .28);
    const brass = mat(p.accent, .77, .3);
    const glass = mat('#327c88', .61, .17);
    const brightGlass = mat('#68adac', .73, .19);
    const highlight = mat(p.soft, .79, .31);
    const guides = mat(p.soft, .2, .52, { transparent: true, opacity: .39, depthWrite: false });
    const rear = group(optics);
    collar(ctx, rear, .71, .505, .24, alloy);
    collar(ctx, rear, .654, .47, .16, dark, .169);
    ring(rear, .598, .021, brass, 0, 0, -.146);
    instances(ctx, rear, new T.BoxGeometry(.089, .082, .106), alloy, radialPoses(6, .647, -.181));
    instances(ctx, rear, new T.BoxGeometry(.045, .07, .036), brass, radialPoses(12, .563, .279, .2));

    const focus = group(optics);
    collar(ctx, focus, .853, .545, .57, anodized);
    collar(ctx, focus, .72, .488, .08, alloy, .302);
    ring(focus, .772, .022, brass, 0, 0, -.294);
    ring(focus, .77, .023, highlight, 0, 0, .297);
    instances(ctx, focus, new T.BoxGeometry(.062, .062, .344), dark, radialPoses(46, .849, -.012));
    axial(ctx, focus, .521, .521, .087, glass, 0, 0, .154);
    ring(focus, .489, .013, brightGlass, 0, 0, .217);

    const aperture = group(optics);
    collar(ctx, aperture, .759, .621, .163, brass);
    collar(ctx, aperture, .674, .596, .09, dark, .052);
    instances(ctx, aperture, new T.BoxGeometry(.038, .054, .029), alloy, radialPoses(12, .712, .09, .19));
    const bladeShape = new T.Shape();
    bladeShape.moveTo(-.09, .604);
    bladeShape.lineTo(.257, .574);
    bladeShape.quadraticCurveTo(.356, .44, .483, .299);
    bladeShape.quadraticCurveTo(.374, .163, .238, .13);
    bladeShape.quadraticCurveTo(.07, .153, -.036, .262);
    bladeShape.quadraticCurveTo(.119, .348, -.09, .604);
    const bladeGeometry = new T.ExtrudeGeometry(bladeShape, { depth: .012, bevelEnabled: false, curveSegments: 6 });
    const blades = Array.from({ length: 7 }, (_, i) => {
      const mount = group(aperture, 0, 0, -.028 + i * .009);
      mount.rotation.z = i * Math.PI * 2 / 7;
      const pivot = group(mount, 0, .562, 0);
      mesh(pivot, bladeGeometry, i % 2 ? alloy : anodized, 0, -.562, 0);
      return pivot;
    });

    const elements = group(optics);
    collar(ctx, elements, .698, .617, .143, highlight);
    collar(ctx, elements, .646, .566, .108, brass, -.121);
    const lensGeometry = new T.SphereGeometry(1, 32, 16);
    const secondary = mesh(elements, lensGeometry, glass);
    secondary.scale.set(.621, .621, .169);
    ring(elements, .582, .009, brightGlass, 0, 0, .08);

    const objective = group(optics);
    collar(ctx, objective, .913, .74, .301, anodized);
    collar(ctx, objective, .873, .744, .093, alloy, .164);
    ring(objective, .868, .044, brass, 0, 0, -.13);
    instances(ctx, objective, new T.BoxGeometry(.063, .041, .125), dark, radialPoses(44, .907, .029));
    const front = mesh(objective, lensGeometry, glass, 0, 0, .031);
    front.scale.set(.762, .762, .218);
    ring(objective, .729, .012, brightGlass, 0, 0, .132);
    ring(objective, .759, .012, highlight, 0, 0, .207);

    const travel = [rear, focus, aperture, elements, objective];
    const assembled = [-.83, -.409, .001, .212, .546];
    const exploded = [-2.113, -1.142, -.137, .789, 1.81];
    const guideFrame = group(optics);
    const cornerRadians = [Math.PI * .19, Math.PI * .86, Math.PI * 1.53];
    for (const angle of cornerRadians) {
      const x = Math.cos(angle) * .609;
      const y = Math.sin(angle) * .609;
      rod(guideFrame, [x, y, -2.13], [x, y, 1.98], .009, guides);
    }

    return (t, u) => {
      const separation = .88 * u + .12 * u * Math.cos(t * .8);
      optics.rotation.set(-.17 + .09 * Math.sin(t * .45), .91 + .22 * u + .09 * Math.sin(t * .37), .35 - .12 * u);
      for (let i = 0; i < travel.length; i++) {
        travel[i].position.z = assembled[i] + (exploded[i] - assembled[i]) * separation;
      }
      guideFrame.scale.z = .41 + .59 * separation;
      const apertureTravel = .182 * Math.sin(t * 1.24 + u) * u;
      for (const blade of blades) blade.rotation.z = apertureTravel;
      focus.rotation.z = .14 * Math.sin(t * .72) * u;
      objective.rotation.z = -.18 * Math.sin(t * .72) * u;
    };
  };

  SCENES['device-demo'] = function (ctx) {
    const { T, root, p, group, box, mat, ink, rod } = ctx;
    const laptop = group(root, 0, -.89, .03);
    const aluminum = mat(p.metal, .83, .3);
    const edge = mat('#d3cec5', .9, .23);
    const shadow = mat('#323746', .57, .35);
    const glass = mat('#171d2d', .43, .24);
    const screen = ink('#151f33');
    const panel = ink('#263655');
    const lines = ink('#557192');
    const white = ink(p.fg);
    const lilac = ink(p.accent);
    const teal = ink(p.soft);

    box(laptop, 3.815, .15, 1.96, shadow, 0, -.078, .106, .064);
    box(laptop, 3.802, .102, 1.944, aluminum, 0, -.014, .097, .039);
    box(laptop, 3.72, .022, 1.859, edge, 0, .039, .089, .009);
    box(laptop, 3.268, .016, .867, shadow, 0, .052, -.269, .008);
    box(laptop, 1.22, .019, .533, aluminum, 0, .053, .612, .009);
    box(laptop, .458, .026, .018, shadow, 0, -.019, 1.073, .007);

    const keyCaps = [];
    const keyMarks = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 14; col++) {
        const x = (col - 6.5) * .221;
        const z = -.575 + row * .166;
        keyCaps.push([x, .067, z]);
        keyMarks.push([x - .042, .081, z - .026]);
      }
    }
    for (const x of [-1.44, -1.22, -.998, -.776, .776, .998, 1.22, 1.44]) {
      keyCaps.push([x, .067, .094]);
      keyMarks.push([x - .042, .081, .069]);
    }
    instances(ctx, laptop, new T.BoxGeometry(.183, .025, .132), glass, keyCaps);
    instances(ctx, laptop, new T.BoxGeometry(.04, .003, .013), edge, keyMarks);
    box(laptop, 1.32, .025, .132, glass, 0, .068, .094, .01);
    const vents = [];
    for (let i = 0; i < 6; i++) {
      vents.push([-1.696, .06, -.59 + .103 * i], [1.696, .06, -.59 + .103 * i]);
    }
    instances(ctx, laptop, new T.BoxGeometry(.063, .004, .021), shadow, vents);
    for (const z of [-.418, -.096, .184]) {
      box(laptop, .02, .032, .13, glass, 1.893, -.029, z, .009);
    }
    rod(laptop, [-1.63, .011, -.75], [-1.19, .011, -.75], .07, shadow);
    rod(laptop, [1.19, .011, -.75], [1.63, .011, -.75], .07, shadow);

    const lid = group(laptop, 0, .025, -.753);
    box(lid, 3.812, 2.385, .098, aluminum, 0, 1.195, -.028, .048);
    box(lid, 3.757, 2.323, .044, glass, 0, 1.194, .029, .019);
    box(lid, 3.545, 2.067, .019, screen, 0, 1.185, .055, .008);
    box(lid, .179, .052, .011, glass, 0, 2.216, .064, .005);
    axial(ctx, lid, .014, .014, .013, lilac, 0, 2.218, .069, 14);

    const app = group(lid, 0, 1.187, .073);
    box(app, 3.29, 1.793, .011, panel, 0, 0, 0, .005);
    box(app, 3.28, .214, .014, ink('#344766'), 0, .779, .013);
    instances(ctx, app, new T.BoxGeometry(.053, .035, .009), lilac, [[-1.495, .778, .025], [-1.407, .778, .025], [-1.319, .778, .025]]);
    box(app, .548, 1.548, .012, screen, -1.345, -.104, .013);
    instances(ctx, app, new T.BoxGeometry(.305, .032, .009), lines, [[-1.347, .455, .028], [-1.347, .142, .028], [-1.347, -.013, .028], [-1.347, -.168, .028], [-1.347, -.322, .028]]);
    box(app, .337, .076, .008, lilac, -1.337, .295, .025);
    box(app, 1.402, .928, .012, screen, -.314, .095, .013);
    box(app, 1.011, .928, .012, screen, .954, .095, .013);
    box(app, 2.532, .378, .012, screen, .249, -.631, .013);
    instances(ctx, app, new T.BoxGeometry(.92, .007, .008), lines, [[-.299, .264, .024], [-.299, .1, .024], [-.299, -.059, .024], [-.299, -.216, .024]]);
    const plot = [[-.833, -.132], [-.632, -.091], [-.462, -.126], [-.3, .063], [-.084, .047], [.076, .193], [.191, .234]];
    for (let i = 1; i < plot.length; i++) {
      rod(app, [...plot[i - 1], .039], [...plot[i], .039], .014, lilac);
    }
    box(app, .434, .049, .01, white, -.683, .428, .03);
    box(app, .336, .046, .01, white, .759, .428, .03);
    const columns = [[.577, .366], [.731, .465], [.885, .309], [1.039, .493], [1.193, .586], [1.347, .389]];
    for (let i = 0; i < columns.length; i++) {
      const [x, h] = columns[i];
      box(app, .085, h, .011, i === 4 ? lilac : teal, x, -.22 + h / 2, .032);
    }
    instances(ctx, app, new T.BoxGeometry(.651, .031, .009), lines, [[-.576, -.534, .026], [-.576, -.64, .026], [-.576, -.744, .026]]);
    instances(ctx, app, new T.BoxGeometry(.265, .031, .009), teal, [[1.148, -.534, .026], [1.148, -.64, .026], [1.148, -.744, .026]]);
    const pointer = group(app, .191, .234, .057);
    axial(ctx, pointer, .048, .048, .015, white, 0, 0, 0, 22);
    axial(ctx, pointer, .027, .027, .018, lilac, 0, 0, .009, 22);

    return (t, u) => {
      laptop.rotation.set(.295 + .053 * Math.sin(t * .43), -.42 + .24 * u + .073 * Math.sin(t * .51), -.055);
      laptop.position.y = -.93 + .075 * u + .024 * Math.sin(t * .8);
      lid.rotation.x = .99 * (1 - u) - .26 + .035 * Math.sin(t * .52) * u;
      const pulse = .92 + .21 * Math.sin(t * 2.2);
      pointer.scale.set(pulse, pulse, 1);
    };
  };

  SCENES['material-study'] = function (ctx) {
    const { T, root, p, group, mesh, mat, cyl, sphere, ring } = ctx;
    const luminaire = group(root);
    const brass = mat(p.accent, .84, .31);
    const brushed = mat(p.metal, .77, .43);
    const stone = mat('#605548', .09, .81);
    const baseShadow = mat('#302e2c', .42, .57);
    const glass = mat('#f3d6a2', .28, .39, { emissive: '#a96024', emissiveIntensity: .32 });
    const lining = mat('#ffe8b5', .16, .37, { emissive: '#ffac64', emissiveIntensity: .58 });
    const dark = mat('#524438', .65, .42);

    const foot = group(luminaire, -.631, -1.859, -.12);
    turned(ctx, foot, [[0, -.139], [.671, -.139], [.746, -.114], [.765, -.079], [.765, -.034], [0, -.034]], baseShadow);
    turned(ctx, foot, [[0, -.037], [.781, -.037], [.824, -.012], [.828, .096], [.799, .13], [.735, .145], [0, .145]], stone);
    turned(ctx, foot, [[0, .144], [.716, .144], [.741, .159], [.738, .185], [.702, .197], [0, .197]], brass);
    cyl(foot, .149, .193, .135, brushed, -.126, .232, .012);
    cyl(foot, .093, .146, .078, dark, -.126, .335, .012);

    const arm = [[-.756, -1.53, -.108], [-.973, -.62, -.17], [-.959, .336, -.182], [-.553, 1.3, -.104], [.125, 1.898, -.055], [.747, 1.785, -.011], [1.038, 1.237, .024]];
    tube(ctx, luminaire, arm, .065, brass, 58);
    tube(ctx, luminaire, arm.map(([x, y, z]) => [x + .091, y - .013, z - .042]), .033, brushed, 54);
    const pivot = group(luminaire, 1.043, 1.264, .034);
    sphere(pivot, .119, dark);
    const head = group(pivot, 0, -.118, .018);
    head.rotation.z = -.15;
    cyl(head, .162, .202, .125, brass, 0, -.053, 0);
    cyl(head, .201, .195, .058, brushed, 0, -.109, 0);

    const shadeProfile = [[.198, -.112], [.298, -.148], [.414, -.221], [.539, -.328], [.652, -.463], [.727, -.585], [.757, -.654]];
    const points = [];
    const faces = [];
    const radialCount = 112;
    for (let row = 0; row < shadeProfile.length; row++) {
      const [radius, y] = shadeProfile[row];
      for (let j = 0; j <= radialCount; j++) {
        const angle = 2 * Math.PI * j / radialCount;
        const flute = .016 * (1 + Math.cos(angle * 28));
        points.push((radius + flute) * Math.cos(angle), y, (radius + flute) * Math.sin(angle));
        if (row === 0 || j === 0) continue;
        const next = row * (radialCount + 1) + j;
        const previous = next - radialCount - 1;
        faces.push(next - 1, previous - 1, previous, next - 1, previous, next);
      }
    }
    const shade = new T.BufferGeometry();
    shade.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    shade.setIndex(faces);
    shade.computeVertexNormals();
    const shadeMaterial = mat('#b88246', .76, .31, { side: T.DoubleSide });
    mesh(head, shade, shadeMaterial);
    const lip = ring(head, .761, .022, brass, 0, -.657, 0);
    lip.rotation.x = Math.PI / 2;
    const diffuser = sphere(head, .746, glass, 0, -.626, 0);
    diffuser.scale.y = .176;
    const glow = sphere(head, .306, lining, 0, -.688, 0);
    glow.scale.y = .38;
    const inset = ring(head, .666, .012, brushed, 0, -.681, 0);
    inset.rotation.x = Math.PI / 2;
    const switchCap = cyl(foot, .081, .082, .037, brushed, .375, .205, .217, 24);
    switchCap.rotation.z = .07;

    return (t, u) => {
      luminaire.rotation.set(.091 + .079 * Math.sin(t * .44), -.52 + .23 * u + .13 * Math.sin(t * .44), -.04);
      luminaire.position.y = -.13 * (1 - u);
      head.rotation.z = -.16 + .23 * (1 - u) + .05 * Math.sin(t * .8);
      glass.emissiveIntensity = .23 + .35 * u * (.88 + .12 * Math.sin(t * 1.6));
      lining.emissiveIntensity = .29 + .54 * u * (.91 + .09 * Math.sin(t * 1.6));
    };
  };

  SCENES['retail-counter'] = function (ctx) {
    const { T, root, p, group, mat, ink, box, cyl } = ctx;
    const counter = group(root);
    const walnut = mat('#79503b', .12, .63);
    const oak = mat('#ae7854', .12, .57);
    const ends = mat('#4e3834', .14, .61);
    const stone = mat('#e0cdaf', .13, .52);
    const dark = mat('#292c37', .38, .38);
    const screen = ink('#202d35');
    const text = ink(p.fg);
    const mint = ink(p.accent);
    const salmon = mat(p.soft, .16, .61);
    const brass = mat(p.metal, .73, .35);
    const sage = mat('#577668', .15, .58);
    const paper = mat('#f5dfbb', .07, .68);

    box(counter, 3.84, .133, 1.67, ends, 0, -1.812, .011, .056);
    box(counter, 3.69, 1.49, 1.53, walnut, 0, -1.032, .014, .065);
    box(counter, 3.815, .158, 1.713, stone, 0, -.266, .025, .065);
    box(counter, 3.72, .055, 1.614, brass, 0, -.352, .017, .021);
    box(counter, 3.55, 1.269, .037, ends, 0, -1.029, .792, .018);
    const slats = [];
    for (let i = 0; i < 30; i++) slats.push([(i - 14.5) * .116, -1.028, .818]);
    instances(ctx, counter, new T.BoxGeometry(.089, 1.209, .047), oak, slats);
    box(counter, 3.666, .082, .072, brass, 0, -1.706, .804, .019);
    box(counter, .078, 1.32, .049, walnut, -1.794, -1.042, .819, .018);
    box(counter, .078, 1.32, .049, walnut, 1.794, -1.042, .819, .018);

    box(counter, 1.646, .14, .956, oak, -.904, -.109, -.159, .034);
    box(counter, 1.548, .14, .469, walnut, -.911, .014, -.397, .022);
    const cartonPositions = [[-1.481, -.423], [-1.043, -.402]];
    for (let i = 0; i < cartonPositions.length; i++) {
      const [x, z] = cartonPositions[i];
      const pack = group(counter, x, .091, z);
      const height = .706 + i * .141;
      box(pack, .349, height, .328, i ? salmon : sage, 0, height / 2, 0, .014);
      box(pack, .35, .046, .329, paper, 0, height * .74, 0, .011);
      box(pack, .351, .021, .331, i ? walnut : brass, 0, height * .82, 0, .01);
      box(pack, .091, .117, .01, paper, -.022, height * .51, .163, .006);
      pack.rotation.y = i ? -.123 : .085;
    }
    for (const [x, z, height, finish] of [[-.61, -.383, .65, sage], [-1.347, .132, .293, salmon], [-.973, .105, .373, sage], [-.579, .126, .274, salmon]]) {
      const radius = height > .5 ? .132 : .148;
      cyl(counter, radius, radius, height * .65, finish, x, -.036 + height * .325 + (height > .5 ? .123 : 0), z, 30);
      cyl(counter, radius * .83, radius * .99, height * .2, finish, x, -.036 + height * .75 + (height > .5 ? .123 : 0), z, 30);
      cyl(counter, radius * .77, radius * .77, height * .16, brass, x, -.036 + height * .931 + (height > .5 ? .123 : 0), z, 26);
    }

    const kiosk = group(counter, .819, -.188, -.235);
    box(kiosk, .814, .068, .533, dark, 0, .035, 0, .033);
    box(kiosk, .337, .632, .214, brass, 0, .33, -.083, .049);
    const panel = group(kiosk, 0, .85, -.023);
    panel.rotation.x = -.205;
    box(panel, 1.38, .889, .095, dark, 0, 0, 0, .044);
    box(panel, 1.226, .735, .027, screen, 0, .012, .048, .012);
    box(panel, .418, .063, .013, text, -.348, .276, .068, .006);
    const tiles = [[-.39, .078, .069], [-.131, .078, .069], [-.39, -.158, .069], [-.131, -.158, .069]];
    instances(ctx, panel, new T.BoxGeometry(.22, .181, .012), ink('#45616a'), tiles);
    instances(ctx, panel, new T.BoxGeometry(.082, .029, .009), text, tiles.map(([x, y, z]) => [x, y, z + .012]));
    instances(ctx, panel, new T.BoxGeometry(.368, .025, .011), text, [[.338, .167, .069], [.338, .081, .069], [.338, -.006, .069]]);
    box(panel, .384, .134, .013, mint, .344, -.198, .068, .009);
    box(panel, .153, .02, .009, screen, .344, -.197, .077);

    const printer = group(counter, 1.323, -.187, .416);
    box(printer, .638, .21, .412, dark, 0, .105, 0, .044);
    box(printer, .557, .04, .355, brass, 0, .211, 0, .017);
    box(printer, .431, .018, .054, dark, 0, .236, -.039, .006);
    const receipt = group(printer, 0, .229, -.039);
    receipt.rotation.x = -.164;
    box(receipt, .386, .421, .015, paper, 0, .209, 0, .005);
    instances(ctx, receipt, new T.BoxGeometry(.229, .012, .007), dark, [[0, .334, .012], [0, .276, .012], [0, .219, .012], [0, .151, .012]]);
    const terminal = group(counter, .241, -.166, .495);
    terminal.rotation.x = -.757;
    box(terminal, .387, .415, .098, dark, 0, .143, 0, .039);
    box(terminal, .306, .123, .015, mint, 0, .237, .056, .008);
    const keypad = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) keypad.push([-.081 + .081 * col, .054 + .05 * row, .056]);
    }
    instances(ctx, terminal, new T.BoxGeometry(.041, .027, .021), brass, keypad);

    return (t, u) => {
      counter.rotation.set(.245 + .06 * Math.sin(t * .35), -.461 + .157 * u + .08 * Math.sin(t * .49), -.033);
      counter.position.y = -.17 * (1 - u) + .028 * Math.sin(t * .58);
      receipt.scale.y = .11 + .89 * u * (.91 + .09 * Math.sin(t * 1.21));
      receipt.rotation.x = -.2 + .08 * Math.sin(t * 1.24);
    };
  };

  SCENES['cloud-rack'] = function (ctx) {
    const { T, root, p, group, box, mat, ink, rod } = ctx;
    const cabinet = group(root);
    const casing = mat('#263043', .71, .46);
    const face = mat('#394760', .65, .39);
    const rail = mat(p.metal, .85, .31);
    const dark = mat('#111922', .46, .53);
    const paint = mat('#4f7082', .56, .43);
    const aqua = mat(p.accent, .28, .37);
    const amber = mat('#e7ac62', .3, .46);
    const live = mat(p.accent, .24, .33, { emissive: p.accent, emissiveIntensity: .55 });
    const idle = ink(p.soft);

    box(cabinet, 1.812, .168, 1.432, casing, 0, 1.821, 0, .054);
    box(cabinet, 1.819, .181, 1.443, casing, 0, -1.821, 0, .055);
    box(cabinet, 1.564, .092, 1.274, dark, 0, -1.95, .016, .039);
    box(cabinet, 1.662, 3.54, .131, casing, 0, 0, -.638, .027);
    box(cabinet, .134, 3.572, 1.288, casing, -.842, 0, -.008, .02);
    box(cabinet, .099, 3.397, .995, face, .87, .011, -.088, .019);
    box(cabinet, .095, 2.942, .704, dark, .92, .046, -.101, .018);

    const sideVents = [];
    for (let row = 0; row < 28; row++) {
      for (let col = 0; col < 3; col++) sideVents.push([.969, -1.3 + row * .1, -.336 + col * .236]);
    }
    instances(ctx, cabinet, new T.BoxGeometry(.013, .043, .171), paint, sideVents);
    const frontPosts = [[-.832, .006, .641], [.832, .006, .641]];
    instances(ctx, cabinet, new T.BoxGeometry(.144, 3.473, .148), rail, frontPosts);
    const fasteners = [];
    for (const x of [-.828, .828]) {
      for (let i = 0; i < 16; i++) fasteners.push([x, -1.611 + i * .214, .721]);
    }
    instances(ctx, cabinet, new T.BoxGeometry(.043, .055, .012), dark, fasteners);

    const serverPoses = [];
    const vents = [];
    const driveTrays = [];
    const grips = [];
    const lamps = [];
    const backupLamps = [];
    for (let row = 0; row < 7; row++) {
      if (row === 3) continue;
      const y = -1.443 + row * .409;
      serverPoses.push([0, y, .115]);
      grips.push([-.652, y, .694], [.652, y, .694]);
      for (let col = 0; col < 3; col++) {
        driveTrays.push([-.386 + col * .23, y - .008, .674]);
        (col === 2 ? lamps : backupLamps).push([-.437 + col * .23, y - .074, .706]);
      }
      for (let col = 0; col < 5; col++) vents.push([.31 + col * .059, y + .02, .686]);
    }
    instances(ctx, cabinet, new T.BoxGeometry(1.488, .356, 1.096), face, serverPoses);
    instances(ctx, cabinet, new T.BoxGeometry(.075, .199, .092), rail, grips);
    instances(ctx, cabinet, new T.BoxGeometry(.201, .183, .048), dark, driveTrays);
    instances(ctx, cabinet, new T.BoxGeometry(.025, .136, .019), dark, vents);
    instances(ctx, cabinet, new T.BoxGeometry(.036, .024, .018), live, lamps);
    instances(ctx, cabinet, new T.BoxGeometry(.036, .023, .017), idle, backupLamps);

    const tray = group(cabinet, 0, -.216, .59);
    box(tray, 1.442, .348, .074, rail, 0, 0, .078, .027);
    box(tray, 1.436, .051, 1.008, casing, 0, -.139, -.402, .014);
    box(tray, 1.266, .039, .667, mat('#4b6b6b', .51, .47), 0, -.087, -.371, .018);
    box(tray, .327, .058, .28, rail, -.285, -.036, -.337, .011);
    box(tray, .35, .049, .27, dark, .298, -.036, -.362, .012);
    const fins = Array.from({ length: 8 }, (_, i) => [-.417 + i * .038, .006, -.334]);
    instances(ctx, tray, new T.BoxGeometry(.017, .06, .271), face, fins);
    box(tray, .947, .181, .031, dark, -.11, .016, .118, .01);
    const trayVents = Array.from({ length: 13 }, (_, i) => [-.536 + i * .068, .016, .139]);
    instances(ctx, tray, new T.BoxGeometry(.037, .111, .014), face, trayVents);
    box(tray, .104, .048, .026, live, .494, .034, .134, .008);

    box(cabinet, 1.494, .439, .45, face, 0, 1.304, .465, .027);
    box(cabinet, .351, .162, .031, dark, -.481, 1.303, .702, .012);
    box(cabinet, .206, .048, .016, live, -.492, 1.3, .725, .006);
    const sockets = Array.from({ length: 6 }, (_, i) => [-.185 + i * .149, 1.315, .713]);
    instances(ctx, cabinet, new T.BoxGeometry(.108, .1, .023), dark, sockets);
    box(cabinet, .113, 3.177, .159, rail, 1.074, .005, -.045, .016);
    rod(cabinet, [.955, 1.546, .029], [1.107, 1.546, .029], .044, casing);
    rod(cabinet, [.955, -1.537, .029], [1.107, -1.537, .029], .044, casing);
    for (let i = 0; i < 4; i++) {
      const x = .11 + i * .149;
      const y = .125 * i;
      tube(ctx, cabinet, [[x, 1.314, .744], [x + .008, 1.316, .909], [.665 + i * .077, 1.147 + y, .926], [1.04 + .03 * i, .914 + y, .632], [1.088 + .032 * i, .444 + y, .28], [1.079 + .03 * i, -.997 + .112 * i, .082]], .018, i === 2 ? amber : aqua, 32);
    }

    return (t, u) => {
      cabinet.rotation.set(.102 + .05 * Math.sin(t * .41), -.62 + .18 * u + .09 * Math.sin(t * .48), -.037);
      cabinet.position.y = .08 * Math.sin(t * .65) - .115 * (1 - u);
      tray.position.z = .59 + (.68 + .11 * Math.sin(t * 1.02)) * u;
      live.emissiveIntensity = .48 + .57 * (.5 + .5 * Math.sin(t * 4.2));
    };
  };

  SCENES['orbital-lab'] = function (ctx) {
    const { T, root, p, group, mesh, box, cyl, ring, mat, ink, rod } = ctx;
    const orbit = group(root, -.09, 0, -.11);
    orbit.scale.setScalar(.88);
    const planetFrame = group(orbit, -.643, -.601, -.24);
    const earthGeometry = new T.SphereGeometry(1.289, 64, 38);
    const position = earthGeometry.getAttribute('position');
    const colors = [];
    const deep = new T.Color('#153d5c');
    const shoal = new T.Color('#338099');
    const forest = new T.Color('#427c66');
    const desert = new T.Color('#9ba76c');
    const ice = new T.Color('#c7dce4');
    const shade = new T.Color();
    const pattern = [
      [-.53, .273, .47, .318],
      [-.194, -.196, .385, .355],
      [-.031, -.441, .251, .454],
      [.684, .261, .337, .257],
      [.761, -.062, .197, .432],
      [1.193, .546, .611, .168],
      [1.94, -.429, .455, .281],
      [-2.41, .041, .614, .705]
    ];
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) / 1.289;
      const y = position.getY(i) / 1.289;
      const z = position.getZ(i) / 1.289;
      const lat = Math.asin(Math.max(-1, Math.min(1, y)));
      const lon = Math.atan2(x, z);
      const contour = Math.sin(21 * x + 8 * z) * .11 + Math.sin(32 * y - 16 * z) * .05 + Math.sin(53 * x + 27 * y) * .035;
      let elevation = -1;
      for (const [cx, cy, rx, ry] of pattern) {
        const distance = ((lon - cx) / rx) ** 2 + ((lat - cy) / ry) ** 2;
        elevation = Math.max(elevation, 1 - distance + contour);
      }
      if (elevation > 0) {
        shade.copy(forest).lerp(desert, Math.min(.94, Math.max(.12, .46 + .46 * Math.sin(9 * x - 5 * z + 8 * y))));
      } else {
        shade.copy(deep).lerp(shoal, Math.max(.03, .6 + elevation * .63 + .19 * Math.sin(23 * x + 13 * y - 12 * z)));
      }
      const trace = .38 * Math.sin(19 * x + 28 * y + 10 * z) + .26 * Math.sin(36 * x - 24 * y + 10 * z) + .27 * Math.sin(9 * x - 20 * y + 8 * z);
      const clouds = Math.max(0, (trace - .38) * .59);
      const caps = Math.min(.89, Math.max(0, (Math.abs(lat) - 1.135 + contour * .44) * 3.4));
      shade.lerp(ice, Math.max(clouds, caps));
      colors.push(shade.r, shade.g, shade.b);
    }
    earthGeometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const world = mesh(planetFrame, earthGeometry, mat('#ffffff', .17, .78, { vertexColors: true }));
    world.rotation.z = -.17;

    const pathway = group(planetFrame);
    pathway.rotation.set(1.091, -.072, -.59);
    ring(pathway, 1.631, .013, mat(p.accent, .35, .52, { transparent: true, opacity: .75, depthWrite: false }));
    const dots = radialPoses(18, 1.631, 0, .08);
    instances(ctx, pathway, new T.BoxGeometry(.03, .046, .03), ink(p.soft), dots);

    const satellite = group(orbit, .654, .701, .842);
    const foil = mat('#cc9f53', .76, .38);
    const shadows = mat('#4a3f35', .73, .42);
    const alloy = mat(p.metal, .88, .31);
    const carbon = mat('#202f42', .57, .41);
    const solarGlass = mat('#284986', .52, .23);
    const solarAlternate = mat('#345892', .53, .22);
    const solarTrace = mat('#83a4bc', .65, .36);
    const pointsMaterial = ink(p.accent);

    box(satellite, .692, .783, .554, foil, 0, 0, 0, .045);
    box(satellite, .709, .084, .59, alloy, 0, .377, 0, .032);
    box(satellite, .709, .082, .588, alloy, 0, -.372, 0, .03);
    box(satellite, .555, .606, .035, shadows, 0, -.005, .288, .015);
    const packaging = [];
    for (let row = 0; row < 8; row++) packaging.push([0, -.249 + row * .069, .307, row % 2 ? .027 : -.033]);
    instances(ctx, satellite, new T.BoxGeometry(.522, .03, .02), foil, packaging);
    box(satellite, .194, .145, .056, carbon, .146, -.202, .334, .012);
    box(satellite, .079, .034, .012, pointsMaterial, .146, -.202, .368, .005);

    const wings = [];
    for (const sign of [-1, 1]) {
      const wing = group(satellite, sign * .363, -.097, 0);
      wings.push(wing);
      rod(wing, [0, 0, 0], [sign * 1.511, 0, 0], .033, alloy);
      const cells = [[], []];
      const traces = [];
      for (let panel = 0; panel < 3; panel++) {
        const center = sign * (.439 + panel * .421);
        box(wing, .388, .555, .054, carbon, center, 0, .01, .018);
        box(wing, .365, .525, .025, solarTrace, center, 0, .042, .008);
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 3; col++) cells[(row + col) % 2].push([center + (col - 1) * .117, (row - 1.5) * .128, .061]);
        }
        for (let line = 0; line < 6; line++) traces.push([center + (line - 2.5) * .057, 0, .071]);
      }
      instances(ctx, wing, new T.BoxGeometry(.109, .12, .013), solarGlass, cells[0]);
      instances(ctx, wing, new T.BoxGeometry(.109, .12, .013), solarAlternate, cells[1]);
      instances(ctx, wing, new T.BoxGeometry(.003, .497, .004), solarTrace, traces);
    }

    const dish = group(satellite, -.061, .398, .081);
    dish.rotation.set(1.15, 0, .23);
    cyl(dish, .067, .08, .223, alloy, 0, .05, 0, 24);
    turned(ctx, dish, [[0, .101], [.168, .121], [.269, .167], [.389, .269], [.396, .29], [.383, .3], [.278, .211], [.168, .163], [0, .139]], alloy, 0, 0, 0, 42);
    cyl(dish, .04, .025, .256, foil, 0, .29, 0, 20);
    for (let i = 0; i < 3; i++) {
      const angle = i * 2 * Math.PI / 3;
      rod(dish, [Math.cos(angle) * .344, .259, Math.sin(angle) * .344], [0, .406, 0], .011, alloy);
    }
    rod(satellite, [.224, -.323, .17], [.521, -.621, .184], .018, alloy);
    rod(satellite, [.521, -.621, .184], [.764, -.732, .189], .011, foil);

    return (t, u) => {
      orbit.rotation.set(.042 * Math.sin(t * .34), -.19 + .16 * Math.sin(t * .38), -.11 + .14 * (1 - u));
      world.rotation.y = t * .102 - .28 * (1 - u);
      satellite.position.x = .671 + .28 * (1 - u) + .082 * Math.sin(t * .76);
      satellite.position.y = .715 + .332 * (1 - u) + .083 * Math.sin(t * .62);
      satellite.rotation.set(.246 + .16 * Math.sin(t * .42), -.56 + .23 * Math.sin(t * .39), -.282 + .11 * Math.sin(t * .53));
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (.35 * (1 - u) + .052 * Math.sin(t * .93)); });
    };
  };

  SCENES['field-kit'] = function (ctx) {
    const { T, root, p, group, box, mat, ink, rod, cyl, ring } = ctx;
    const kit = group(root, 0, -.84, 0);
    const shell = mat('#485248', .22, .58);
    const armor = mat('#272f2b', .17, .64);
    const foam = mat('#303936', .04, .86);
    const inset = mat('#1b2522', .05, .77);
    const foamLight = mat('#3a4943', .05, .81);
    const metal = mat(p.metal, .8, .34);
    const yellow = mat(p.accent, .31, .52);
    const rubber = mat('#222925', .13, .74);
    const screen = ink(p.soft);
    const lettering = ink(p.bg);
    const steel = mat('#bac2bc', .82, .33);

    box(kit, 3.579, .543, 2.104, armor, 0, -.241, .09, .163);
    box(kit, 3.642, .114, 2.143, shell, 0, .005, .086, .052);
    box(kit, 3.391, .083, 1.903, yellow, 0, .052, .085, .039);
    box(kit, 3.298, .099, 1.813, foam, 0, .084, .085, .048);
    const outerRibs = [];
    for (const x of [-1.796, 1.796]) {
      for (let i = 0; i < 6; i++) outerRibs.push([x, -.208, -.669 + i * .283]);
    }
    instances(ctx, kit, new T.BoxGeometry(.115, .322, .116), shell, outerRibs);
    for (const x of [-1.274, 1.274]) {
      box(kit, .326, .335, .179, shell, x, -.19, 1.131, .074);
      box(kit, .212, .144, .063, yellow, x, -.167, 1.232, .021);
      rod(kit, [x - .162, -.302, 1.224], [x + .162, -.302, 1.224], .035, metal);
      rod(kit, [x - .153, .048, -.949], [x + .153, .048, -.949], .071, steel);
    }
    box(kit, .815, .18, .159, shell, 0, -.256, 1.139, .05);
    tube(ctx, kit, [[-.338, -.246, 1.209], [-.32, -.249, 1.332], [-.212, -.251, 1.407], [.212, -.251, 1.407], [.32, -.249, 1.332], [.338, -.246, 1.209]], .056, rubber, 27);

    const lid = group(kit, 0, .047, -.935);
    box(lid, 3.611, 2.03, .332, shell, 0, 1.011, -.092, .153);
    box(lid, 3.5, 1.925, .113, armor, 0, 1.012, .081, .055);
    box(lid, 3.299, 1.728, .081, foam, 0, 1.008, .145, .037);
    const lidPads = [];
    const lidValleys = [];
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 12; col++) {
        const tile = [-1.465 + .265 * col, .343 + .266 * row, .19, Math.PI / 4];
        ((row + col) % 2 ? lidPads : lidValleys).push(tile);
      }
    }
    const pad = new T.BoxGeometry(.157, .157, .062);
    instances(ctx, lid, pad, foamLight, lidPads);
    instances(ctx, lid, pad, inset, lidValleys);
    box(lid, 3.284, .043, .024, yellow, 0, 1.897, .151, .007);
    for (const x of [-1.744, 1.744]) {
      box(lid, .174, .31, .347, armor, x, 1.775, -.022, .041);
      box(lid, .174, .31, .347, armor, x, .294, -.022, .041);
    }

    box(kit, .77, .028, 1.367, inset, -1.131, .14, .129, .014);
    box(kit, .803, .027, 1.451, inset, -.133, .14, -.012, .013);
    box(kit, .789, .027, 1.452, inset, .956, .14, -.009, .013);
    const radio = group(kit, -1.108, .179, .153);
    box(radio, .59, .186, 1.023, rubber, 0, 0, .017, .068);
    box(radio, .545, .055, .948, yellow, 0, .101, .017, .023);
    box(radio, .417, .025, .379, armor, 0, .137, -.174, .011);
    box(radio, .349, .018, .244, screen, 0, .151, -.192, .008);
    box(radio, .19, .008, .028, lettering, -.034, .165, -.218);
    box(radio, .137, .008, .024, lettering, -.06, .165, -.153);
    const radioGrill = Array.from({ length: 6 }, (_, i) => [0, .137, .131 + i * .055]);
    instances(ctx, radio, new T.BoxGeometry(.355, .022, .024), rubber, radioGrill);
    rod(radio, [-.154, .019, -.519], [-.154, .019, -.74], .043, armor);
    rod(radio, [-.154, .019, -.74], [-.154, .013, -.793], .028, rubber);

    const torch = group(kit, -.135, .309, .011);
    axial(ctx, torch, .184, .167, .724, metal, 0, 0, .144);
    axial(ctx, torch, .193, .188, .422, rubber, 0, 0, .111);
    instances(ctx, torch, new T.BoxGeometry(.036, .04, .328), armor, radialPoses(21, .186, .111));
    axial(ctx, torch, .207, .183, .13, yellow, 0, 0, -.3);
    axial(ctx, torch, .283, .207, .265, shell, 0, 0, -.46);
    axial(ctx, torch, .291, .288, .064, yellow, 0, 0, -.605);
    axial(ctx, torch, .233, .233, .035, steel, 0, 0, -.644);
    ring(torch, .225, .019, yellow, 0, 0, -.665);
    axial(ctx, torch, .135, .135, .07, steel, 0, 0, .515);

    const pliers = group(kit, .972, .223, .033);
    cyl(pliers, .119, .119, .103, steel, 0, 0, -.064, 26);
    cyl(pliers, .054, .054, .115, armor, 0, .008, -.061, 18);
    for (const sign of [-1, 1]) {
      const jaw = box(pliers, .113, .084, .445, steel, sign * .071, -.016, -.308, .026);
      jaw.rotation.y = -sign * .225;
      const handle = box(pliers, .132, .106, .531, steel, sign * .1, -.023, .191, .035);
      handle.rotation.y = sign * .381;
      const grip = box(pliers, .158, .119, .4, yellow, sign * .164, -.022, .383, .049);
      grip.rotation.y = sign * .347;
    }

    return (t, u) => {
      kit.rotation.set(.526 + .069 * Math.sin(t * .51), -.475 + .18 * u + .127 * Math.sin(t * .41), -.118);
      kit.position.y = -.911 + .054 * u + .036 * Math.sin(t * .69);
      lid.rotation.x = 1.089 * (1 - u) - .315 + .049 * Math.sin(t * .59) * u;
      torch.position.y = .309 + .116 * (.5 + .5 * Math.sin(t * 1.02)) * u;
      torch.rotation.z = .115 * u * Math.sin(t * .98);
    };
  };
})();
