// version = "20261231-081148"
// FabRoute — GPS to map calibration.
//
// The site plan is schematic, so one scale and one rotation are not enough.
// Each control point links a real position to a position on the map. A smoothed
// thin-plate spline through all points converts every other GPS position.
//
// To improve an area: add a line with a measured position in that area.
// Format: [latitude, longitude, map x, map y, label]
//
// "plot ..." = measured by hand. "n..." = junction in NODES, position from
// OpenStreetMap (c) OpenStreetMap contributors, ODbL.

const GEO_CONTROL = [
  [41.7836341, 12.3959165, 58.58, 146.1, "plot 732"],
  [41.7821083, 12.3936011, 170.8, 460.21, "plot 849"],
  [41.7777720, 12.3988243, 1057.67, 199.25, "plot 220"],
  [41.7764718, 12.3967932, 1158.04, 515.65, "plot 104"],
  [41.7830269, 12.3954206, 128.6, 224.6, "n8b"],
  [41.7827986, 12.3955293, 172.6, 226.8, "n7"],
  [41.7828173, 12.3948658, 130.4, 302.5, "n6"],
  [41.7821180, 12.3952094, 254.5, 308.1, "n76"],
  [41.7823558, 12.3951429, 219.7, 307.3, "n31"],
  [41.7820818, 12.3955216, 263.6, 275.3, "n100"],
  [41.7819090, 12.3937181, 226, 476.7, "n5"],
  [41.7822877, 12.3939169, 174.3, 431, "n30"],
  [41.7814103, 12.3937772, 307, 507.1, "n32"],
  [41.7818987, 12.3955971, 304, 280, "n8a"],
  [41.7811589, 12.3939108, 344.4, 508.7, "n33"],
  [41.7816702, 12.3956980, 344.5, 281.3, "n8"],
  [41.7808485, 12.3940758, 388.7, 508.9, "n54"],
  [41.7802755, 12.3943803, 484.5, 508.9, "n45"],
  [41.7794183, 12.3949653, 623.7, 508.9, "n46"],
  [41.7814846, 12.3958587, 378.3, 278.5, "n9"],
  [41.7812855, 12.3960311, 412.3, 274.1, "n10"],
  [41.7811413, 12.3961558, 446.2, 266.5, "n11"],
  [41.7810142, 12.3962659, 477.5, 262.1, "n127"],
  [41.7808556, 12.3964294, 494.1, 262, "n12"],
  [41.7806940, 12.3965360, 535.9, 258.5, "n13"],
  [41.7822911, 12.3964235, 297.5, 160.4, "n59"],
  [41.7820989, 12.3965048, 318.6, 161.3, "n131"],
  [41.7818821, 12.3965964, 357.7, 168, "n128"],
  [41.7816911, 12.3966771, 381.6, 173.3, "n104"],
  [41.7813359, 12.3968272, 449.8, 186.2, "n106b"],
  [41.7811797, 12.3968932, 484.7, 191, "n108"],
  [41.7808885, 12.3969766, 524.3, 194.6, "n110"],
  [41.7805674, 12.3970537, 574.6, 202.9, "n77"],
  [41.7803884, 12.3971564, 605.6, 211.4, "n79"],
  [41.7801995, 12.3973287, 640.3, 202.2, "n79b"],
  [41.7799969, 12.3975241, 675, 192.9, "n121"],
  [41.7798011, 12.3976268, 711.3, 192.9, "n122"],
  [41.7792049, 12.3979394, 824.3, 193.3, "n3"],
  [41.7785501, 12.3972211, 874.9, 313.1, "n60"],
  [41.7786900, 12.3966901, 848.9, 374.6, "n20"],
  [41.7785170, 12.3961838, 847.6, 422.4, "n40"],
  [41.7778712, 12.3968142, 964.9, 413.1, "n22"],
  [41.7780055, 12.3971791, 938.7, 351.4, "n69"],
  [41.7778485, 12.3972979, 986.9, 365.6, "n66"],
  [41.7777406, 12.3975814, 1004.8, 321.5, "n67"],
  [41.7773824, 12.3977133, 1059.2, 341.5, "n74"],
  [41.7776697, 12.3980025, 1028.3, 266.5, "n68"],
  [41.7772877, 12.3961531, 1018.7, 530.7, "n70"],
  [41.7774539, 12.3958343, 968.1, 536, "n1"],
  [41.7798904, 12.3963366, 644.7, 336.5, "n16"],
  [41.7831204, 12.3956415, 127.7, 198.2, "n26"],
  [41.7832030, 12.3958363, 126, 171.4, "n27"],
  [41.7835614, 12.3953591, 58.8, 195.8, "n115"],
  [41.7796983, 12.3964171, 680.3, 344.7, "n17"],
  [41.7794004, 12.3964978, 717.4, 347, "n18"],
  [41.7800193, 12.3962728, 604.1, 342, "n38"],
  [41.7798649, 12.3955755, 589.9, 406.4, "n49"]
];

const gpsToMap = (function(){
  const LAT0 = 41.78, LON0 = 12.396;
  const KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 111072;
  const SMOOTH = 1000; // 0 = exactly through every point
  const metres = (lat, lon) => [(lon - LON0) * KX, (lat - LAT0) * KY];
  const phi = (dx, dy) => { const r2 = dx*dx + dy*dy; return r2 ? r2 * Math.log(r2) / 2 : 0; };

  const pts = GEO_CONTROL.map(c => metres(c[0], c[1]));
  const n = pts.length, m = n + 3;

  // Linear system, last two columns are the right-hand sides (x and y).
  const A = [];
  for (let i = 0; i < m; i++) A.push(new Array(m + 2).fill(0));
  for (let i = 0; i < n; i++){
    for (let j = 0; j < n; j++) A[i][j] = phi(pts[i][0]-pts[j][0], pts[i][1]-pts[j][1]);
    A[i][i] += SMOOTH;
    [1, pts[i][0], pts[i][1]].forEach((v, k) => { A[i][n+k] = v; A[n+k][i] = v; });
    A[i][m] = GEO_CONTROL[i][2];
    A[i][m+1] = GEO_CONTROL[i][3];
  }
  for (let c = 0; c < m; c++){
    let p = c;
    for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < m; r++){
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      if (f) for (let k = c; k < m + 2; k++) A[r][k] -= f * A[c][k];
    }
  }
  const wx = A.map((row, i) => row[m] / row[i]);
  const wy = A.map((row, i) => row[m+1] / row[i]);

  // Returns the map position and the distance (m) to the nearest control point.
  return function(lat, lon){
    const [e, nn] = metres(lat, lon);
    let x = wx[n] + wx[n+1]*e + wx[n+2]*nn;
    let y = wy[n] + wy[n+1]*e + wy[n+2]*nn;
    let near = Infinity;
    for (let i = 0; i < n; i++){
      const dx = e - pts[i][0], dy = nn - pts[i][1];
      const f = phi(dx, dy);
      x += wx[i]*f; y += wy[i]*f;
      near = Math.min(near, Math.hypot(dx, dy));
    }
    return {x, y, near};
  };
})();
