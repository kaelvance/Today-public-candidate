import { categoryPins, createResultSelector, useMapStartup } from "./responsive.mjs";
import { preserveVisitedShell } from "./offline-shell.mjs";
import { createFacilityData } from "./facility-data.mjs";
import { useSpotBottomSheet } from "./sheet.mjs";
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/MapCanvas-Cj6T0XT-.js",
      "assets/index-C1x8ESp8.js",
      "assets/index-pp4rInl1.css",
      "assets/theme-Bsi6AH7Y.js",
      "assets/MapCanvas-qvkd0SPb.css",
    ]),
) => i.map((i) => d[i]);
import { n as e, r as t, t as n } from "./index-C1x8ESp8.js";
import {
  A as r,
  C as i,
  D as a,
  E as o,
  F as s,
  I as c,
  M as l,
  N as u,
  O as d,
  P as f,
  S as p,
  T as m,
  _ as h,
  a as g,
  b as _,
  c as ee,
  d as te,
  f as v,
  g as ne,
  h as y,
  i as b,
  j as re,
  k as x,
  m as ie,
  o as ae,
  p as S,
  r as oe,
  s as C,
  t as se,
  u as w,
  v as ce,
  w as le,
  x as T,
  y as ue,
} from "./theme-Bsi6AH7Y.js";
var de = {
  name: `arrow-down-up`,
  size: 24,
  node: [
    [`path`, { d: `m3 16 4 4 4-4`, key: `1co6wj` }],
    [`path`, { d: `M7 20V4`, key: `1yoxec` }],
    [`path`, { d: `m21 8-4-4-4 4`, key: `1c9v7m` }],
    [`path`, { d: `M17 4v16`, key: `7dpous` }],
  ],
};
de.node;
var fe = c(de),
  pe = {
    name: `arrow-left`,
    size: 24,
    node: [
      [`path`, { d: `m12 19-7-7 7-7`, key: `1l729n` }],
      [`path`, { d: `M19 12H5`, key: `x3x0zl` }],
    ],
  };
pe.node;
var E = c(pe),
  me = {
    name: `arrow-up-right`,
    size: 24,
    node: [
      [`path`, { d: `M7 7h10v10`, key: `1tivn9` }],
      [`path`, { d: `M7 17 17 7`, key: `1vkiza` }],
    ],
  };
me.node;
var he = c(me),
  ge = {
    name: `bookmark`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z`,
          key: `oz39mx`,
        },
      ],
    ],
  };
ge.node;
var _e = c(ge),
  ve = {
    name: `camera`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z`,
          key: `18u6gg`,
        },
      ],
      [`circle`, { cx: `12`, cy: `13`, r: `3`, key: `1vg3eu` }],
    ],
  };
ve.node;
var ye = c(ve),
  be = {
    name: `check`,
    size: 24,
    node: [[`path`, { d: `M20 6 9 17l-5-5`, key: `1gmf2c` }]],
  };
be.node;
var xe = c(be),
  D = {
    name: `chevron-down`,
    size: 24,
    node: [[`path`, { d: `m6 9 6 6 6-6`, key: `qrunsl` }]],
  };
D.node;
var Se = c(D),
  Ce = {
    name: `chevron-up`,
    size: 24,
    node: [[`path`, { d: `m18 15-6-6-6 6`, key: `153udz` }]],
  };
Ce.node;
var we = c(Ce),
  Te = {
    name: `circle-check`,
    size: 24,
    node: [
      [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
      [`path`, { d: `m16 9-5.5 5.5L8 12`, key: `xofnsj` }],
    ],
    aliases: [`check-circle-2`],
  };
Te.node;
var Ee = c(Te),
  De = {
    name: `circle-plus`,
    size: 24,
    node: [
      [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
      [`path`, { d: `M8 12h8`, key: `1wcyev` }],
      [`path`, { d: `M12 8v8`, key: `napkw2` }],
    ],
    aliases: [`plus-circle`],
  };
De.node;
var Oe = c(De),
  O = {
    name: `circle-question-mark`,
    size: 24,
    node: [
      [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
      [`path`, { d: `M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5`, key: `1k8m61` }],
      [`path`, { d: `M12 17h.01`, key: `p32p05` }],
    ],
    aliases: [`help-circle`, `circle-help`],
  };
O.node;
var ke = c(O),
  Ae = {
    name: `clipboard-pen`,
    size: 24,
    node: [
      [`path`, { d: `M16 4h2a2 2 0 0 1 2 2v2`, key: `j91f56` }],
      [
        `path`,
        {
          d: `M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z`,
          key: `16fuwn`,
        },
      ],
      [`path`, { d: `M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2`, key: `120tdm` }],
      [
        `rect`,
        { x: `8`, y: `2`, width: `8`, height: `4`, rx: `1`, key: `ublpy` },
      ],
    ],
    aliases: [`clipboard-edit`],
  };
Ae.node;
var k = c(Ae),
  je = {
    name: `clock`,
    size: 24,
    node: [
      [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
      [`path`, { d: `M12 6v6l4 2`, key: `mmk7yg` }],
    ],
  };
je.node;
var Me = c(je),
  Ne = {
    name: `crosshair`,
    size: 24,
    node: [
      [`circle`, { cx: `12`, cy: `12`, r: `10`, key: `1mglay` }],
      [`line`, { x1: `22`, x2: `18`, y1: `12`, y2: `12`, key: `l9bcsi` }],
      [`line`, { x1: `6`, x2: `2`, y1: `12`, y2: `12`, key: `13hhkx` }],
      [`line`, { x1: `12`, x2: `12`, y1: `6`, y2: `2`, key: `10w3f3` }],
      [`line`, { x1: `12`, x2: `12`, y1: `22`, y2: `18`, key: `15g9kq` }],
    ],
  };
Ne.node;
var Pe = c(Ne),
  A = {
    name: `external-link`,
    size: 24,
    node: [
      [`path`, { d: `M15 3h6v6`, key: `1q9fwt` }],
      [`path`, { d: `M10 14 21 3`, key: `gplh6r` }],
      [
        `path`,
        {
          d: `M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6`,
          key: `a6xqqp`,
        },
      ],
    ],
  };
A.node;
var j = c(A),
  M = {
    name: `image-plus`,
    size: 24,
    node: [
      [`path`, { d: `M16 5h6`, key: `1vod17` }],
      [`path`, { d: `M19 2v6`, key: `4bpg5p` }],
      [
        `path`,
        {
          d: `M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5`,
          key: `1ue2ih`,
        },
      ],
      [
        `path`,
        { d: `m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21`, key: `1xmnt7` },
      ],
      [`circle`, { cx: `9`, cy: `9`, r: `2`, key: `af1f0g` }],
    ],
  };
M.node;
var N = c(M),
  Fe = {
    name: `loader-circle`,
    size: 24,
    node: [[`path`, { d: `M21 12a9 9 0 1 1-6.219-8.56`, key: `13zald` }]],
    aliases: [`loader-2`],
  };
Fe.node;
var Ie = c(Fe),
  P = {
    name: `locate-fixed`,
    size: 24,
    node: [
      [`line`, { x1: `2`, x2: `5`, y1: `12`, y2: `12`, key: `bvdh0s` }],
      [`line`, { x1: `19`, x2: `22`, y1: `12`, y2: `12`, key: `1tbv5k` }],
      [`line`, { x1: `12`, x2: `12`, y1: `2`, y2: `5`, key: `11lu5j` }],
      [`line`, { x1: `12`, x2: `12`, y1: `19`, y2: `22`, key: `x3vr5v` }],
      [`circle`, { cx: `12`, cy: `12`, r: `7`, key: `fim9np` }],
      [`circle`, { cx: `12`, cy: `12`, r: `3`, key: `1v7zrd` }],
    ],
  };
P.node;
var Le = c(P),
  F = {
    name: `map-pin-plus`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M19.914 11.105A7 7 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738`,
          key: `zd90m`,
        },
      ],
      [`circle`, { cx: `12`, cy: `10`, r: `3`, key: `ilqhr7` }],
      [`path`, { d: `M16 18h6`, key: `987eiv` }],
      [`path`, { d: `M19 15v6`, key: `10aioa` }],
    ],
  };
F.node;
var Re = c(F),
  I = {
    name: `map`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z`,
          key: `169xi5`,
        },
      ],
      [`path`, { d: `M15 5.764v15`, key: `1pn4in` }],
      [`path`, { d: `M9 3.236v15`, key: `1uimfh` }],
    ],
  };
I.node;
var ze = c(I),
  Be = {
    name: `monitor`,
    size: 24,
    node: [
      [
        `rect`,
        { width: `20`, height: `14`, x: `2`, y: `3`, rx: `2`, key: `48i651` },
      ],
      [`line`, { x1: `8`, x2: `16`, y1: `21`, y2: `21`, key: `1svkeh` }],
      [`line`, { x1: `12`, x2: `12`, y1: `17`, y2: `21`, key: `vw1qmm` }],
    ],
  };
Be.node;
var L = c(Be),
  R = {
    name: `navigation`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z`,
          key: `16rpl6`,
        },
      ],
    ],
  };
R.node;
var z = c(R),
  B = {
    name: `person-wheelchair-mobility`,
    size: 24,
    node: [
      [`path`, { d: `M13.76 17.5a5 5 0 0 0-6.88-6`, key: `2qq6rc` }],
      [`path`, { d: `M18 19v-5.78a1 1 0 0 0-1.196-.98L13 13`, key: `7ev2qy` }],
      [`path`, { d: `M4.24 14.5a5 5 0 0 0 6.88 6`, key: `10kmtu` }],
      [
        `path`,
        {
          d: `m5 8 2.527-2.527a1 1 0 0 1 1.091-.215l4.802 2a.5.5 0 0 1 .215.753L11.14 11.5`,
          key: `gw8268`,
        },
      ],
      [
        `circle`,
        { cx: `16`, cy: `4`, r: `1`, fill: `currentColor`, key: `1j6u0g` },
      ],
    ],
    aliases: [`accessibility`],
  };
B.node;
var Ve = c(B),
  V = {
    name: `radar`,
    size: 24,
    node: [
      [`path`, { d: `M19.07 4.93A10 10 0 0 0 6.99 3.34`, key: `z3du51` }],
      [`path`, { d: `M4 6h.01`, key: `oypzma` }],
      [`path`, { d: `M2.29 9.62a10 10 0 1 0 19.02-1.27`, key: `uxxui8` }],
      [`path`, { d: `M16.24 7.76a6 6 0 1 0-8.01 8.91`, key: `3f92ms` }],
      [`path`, { d: `M12 18h.01`, key: `mhygvu` }],
      [`path`, { d: `M17.99 11.66a6 6 0 0 1-2.22 5.01`, key: `1a22kg` }],
      [`circle`, { cx: `12`, cy: `12`, r: `2`, key: `1c9p78` }],
      [`path`, { d: `m13.41 10.59 5.66-5.66`, key: `mhq4k0` }],
    ],
  };
V.node;
var H = c(V),
  U = {
    name: `rotate-cw`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8`,
          key: `1p45f6`,
        },
      ],
      [`path`, { d: `M21 3v5h-5`, key: `1q7to0` }],
    ],
  };
U.node;
var W = c(U),
  G = {
    name: `ruler`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z`,
          key: `icamh8`,
        },
      ],
      [`path`, { d: `m14.5 12.5 2-2`, key: `inckbg` }],
      [`path`, { d: `m11.5 9.5 2-2`, key: `fmmyf7` }],
      [`path`, { d: `m8.5 6.5 2-2`, key: `vc6u1g` }],
      [`path`, { d: `m17.5 15.5 2-2`, key: `wo5hmg` }],
    ],
  };
G.node;
var He = c(G),
  Ue = {
    name: `satellite`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `m13.5 6.5-3.148-3.148a1.205 1.205 0 0 0-1.704 0L6.352 5.648a1.205 1.205 0 0 0 0 1.704L9.5 10.5`,
          key: `dzhfyz`,
        },
      ],
      [`path`, { d: `M16.5 7.5 19 5`, key: `1ltcjm` }],
      [
        `path`,
        {
          d: `m17.5 10.5 3.148 3.148a1.205 1.205 0 0 1 0 1.704l-2.296 2.296a1.205 1.205 0 0 1-1.704 0L13.5 14.5`,
          key: `nfoymv`,
        },
      ],
      [`path`, { d: `M9 21a6 6 0 0 0-6-6`, key: `1iajcf` }],
      [
        `path`,
        {
          d: `M9.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l4.296-4.296a1.205 1.205 0 0 0 0-1.704l-2.296-2.296a1.205 1.205 0 0 0-1.704 0z`,
          key: `nv9zqy`,
        },
      ],
    ],
  };
Ue.node;
var We = c(Ue),
  Ge = {
    name: `search`,
    size: 24,
    node: [
      [`path`, { d: `m21 21-4.34-4.34`, key: `14j7rj` }],
      [`circle`, { cx: `11`, cy: `11`, r: `8`, key: `4ej97u` }],
    ],
  };
Ge.node;
var Ke = c(Ge),
  qe = {
    name: `settings`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915`,
          key: `1i5ecw`,
        },
      ],
      [`circle`, { cx: `12`, cy: `12`, r: `3`, key: `1v7zrd` }],
    ],
  };
qe.node;
var Je = c(qe),
  Ye = {
    name: `shield-check`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,
          key: `oel41y`,
        },
      ],
      [`path`, { d: `m9 12 2 2 4-4`, key: `dzmm74` }],
    ],
  };
Ye.node;
var K = c(Ye),
  Xe = {
    name: `sliders-horizontal`,
    size: 24,
    node: [
      [`path`, { d: `M10 5H3`, key: `1qgfaw` }],
      [`path`, { d: `M12 19H3`, key: `yhmn1j` }],
      [`path`, { d: `M14 3v4`, key: `1sua03` }],
      [`path`, { d: `M16 17v4`, key: `1q0r14` }],
      [`path`, { d: `M21 12h-9`, key: `1o4lsq` }],
      [`path`, { d: `M21 19h-5`, key: `1rlt1p` }],
      [`path`, { d: `M21 5h-7`, key: `1oszz2` }],
      [`path`, { d: `M8 10v4`, key: `tgpxqk` }],
      [`path`, { d: `M8 12H3`, key: `a7s4jb` }],
    ],
  };
Xe.node;
var Ze = c(Xe),
  Qe = {
    name: `sparkles`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z`,
          key: `1s2grr`,
        },
      ],
      [`path`, { d: `M20 2v4`, key: `1rf3ol` }],
      [`path`, { d: `M22 4h-4`, key: `gwowj6` }],
      [`circle`, { cx: `4`, cy: `20`, r: `2`, key: `6kqj1y` }],
    ],
    aliases: [`stars`],
  };
Qe.node;
var q = c(Qe),
  $e = {
    name: `wifi-off`,
    size: 24,
    node: [
      [`path`, { d: `M12 20h.01`, key: `zekei9` }],
      [`path`, { d: `M8.5 16.429a5 5 0 0 1 7 0`, key: `1bycff` }],
      [`path`, { d: `M5 12.859a10 10 0 0 1 5.17-2.69`, key: `1dl1wf` }],
      [`path`, { d: `M19 12.859a10 10 0 0 0-2.007-1.523`, key: `4k23kn` }],
      [`path`, { d: `M2 8.82a15 15 0 0 1 4.177-2.643`, key: `1grhjp` }],
      [`path`, { d: `M22 8.82a15 15 0 0 0-11.288-3.764`, key: `z3jwby` }],
      [`path`, { d: `m2 2 20 20`, key: `1ooewy` }],
    ],
  };
$e.node;
var et = c($e),
  J = t(),
  tt = `/Today-public-candidate/spot/`;
function lt(e) {
  if (
    !e ||
    !ue(e) ||
    typeof e.id != `string` ||
    !Array.isArray(e.categories) ||
    !e.tags
  )
    return null;
  let t = e.categories.filter((e) => ee.includes(e));
  return t.length
    ? {
        ...e,
        categories: t,
        name: e.name || C[t[0]].label,
        sourceDate: e.sourceUpdatedAt?.slice(0, 10) || void 0,
      }
    : null;
}
const measureDevice = new URLSearchParams(location.search).get('measure') === '1';
let deviceMeasure;
if (measureDevice) import('./device-measure.mjs').then(module => {
  deviceMeasure = module;
  module.enableDeviceMeasure();
}).catch(() => {});
preserveVisitedShell();
const { search: vt } = createFacilityData({ base: tt + 'data/', normalize: lt, distance: w });
var X = e();
function yt({
  query: e,
  onQuery: t,
  inputRef: n,
  onFocus: o,
  filter: c,
  onFilter: u,
  onCategoryPicker: f,
  radius: p,
  onRadiusPicker: m,
  showCategories: g,
  theme: _,
  onToggleTheme: ee,
}) {
  const categories = J.useRef(null);
  J.useEffect(() => {
    const strip = categories.current;
    const selected = strip?.querySelector('[aria-pressed="true"]');
    if (!selected || typeof IntersectionObserver !== 'function') return;
    // Observe after layout so a category change never forces a synchronous reflow.
    const observer = new IntersectionObserver(([entry]) => {
      observer.disconnect();
      if (entry.intersectionRatio >= 0.99 || selected.getAttribute('aria-pressed') !== 'true') return;
      selected.scrollIntoView({block: 'nearest', inline: 'nearest',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }, { root: strip, threshold: 0.99 });
    observer.observe(selected);
    return () => observer.disconnect();
  }, [c, g]);
  let te = c !== `featured` && !i.some((e) => e === c),
    v = _ === `light` ? r : d;
  return (0, X.jsxs)(`header`, {
    className: `experience-toolbar`,
    children: [
      (0, X.jsxs)(`div`, {
        className: `search-dock`,
        children: [
          (0, X.jsxs)(`div`, {
            className: `floating-search`,
            children: [
              (0, X.jsxs)(`a`, {
                className: `experience-brand`,
                href: `/Today-public-candidate/spot/`,
                "aria-label": `Spot マップ`,
                children: [
                  (0, X.jsx)(`span`, {
                    className: `experience-logo`,
                    children: (0, X.jsx)(l, {
                      size: 20,
                      strokeWidth: 2.45,
                      "aria-hidden": `true`,
                    }),
                  }),
                  (0, X.jsxs)(`span`, {
                    children: [
                      `Spot`,
                      (0, X.jsx)(`span`, {
                        className: `brand-stop`,
                        children: `.`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, X.jsxs)(`div`, {
                className: `experience-input`,
                role: `search`,
                children: [
                  (0, X.jsx)(Ke, { size: 18, "aria-hidden": `true` }),
                  (0, X.jsx)(`input`, {
                    ref: n,
                    value: e,
                    type: `search`,
                    onFocus: o,
                    enterKeyHint: `search`,
                    onKeyDown: (event) => {
                      if ((event.key === `Enter` || event.key === `Escape`) &&
                          !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
                        event.preventDefault();
                        event.currentTarget.blur();
                      }
                    },
                    onChange: (e) => t(e.target.value),
                    autoComplete: `off`,
                    placeholder: `スポットを検索`,
                    "aria-label": `施設名・カテゴリを検索`,
                    "aria-keyshortcuts": `/`,
                    maxLength: 80,
                  }),
                  e &&
                    (0, X.jsx)(`button`, {
                      className: `icon-button clear-search`,
                      onClick: () => { t(``); n.current?.focus({ preventScroll: true }); },
                      "aria-label": `検索語をクリア`,
                      children: (0, X.jsx)(a, { size: 17 }),
                    }),
                ],
              }),
              (0, X.jsxs)(`button`, {
                className: `range-button`,
                onClick: m,
                "aria-haspopup": `dialog`,
                "aria-label": `検索範囲を変更 ${h(p)}`,
                children: [
                  (0, X.jsx)(H, { size: 16, "aria-hidden": `true` }),
                  (0, X.jsx)(`span`, { children: h(p) }),
                ],
              }),
            ],
          }),
          g &&
            (0, X.jsxs)(`div`, {
              className: `experience-categories`,
              children: [
                (0, X.jsxs)(`div`, {
                  className: `category-scroll`,
                  ref: categories,
                  role: `group`,
                  "aria-label": `施設カテゴリ`,
                  children: [
                    (0, X.jsx)(`button`, {
                      className: `filter-chip`,
                      "data-active": c === `featured`,
                      "data-category-control": `all`,
                      "aria-pressed": c === `featured`,
                      onClick: () => u(`featured`),
                      children: `生活設備`,
                    }),
                    i.map((e) => {
                      let { label: t, short: n, icon: r } = C[e];
                      return (0, X.jsxs)(
                        `button`,
                        {
                          className: `filter-chip`,
                          "data-active": c === e,
                          "data-category-control": e,
                          "aria-pressed": c === e,
                          "aria-label": t,
                          onClick: () => u(e),
                          children: [
                            (0, X.jsx)(r, {
                              size: 18,
                              strokeWidth: 1.85,
                              "aria-hidden": `true`,
                            }),
                            (0, X.jsx)(`span`, { children: n }),
                          ],
                        },
                        e,
                      );
                    }),
                  ],
                }),
                (0, X.jsxs)(`button`, {
                  className: `filter-chip category-menu`,
                  "data-active": te,
                  title: `全カテゴリ`,
                  "aria-label": te
                    ? `全カテゴリ · ${c === `all` ? `すべて` : C[c].label}を選択中`
                    : `全カテゴリ`,
                  "aria-haspopup": `dialog`,
                  onClick: f,
                  children: [
                    (0, X.jsx)(Ze, { size: 18, "aria-hidden": `true` }),
                    (0, X.jsx)(`span`, { children: `全カテゴリ` }),
                  ],
                }),
              ],
            }),
        ],
      }),
      (0, X.jsxs)(`div`, {
        className: `experience-links`,
        children: [
          (0, X.jsxs)(`a`, {
            className: `experience-analytics map-floating`,
            href: `/Today-public-candidate/spot/analytics/`,
            children: [
              (0, X.jsx)(s, { size: 18, "aria-hidden": `true` }),
              (0, X.jsx)(`span`, { children: `Spot Analytics` }),
            ],
          }),
          (0, X.jsx)(`button`, {
            className: `scheme-button map-floating icon-button`,
            onClick: ee,
            "aria-label":
              _ === `light`
                ? `ダークモードに切り替え`
                : `ライトモードに切り替え`,
            children: (0, X.jsx)(v, { size: 19, "aria-hidden": `true` }),
          }),
        ],
      }),
    ],
  });
}
var bt = [
  { id: `standard`, label: `標準`, Icon: ze },
  { id: `aerial`, label: `航空写真`, Icon: We },
  { id: `hybrid`, label: `ハイブリッド`, Icon: u },
];
function xt({ mode: e, open: t, onOpen: n, onMode: r }) {
  let i = (0, J.useRef)(null),
    a = (0, J.useRef)(null),
    o = (0, J.useRef)(n);
  return (
    (o.current = n),
    (0, J.useEffect)(() => {
      if (!t) return;
      function e(e) {
        e.target instanceof Node &&
          !i.current?.contains(e.target) &&
          o.current(!1);
      }
      function n(e) {
        e.key === `Escape` &&
          (o.current(!1), a.current?.focus({ preventScroll: !0 }));
      }
      return (
        document.addEventListener(`pointerdown`, e),
        document.addEventListener(`keydown`, n),
        () => {
          (document.removeEventListener(`pointerdown`, e),
            document.removeEventListener(`keydown`, n));
        }
      );
    }, [t]),
    (0, X.jsxs)(`div`, {
      className: `layer-picker`,
      ref: i,
      children: [
        (0, X.jsx)(`button`, {
          className: `map-floating layer-button icon-button`,
          "aria-label": `地図の種類`,
          title: `地図の種類`,
          "aria-expanded": t,
          "aria-controls": `map-modes`,
          "data-active": e !== `standard`,
          ref: a,
          onClick: () => n(!t),
          children: (0, X.jsx)(u, { size: 20, "aria-hidden": `true` }),
        }),
        t &&
          (0, X.jsx)(`div`, {
            className: `layer-options map-floating`,
            role: `group`,
            "aria-label": `地図の表示モード`,
            id: `map-modes`,
            children: bt.map(({ id: t, label: i, Icon: o }) =>
              (0, X.jsxs)(
                `button`,
                {
                  className: `layer-option`,
                  "aria-pressed": e === t,
                  onClick: () => {
                    (r(t), n(!1), a.current?.focus({ preventScroll: !0 }));
                  },
                  children: [
                    (0, X.jsx)(o, { size: 17, "aria-hidden": `true` }),
                    (0, X.jsx)(`span`, { children: i }),
                    e === t &&
                      (0, X.jsx)(xe, { size: 16, "aria-hidden": `true` }),
                  ],
                },
                t,
              ),
            ),
          }),
      ],
    })
  );
}
var Z = {
    new: { label: `新規施設登録`, points: 20 },
    photo: { label: `写真追加`, points: 10 },
    correction: { label: `情報修正`, points: 15 },
    confirm: { label: `施設の存在確認`, points: 3 },
  },
  St = { favorites: [], contributions: [] },
  Ct,
  wt = `personal`;
function Tt() {
  return (
    (Ct ||= new Promise((e, t) => {
      let n = indexedDB.open(`spot-alpha-01`, 1);
      ((n.onupgradeneeded = () => n.result.createObjectStore(`state`)),
        (n.onsuccess = () => {
          let t = n.result;
          ((t.onversionchange = () => {
            (t.close(), (Ct = void 0));
          }),
            e(t));
        }),
        (n.onerror = () => t(n.error)),
        (n.onblocked = () =>
          t(Error(`Spotの別のタブを閉じてからお試しください。`))));
    }).catch((e) => {
      throw ((Ct = void 0), e);
    })),
    Ct
  );
}
async function Et(e) {
  let t = await Tt();
  return new Promise((n, r) => {
    let i = t.transaction(`state`, e ? `readwrite` : `readonly`),
      a = i.objectStore(`state`),
      o = a.get(wt),
      s = St,
      c;
    ((o.onsuccess = () => {
      try {
        let t = o.result ?? St;
        ((s = e ? e(t) : t), e && a.put(s, wt));
      } catch (e) {
        ((c = e), i.abort());
      }
    }),
      (i.oncomplete = () => n(s)),
      (i.onabort = () =>
        r(
          c ??
            Error(
              `この端末に保存できませんでした。ストレージの空き容量をご確認ください。`,
            ),
        )));
  });
}
var Dt = () => Et(),
  Ot = (e) => Et(e);
function kt(e, t, n) {
  let r = t.site;
  if (r) {
    let i = T(t.name),
      a = e.contributions.some(
        (e) =>
          e.site &&
          e.site.category === r.category &&
          T(e.name) === i &&
          w(e.site, r) <= 80,
      ),
      o = n.some(
        (e) =>
          e.categories.includes(r.category) &&
          w(e, r) < (T(e.name) === i ? 45 : 12),
      );
    if (a || o)
      throw Error(
        `同じ種類の施設がすぐ近くにあります。既存スポットの情報修正をご確認ください。`,
      );
  } else {
    let r = n.find((e) => _(e, t.facilityId));
    if (
      e.contributions.some(
        (e) =>
          e.action === t.action &&
          (e.facilityId === t.facilityId || (r && _(r, e.facilityId))),
      )
    )
      throw Error(`このスポットには同じ種類の情報を投稿済みです。`);
  }
  return { ...e, contributions: [t, ...e.contributions] };
}
async function At(e) {
  if (
    !e.type.startsWith(`image/`) ||
    e.type === `image/svg+xml` ||
    e.size > 0xc00000
  )
    throw Error(`12 MB以下の写真ファイルを選んでください。`);
  let t = URL.createObjectURL(e);
  try {
    let e = new Image();
    ((e.src = t),
      await e.decode().catch(() => {
        throw Error(
          `写真を読み込めません。JPEG、PNG、WebP形式でお試しください。`,
        );
      }));
    let n = Math.min(1, 960 / Math.max(e.naturalWidth, e.naturalHeight)),
      r = document.createElement(`canvas`);
    ((r.width = Math.max(1, Math.round(e.naturalWidth * n))),
      (r.height = Math.max(1, Math.round(e.naturalHeight * n))));
    let i = r.getContext(`2d`);
    if (!i) throw Error(`写真を処理できませんでした。`);
    return (
      (i.fillStyle = `#fff`),
      i.fillRect(0, 0, r.width, r.height),
      i.drawImage(e, 0, 0, r.width, r.height),
      await new Promise((e, t) => {
        r.toBlob(
          (n) => (n ? e(n) : t(Error(`写真を処理できませんでした。`))),
          `image/jpeg`,
          0.76,
        );
      })
    );
  } finally {
    URL.revokeObjectURL(t);
  }
}
const Mt = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter';
const Nt = '__TOKYO_DATE__';
let tokyoSnapshot;
function savedTokyoFacilities() {
  // Keep the bundled offline fallback available without normalizing it on every startup.
  tokyoSnapshot ??= p(JSON.parse('__TOKYO_ELEMENTS__'), Nt);
  return tokyoSnapshot;
}
function Ft(e, t) {
  return w(e, ae) + t <= 1180 ? savedTokyoFacilities() : null;
}
var It = [
    ...[
      `vending_machine`,
      `toilets`,
      `parking`,
      `bicycle_parking`,
      `charging_station`,
      `device_charging_station`,
      `bench`,
      `shelter`,
      `waste_basket`,
    ].map((e) => `["amenity"="${e}"]`),
    `["shop"="convenience"]["toilets"~"^(${o.join(`|`)})$"]`,
    `["shop"="convenience"][!"toilets"]["toilets:access"~"^(${le.join(`|`)})$"]`,
    `["internet_access:fee"="no"]`,
    `["internet_access:fee"="free"]`,
    `["internet_access:free"="yes"]`,
    `["device_charging"="yes"]`,
    `["device_charging"="free"]`,
    `["tourism"="picnic_site"]`,
    `["leisure"="picnic_table"]`,
  ],
  Lt = 18e5,
  Rt = 12,
  zt = [400, 800, 1200, 1600, 2e3],
  Bt = (e) => Math.round(e * 1e3) / 1e3,
  Vt = (e) => zt.find((t) => t >= e) ?? 2e3;
function Ht(e, t, n, r = !1) {
  let i = { lat: Bt(e), lng: Bt(t) },
    a = Vt(n);
  return {
    ...i,
    radius: a,
    waterOnly: r,
    key: `${i.lat},${i.lng},${a}${r ? `,water` : ``}`,
  };
}
function Ut(e) {
  let t = (e.radius + 100) / 110500,
    n = Math.max(-90, e.lat - t),
    r = Math.min(90, e.lat + t),
    i = Math.min(
      180,
      t /
        Math.max(
          1e-6,
          Math.cos((Math.max(Math.abs(n), Math.abs(r)) * Math.PI) / 180),
        ),
    ),
    a = e.lng - i,
    o = e.lng + i,
    s =
      i === 180
        ? [[-180, 180]]
        : a < -180
          ? [
              [a + 360, 180],
              [-180, o],
            ]
          : o > 180
            ? [
                [a, 180],
                [-180, o - 360],
              ]
            : [[a, o]],
    c = ([e, t]) => [n, e, r, t].map((e) => e.toFixed(5)).join(`,`),
    l = s.length === 1 ? `[bbox:${c(s[0])}]` : ``,
    u = e.waterOnly ? [`["amenity"="drinking_water"]`] : It;
  return `[out:json][timeout:12]${l};(${s.flatMap((e) => u.map((t) => `nwr${t}${l ? `` : `(${c(e)})`};`)).join(``)});out center ${g};`;
}
var Q = class extends Error {
    retryAt;
    constructor(e, t = 0) {
      (super(e), (this.retryAt = t));
    }
  },
  Wt = () => new DOMException(`Search cancelled`, `AbortError`);
function Gt(e, t) {
  return t.aborted
    ? Promise.reject(Wt())
    : e <= Date.now()
      ? Promise.resolve()
      : new Promise((n, r) => {
          let i = () => {
              (clearTimeout(a), r(Wt()));
            },
            a = setTimeout(() => {
              (t.removeEventListener(`abort`, i), n());
            }, e - Date.now());
          t.addEventListener(`abort`, i, { once: !0 });
        });
}
function Kt(e, t) {
  return (
    e.subscribers++,
    new Promise((n, r) => {
      let i = () => {
          (t.removeEventListener(`abort`, a),
            e.subscribers--,
            e.subscribers === 0 &&
              queueMicrotask(() => {
                e.subscribers === 0 && e.controller.abort();
              }));
        },
        a = () => {
          (i(), r(Wt()));
        };
      (t.addEventListener(`abort`, a, { once: !0 }),
        e.promise.then(
          (e) => {
            t.aborted || (i(), n(e));
          },
          (e) => {
            t.aborted || (i(), r(e));
          },
        ));
    })
  );
}
function qt(e) {
  return typeof e == `string` &&
    /^\d{4}-\d{2}-\d{2}T/.test(e) &&
    Number.isFinite(Date.parse(e))
    ? e.slice(0, 10)
    : void 0;
}
function Jt(e = (...e) => fetch(...e), t = Mt, n = 2200) {
  let r = new Map(),
    i = new Map(),
    a = 0,
    o = 0;
  function s(e) {
    let t,
      n = Date.now();
    for (let i of r.values())
      n - i.data.fetchedAt > Lt ||
        ((i.data.dataset || i.area.waterOnly === e.waterOnly) &&
          (i.area.key === e.key ||
            (!i.data.truncated && e.radius + w(e, i.area) <= i.area.radius)) &&
          (!t ||
            (t.truncated && !i.data.truncated) ||
            (t.truncated === i.data.truncated &&
              i.data.fetchedAt > t.fetchedAt)) &&
          (t = i.data));
    return t;
  }
  async function c(r, i) {
    let { signal: s } = i,
      c = await vt(r, r.radius, s).catch(() => {
        throw (
          s.throwIfAborted(),
          new Q(`収集済みデータを読み込めませんでした。再試行できます。`)
        );
      });
    if (s.aborted) throw Wt();
    if (c)
      return {
        facilities: c.facilities,
        fetchedAt: Date.now(),
        truncated: !1,
        sourceDate: c.sourceDate,
        dataset: !0,
        partial: c.partial,
      };
    for (; o > Date.now(); ) await Gt(o, s);
    if (s.aborted) throw Wt();
    if (Date.now() < a)
      throw new Q(
        `検索先が混み合っています。時間をおいて再試行してください。`,
        a,
      );
    let l = new URL(t);
    if (l.protocol !== `https:`) throw new Q(`検索先にはHTTPSが必要です。`);
    (l.searchParams.set(`data`, Ut(r)), (o = Date.now() + n));
    let u = setTimeout(() => i.abort(), 24e3);
    try {
      let t = await e(l, {
        signal: s,
        credentials: `omit`,
        referrerPolicy: `no-referrer`,
        cache: `no-store`,
      });
      if (t.status === 429) {
        let e = t.headers.get(`Retry-After`),
          n =
            e && /^\d+$/.test(e)
              ? Number(e) * 1e3
              : Date.parse(e ?? ``) - Date.now();
        throw (
          (a = Date.now() + Math.max(3e3, Number.isFinite(n) ? n : 45e3)),
          new Q(`検索先が混み合っています。時間をおいて再試行してください。`, a)
        );
      }
      if (!t.ok || !t.headers.get(`content-type`)?.includes(`json`))
        throw new Q(`検索サービスに接続できませんでした。`);
      let n = await t.json();
      if (s.aborted) throw Wt();
      if (!Array.isArray(n?.elements) || n.remark)
        throw new Q(
          `検索が完了しませんでした。範囲を狭めて再試行してください。`,
        );
      let r = qt(n.osm3s?.timestamp_osm_base);
      return {
        facilities: p(n.elements, r),
        fetchedAt: Date.now(),
        truncated: n.elements.length >= g,
        sourceDate: r,
      };
    } catch (e) {
      throw s.aborted
        ? new Q(`検索に時間がかかりました。再試行してください。`)
        : e instanceof Q
          ? e
          : new Q(`検索サービスに接続できませんでした。`);
    } finally {
      clearTimeout(u);
    }
  }
  function l(e, t, n = !1) {
    if (t.aborted) return Promise.reject(Wt());
    let a = s(e);
    if (!n && a && Date.now() - a.fetchedAt <= 3e5) {
      let e = [...r].find(([, e]) => e.data === a);
      return (e && (r.delete(e[0]), r.set(...e)), Promise.resolve(a));
    }
    let o = i.get(e.key);
    if (!o || o.controller.signal.aborted) {
      let t = new AbortController(),
        n = {
          controller: t,
          subscribers: 0,
          promise: c(e, t)
            .then((t) => {
              if (
                ((r.get(e.key)?.data.truncated === !1 && t.truncated) ||
                  (r.delete(e.key), r.set(e.key, { area: e, data: t })),
                r.size > Rt)
              ) {
                let e = r.keys().next();
                e.done || r.delete(e.value);
              }
              return t;
            })
            .finally(() => {
              i.get(e.key) === n && i.delete(e.key);
            }),
        };
      (i.set(e.key, n), (o = n));
    }
    return Kt(o, t);
  }
  return { cached: s, search: l };
}
var Yt = Jt();
function Xt({ category: e, size: t = 20 }) {
  let { icon: n } = C[e];
  return (0, X.jsx)(`span`, {
    className: `category-icon category-${e}`,
    children: (0, X.jsx)(n, { size: t, strokeWidth: 2, "aria-hidden": `true` }),
  });
}
function Zt({ access: e }) {
  return (0, X.jsx)(`span`, {
    className: `access-badge`,
    "data-access": e.kind,
    children: e.label,
  });
}
var Qt = new Intl.DateTimeFormat(`ja-JP`, {
  month: `numeric`,
  day: `numeric`,
  hour: `2-digit`,
  minute: `2-digit`,
});
function $t({ radius: e, onRadius: t }) {
  return (0, X.jsxs)(`div`, {
    className: `radius-control`,
    children: [
      (0, X.jsxs)(`div`, {
        className: `radius-row`,
        children: [
          (0, X.jsxs)(`label`, {
            htmlFor: `search-radius`,
            children: [(0, X.jsx)(H, { size: 18 }), ` 検索範囲`],
          }),
          (0, X.jsx)(`output`, { htmlFor: `search-radius`, children: h(e) }),
        ],
      }),
      (0, X.jsx)(`input`, {
        id: `search-radius`,
        className: `radius-slider`,
        type: `range`,
        min: 200,
        max: b,
        step: 100,
        value: e,
        "aria-valuetext": h(e),
        onChange: (e) => t(e.target.valueAsNumber),
        style: { "--range-progress": `${((e - 200) / (b - 200)) * 100}%` },
      }),
      (0, X.jsxs)(`div`, {
        className: `radius-scale`,
        "aria-hidden": `true`,
        children: [
          (0, X.jsx)(`span`, { children: `200 m` }),
          (0, X.jsx)(`span`, { children: `2 km` }),
        ],
      }),
      (0, X.jsx)(`div`, {
        className: `radius-presets`,
        role: `group`,
        "aria-label": `検索範囲の候補`,
        children: [400, 800, 1200, 2e3].map((n) =>
          (0, X.jsx)(
            `button`,
            {
              type: `button`,
              className: `subtle-button`,
              "aria-pressed": e === n,
              onClick: () => t(n),
              children: h(n),
            },
            n,
          ),
        ),
      }),
    ],
  });
}
// Rows that stay visible across a category change retain their rendered content.
const SpotResultRow = J.memo(function SpotResultRow({
  facility, distance, category, saved, onOpen, onSave,
}) {
  const categoryLabel = C[category].label;
  return (0, X.jsxs)(
    `li`,
    {
      className: `spot-row`,
      children: [
        (0, X.jsxs)(`button`, {
          id: `spot-${facility.id}`,
          className: `spot-open`,
          onClick: () => onOpen(facility),
          children: [
            (0, X.jsx)(Xt, { category }),
            (0, X.jsxs)(`span`, {
              className: `spot-copy`,
              children: [
                (0, X.jsx)(`strong`, { children: facility.name }),
                (0, X.jsxs)(`span`, {
                  className: `spot-meta`,
                  children: [
                    categoryLabel !== facility.name &&
                      (0, X.jsx)(`span`, { children: categoryLabel }),
                    (0, X.jsx)(Zt, { access: te(facility, category) }),
                  ],
                }),
              ],
            }),
            (0, X.jsxs)(`span`, {
              className: `spot-measure`,
              children: [
                (0, X.jsx)(`strong`, {
                  className: `spot-distance`,
                  children: h(distance),
                }),
                (0, X.jsx)(`span`, { children: `直線` }),
              ],
            }),
          ],
        }),
        (0, X.jsx)(`button`, {
          className: `icon-button save-button`,
          "aria-label": `${facility.name}をお気に入り${saved ? `から削除` : `に追加`}`,
          "aria-pressed": saved,
          onClick: () => onSave(facility),
          title: saved ? `お気に入りから削除` : `お気に入りに追加`,
          children: (0, X.jsx)(_e, {
            size: 18,
            fill: saved ? `currentColor` : `none`,
          }),
        }),
      ],
    },
  );
});
function en({
  filter: e,
  location: t,
  publicOnly: n,
  onTogglePublic: r,
  results: i,
  favorites: a,
  showFavorites: o,
  onShowFavorites: s,
  toggleFavorite: c,
  closestFirst: l,
  onOrder: u,
  onOpen: d,
  source: f,
  sourceDate: p,
  fetchedAt: m,
  pending: g,
  stale: _,
  truncated: ee,
  partial: ne,
  error: y,
  retryAt: b,
  onRetry: re,
  visibleCount: x,
  loadMore: ie,
}) {
  let [ae, S] = (0, J.useState)(Date.now);
  (0, J.useEffect)(() => {
    if (!b) return;
    S(Date.now());
    let e = setTimeout(() => S(Date.now()), Math.max(0, b - Date.now()) + 50);
    return () => clearTimeout(e);
  }, [b]);
  let oe = b > ae,
    se =
      f === `dataset` ? `Spot収集データ` : f === `live` ? `OpenStreetMap` : ``,
    w =
      f === `snapshot`
        ? `東京駅周辺の保存版 · ${Nt}`
        : se && `${se}${p ? ` · ${p}` : ``}`,
    ce = i.length > 0,
    le = g && !o && !ce,
    T = !o && (f === `none` || !!y || _),
    ue = g
      ? w
        ? `最新情報を取得中`
        : `周辺施設を検索中`
      : w
        ? `最新情報を取得できません`
        : `検索結果を取得できません`;
  return (0, X.jsx)(`div`, {
    className: `search-panel`,
    children: (0, X.jsxs)(`section`, {
      className: `search-results`,
      "aria-label": o ? `お気に入り` : `検索結果`,
      "data-result-category": e,
      children: [
        (0, X.jsxs)(`div`, {
          className: `results-bar`,
          children: [
            (0, X.jsxs)(`div`, {
              className: `result-heading`,
              children: [
                (0, X.jsxs)(`div`, {
                  className: `result-title`,
                  children: [
                    !o &&
                      (0, X.jsx)(`span`, {
                        className: `result-location`,
                        children: t,
                      }),
                    (0, X.jsx)(`h1`, {
                      children: o
                        ? `お気に入り`
                        : e === `all` || e === `featured`
                          ? `近くのスポット`
                          : C[e].label,
                    }),
                  ],
                }),
                (ce || (!le && !T)) &&
                  (0, X.jsxs)(`span`, {
                    className: `result-count`,
                    "aria-live": `polite`,
                    children: [
                      i.length,
                      (0, X.jsx)(`span`, { children: `件` }),
                    ],
                  }),
              ],
            }),
            (0, X.jsxs)(`div`, {
              className: `result-controls`,
              children: [
                (0, X.jsx)(`button`, {
                  className: `small-button icon-button favorite-filter`,
                  "aria-label": `お気に入りのみ`,
                  title: `お気に入りのみ`,
                  "aria-pressed": o,
                  onClick: s,
                  children: (0, X.jsx)(_e, {
                    size: 17,
                    fill: o ? `currentColor` : `none`,
                  }),
                }),
                (0, X.jsxs)(`label`, {
                  className: `sort-control`,
                  children: [
                    (0, X.jsx)(fe, { size: 14 }),
                    (0, X.jsxs)(`select`, {
                      value: l ? `near` : `far`,
                      onChange: (e) => u(e.target.value === `near`),
                      "aria-label": `並び順`,
                      children: [
                        (0, X.jsx)(`option`, {
                          value: `near`,
                          children: `近い順`,
                        }),
                        (0, X.jsx)(`option`, {
                          value: `far`,
                          children: `遠い順`,
                        }),
                      ],
                    }),
                    (0, X.jsx)(Se, { size: 12 }),
                  ],
                }),
              ],
            }),
          ],
        }),
        (0, X.jsxs)(`div`, {
          className: `results-context`,
          "data-error": !o && !!y,
          children: [
            !o &&
              (0, X.jsxs)(`div`, {
                className: `result-source`,
                "data-source": f,
                "data-state": g ? `pending` : y ? `error` : `ready`,
                children: [
                  g
                    ? (0, X.jsx)(Ie, {
                        className: `spin`,
                        size: 15,
                        "aria-hidden": `true`,
                      })
                    : y
                      ? (0, X.jsx)(et, { size: 15, "aria-hidden": `true` })
                      : (0, X.jsx)(`span`, { className: `source-dot` }),
                  (0, X.jsxs)(`div`, {
                    className: `source-copy`,
                    role: `status`,
                    children: [
                      (g || y || !w) && (0, X.jsx)(`strong`, { children: ue }),
                      w &&
                        (0, X.jsxs)(`span`, {
                          children: [
                            w,
                            (f === `live` || f === `dataset`) && _ && m
                              ? ` · 保存 ${Qt.format(m)}`
                              : ``,
                          ],
                        }),
                      ne &&
                        (0, X.jsx)(`small`, {
                          children: `収集済みの範囲を表示`,
                        }),
                      y && (0, X.jsx)(`small`, { children: y }),
                      y &&
                        oe &&
                        (0, X.jsx)(`small`, {
                          children: `少し待つと再試行できます。`,
                        }),
                    ],
                  }),
                  y &&
                    (0, X.jsxs)(`button`, {
                      disabled: oe,
                      onClick: re,
                      children: [
                        (0, X.jsx)(W, { size: 14, "aria-hidden": `true` }),
                        ` 再試行`,
                      ],
                    }),
                ],
              }),
            (e === `toilet` || e === `convenience`) &&
              (0, X.jsxs)(`button`, {
                className: `public-filter`,
                "aria-pressed": n,
                onClick: r,
                children: [
                  (0, X.jsx)(Ee, { size: 16, "aria-hidden": `true` }),
                  ` 一般利用可のみ`,
                ],
              }),
          ],
        }),
        ce
          ? (0, X.jsx)(`ul`, {
              className: `result-list`,
              children: i.slice(0, x).map(({ facility, distance }) =>
                (0, X.jsx)(SpotResultRow, { facility, distance, category: v(facility, e),
                  saved: a.has(facility.id), onOpen: d, onSave: c }, facility.id)),
            })
          : le
            ? (0, X.jsx)(`div`, {
                className: `result-skeleton`,
                "aria-hidden": `true`,
                children: [0, 1, 2].map((e) =>
                  (0, X.jsxs)(
                    `span`,
                    {
                      children: [
                        (0, X.jsx)(`i`, {}),
                        (0, X.jsx)(`b`, {}),
                        (0, X.jsx)(`em`, {}),
                      ],
                    },
                    e,
                  ),
                ),
              })
            : (0, X.jsxs)(`div`, {
                className: `empty-state`,
                children: [
                  o
                    ? (0, X.jsx)(_e, { size: 26 })
                    : (0, X.jsx)(ke, { size: 26 }),
                  (0, X.jsx)(`strong`, {
                    children: o
                      ? `該当するお気に入りがありません`
                      : T
                        ? `この条件の結果を確認できません`
                        : ne
                          ? `収集済みの範囲に該当施設がありません`
                          : `該当するスポットが見つかりません`,
                  }),
                  (0, X.jsx)(`p`, {
                    children: o
                      ? `スポットのしおりアイコンから追加できます。`
                      : T
                        ? `通信が回復したら再試行できます。`
                        : n
                          ? `一般利用可と記載された施設が見つかりません。条件を外すと、利用可否不明の施設も表示されます。`
                          : `検索範囲やカテゴリを変更できます。`,
                  }),
                ],
              }),
        i.length > x &&
          (0, X.jsxs)(`button`, {
            className: `subtle-button more-results`,
            onClick: ie,
            children: [`さらに表示 `, (0, X.jsx)(Se, { size: 15 })],
          }),
        ee &&
          !o &&
          (0, X.jsx)(`p`, {
            className: `results-note`,
            children: `取得上限に達しました。表示範囲を狭めると結果を絞り込めます。`,
          }),
      ],
    }),
  });
}
var tn = { new: Re, photo: ye, correction: k, confirm: Ee },
  nn = new Intl.DateTimeFormat(`ja-JP`, { dateStyle: `medium` }),
  rn = [`利用できなかった`, `閉鎖・撤去`, `場所が違う`, `利用条件が違う`];
function an({ title: e, description: t }) {
  return (0, X.jsxs)(`div`, {
    className: `panel-title`,
    children: [
      (0, X.jsx)(`h1`, { children: e }),
      t && (0, X.jsx)(`p`, { children: t }),
    ],
  });
}
function on({
  facility: e,
  category: t,
  distance: n,
  favorite: r,
  onFavorite: i,
  onBack: a,
  onContribute: o,
  contributions: s,
}) {
  let { tags: c } = e,
    l = [
      c[`addr:full`] ||
        [c[`addr:street`], c[`addr:housenumber`]].filter(Boolean).join(` `),
      c.level && `フロア ${c.level}`,
    ]
      .filter(Boolean)
      .join(` · `),
    u = te(e, t),
    d = S(e, t),
    f = y(e, t),
    p = e.categories.map((e) => C[e].label).join(` · `),
    m = e.source === `gsi`,
    g = m ? `国土地理院・市町村` : `OpenStreetMap`,
    ee = e.sourceUrl ?? `https://www.openstreetmap.org/${e.id}`,
    v = s.filter((t) => _(e, t.facilityId)),
    b = v.find((e) => e.photo)?.photo,
    re = v.find((e) => e.action === `confirm`),
    x = (0, J.useRef)(null);
  (0, J.useEffect)(() => {
    x.current?.focus({ preventScroll: !0 });
  }, [e.id]);
  let [ie, ae] = (0, J.useState)(``);
  return (
    (0, J.useEffect)(() => {
      if (!b) {
        ae(``);
        return;
      }
      let e = URL.createObjectURL(b);
      return (ae(e), () => URL.revokeObjectURL(e));
    }, [b]),
    (0, X.jsxs)(`div`, {
      className: `secondary-panel facility-panel`,
      children: [
        (0, X.jsxs)(`div`, {
          className: `facility-topline`,
          children: [
            (0, X.jsxs)(`button`, {
              className: `text-button back-button`,
              onClick: a,
              children: [(0, X.jsx)(E, { size: 17 }), ` 検索結果へ`],
            }),
            (0, X.jsx)(`button`, {
              className: `small-button icon-button`,
              "aria-label": r ? `お気に入りから削除` : `お気に入りに追加`,
              "aria-pressed": r,
              onClick: i,
              children: (0, X.jsx)(_e, {
                size: 19,
                fill: r ? `currentColor` : `none`,
              }),
            }),
          ],
        }),
        (0, X.jsxs)(`div`, {
          className: `facility-heading`,
          children: [
            (0, X.jsx)(Xt, { category: t, size: 26 }),
            (0, X.jsxs)(`div`, {
              children: [
                p !== e.name && (0, X.jsx)(`p`, { children: p }),
                (0, X.jsx)(`h1`, { ref: x, tabIndex: -1, children: e.name }),
                (0, X.jsxs)(`div`, {
                  className: `facility-distance`,
                  children: [
                    (0, X.jsx)(He, { size: 15, "aria-hidden": `true` }),
                    ` 検索地点から直線 `,
                    (0, X.jsx)(`strong`, { children: h(n) }),
                  ],
                }),
              ],
            }),
          ],
        }),
        (0, X.jsxs)(`dl`, {
          className: `facility-overview`,
          children: [
            (0, X.jsxs)(`div`, {
              children: [
                (0, X.jsxs)(`dt`, {
                  children: [
                    (0, X.jsx)(K, { size: 15, "aria-hidden": `true` }),
                    ` 利用条件`,
                  ],
                }),
                (0, X.jsx)(`dd`, { children: (0, X.jsx)(Zt, { access: u }) }),
              ],
            }),
            (0, X.jsxs)(`div`, {
              children: [
                (0, X.jsxs)(`dt`, {
                  children: [
                    (0, X.jsx)(Me, { size: 15, "aria-hidden": `true` }),
                    ` 営業時間`,
                  ],
                }),
                (0, X.jsx)(`dd`, { children: d ?? `不明` }),
              ],
            }),
            (0, X.jsxs)(`div`, {
              children: [
                (0, X.jsxs)(`dt`, {
                  children: [
                    (0, X.jsx)(Ve, { size: 15, "aria-hidden": `true` }),
                    ` 車いす対応`,
                  ],
                }),
                (0, X.jsx)(`dd`, { children: f ?? `不明` }),
              ],
            }),
          ],
        }),
        (0, X.jsxs)(`dl`, {
          className: `facility-spec`,
          children: [
            u.conditions &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `利用条件の記載` }),
                  (0, X.jsx)(`dd`, { children: u.conditions }),
                ],
              }),
            (0, X.jsxs)(`div`, {
              children: [
                (0, X.jsx)(`dt`, { children: `料金` }),
                (0, X.jsx)(`dd`, { children: ne(e, t) }),
              ],
            }),
            t === `convenience` &&
              c.opening_hours &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `店舗の営業時間` }),
                  (0, X.jsx)(`dd`, {
                    children:
                      c.opening_hours === `24/7`
                        ? `24時間（OSM記載）`
                        : c.opening_hours,
                  }),
                ],
              }),
            l &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `場所` }),
                  (0, X.jsx)(`dd`, { children: l }),
                ],
              }),
            e.prefecture &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `都道府県` }),
                  (0, X.jsx)(`dd`, { children: e.prefecture }),
                ],
              }),
            c.designation &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `指定区分` }),
                  (0, X.jsx)(`dd`, { children: c.designation }),
                ],
              }),
            c.hazards &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `対象災害` }),
                  (0, X.jsx)(`dd`, { children: c.hazards }),
                ],
              }),
            e.paymentMethods &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `決済の記載` }),
                  (0, X.jsx)(`dd`, {
                    children: Object.entries(e.paymentMethods)
                      .map(([e, t]) => `${e} ${t}`)
                      .join(`・`),
                  }),
                ],
              }),
            c.operator &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `管理者` }),
                  (0, X.jsx)(`dd`, { children: c.operator }),
                ],
              }),
            c.capacity &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `収容台数` }),
                  (0, X.jsx)(`dd`, { children: c.capacity }),
                ],
              }),
            c.charge &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `料金の記載` }),
                  (0, X.jsx)(`dd`, { children: c.charge }),
                ],
              }),
            e.categories.includes(`charging`) &&
              (0, X.jsxs)(`div`, {
                children: [
                  (0, X.jsx)(`dt`, { children: `充電の種類` }),
                  (0, X.jsx)(`dd`, {
                    children:
                      c.amenity === `charging_station`
                        ? `電動車両用（OSM分類）`
                        : `携帯機器用（OSM記載）`,
                  }),
                ],
              }),
          ],
        }),
        (0, X.jsxs)(`div`, {
          className: `facility-provenance`,
          children: [
            (0, X.jsxs)(`div`, {
              children: [
                (0, X.jsx)(`span`, { children: `情報源` }),
                (0, X.jsx)(`strong`, { children: g }),
                (0, X.jsx)(`small`, {
                  children: e.sourceDate
                    ? `元データの日付 ${e.sourceDate}`
                    : `元データの日付は不明`,
                }),
                e.collectedAt &&
                  (0, X.jsxs)(`small`, {
                    children: [`Spot取得日 `, e.collectedAt.slice(0, 10)],
                  }),
                e.license && (0, X.jsx)(`small`, { children: e.license }),
              ],
            }),
            (0, X.jsxs)(`div`, {
              children: [
                (0, X.jsx)(`span`, { children: `現地での存在確認` }),
                (0, X.jsx)(`strong`, {
                  children: re ? `端末で確認済み` : `未確認`,
                }),
                (0, X.jsx)(`small`, {
                  children: re
                    ? nn.format(re.date)
                    : `営業・利用状況は現地で確認`,
                }),
              ],
            }),
          ],
        }),
        m &&
          (0, X.jsx)(`p`, {
            className: `results-note`,
            children: `指定緊急避難場所は災害種別ごとの指定です。指定避難所とは区分が異なります。掲載情報は随時更新されます。最新の指定や開設状況は当該市町村に確認してください。`,
          }),
        ie &&
          (0, X.jsxs)(`figure`, {
            className: `local-photo`,
            children: [
              (0, X.jsx)(`img`, {
                src: ie,
                alt: `${e.name}の端末内の投稿写真`,
              }),
              (0, X.jsx)(`figcaption`, {
                children: `自分が追加した写真 · この端末のみ`,
              }),
            ],
          }),
        (0, X.jsxs)(`section`, {
          className: `detail-contribute`,
          children: [
            (0, X.jsx)(`h2`, { children: `情報を追加する` }),
            (0, X.jsx)(`div`, {
              className: `detail-actions`,
              children: [`correction`, `photo`, `confirm`].map((e) => {
                let t = tn[e],
                  n = v.some((t) => t.action === e);
                return (0, X.jsxs)(
                  `button`,
                  {
                    className: `subtle-button`,
                    onClick: () => o(e),
                    disabled: n,
                    children: [
                      n
                        ? (0, X.jsx)(xe, { size: 16 })
                        : (0, X.jsx)(t, { size: 16 }),
                      ` `,
                      Z[e].label,
                    ],
                  },
                  e,
                );
              }),
            }),
          ],
        }),
        (0, X.jsxs)(`a`, {
          className: `source-link`,
          href: ee,
          target: `_blank`,
          rel: `noreferrer`,
          children: [g, `の元データ `, (0, X.jsx)(j, { size: 13 })],
        }),
      ],
    })
  );
}
function sn({ facility: e }) {
  let t = `${e.lat},${e.lng}`;
  return (0, X.jsxs)(`div`, {
    className: `directions`,
    role: `group`,
    "aria-label": `経路案内`,
    children: [
      (0, X.jsxs)(`a`, {
        className: `primary-button`,
        href: `https://maps.apple.com/?daddr=${t}`,
        target: `_blank`,
        rel: `noreferrer`,
        "aria-label": `Appleマップで経路案内`,
        children: [
          (0, X.jsx)(z, { size: 17, "aria-hidden": `true` }),
          (0, X.jsxs)(`span`, {
            children: [
              `経路案内`,
              (0, X.jsx)(`small`, { children: `Appleマップ` }),
            ],
          }),
          (0, X.jsx)(he, { size: 14, "aria-hidden": `true` }),
        ],
      }),
      (0, X.jsxs)(`a`, {
        className: `subtle-button`,
        href: `https://www.google.com/maps/dir/?api=1&destination=${t}`,
        target: `_blank`,
        rel: `noreferrer`,
        "aria-label": `Google Mapsで経路案内`,
        children: [
          (0, X.jsx)(`span`, { children: `Google Maps` }),
          (0, X.jsx)(he, { size: 14, "aria-hidden": `true` }),
        ],
      }),
    ],
  });
}
function cn({
  placement: e,
  picking: t,
  onPick: n,
  onUseCenter: r,
  onSubmit: i,
}) {
  let [a, o] = (0, J.useState)(`toilet`),
    [s, c] = (0, J.useState)(!1),
    [u, d] = (0, J.useState)(``);
  async function f(t) {
    if ((t.preventDefault(), !e || s)) return;
    let n = new FormData(t.currentTarget),
      r = String(n.get(`name`) ?? ``).trim();
    if (!r) d(`施設名を入力してください。`);
    else {
      (d(``), c(!0));
      try {
        await i({
          id: crypto.randomUUID(),
          action: `new`,
          name: r,
          date: Date.now(),
          notes: String(n.get(`notes`) ?? ``).trim(),
          site: { ...e, category: a },
        });
      } catch (e) {
        d(e instanceof Error ? e.message : `投稿を保存できませんでした。`);
      } finally {
        c(!1);
      }
    }
  }
  return (0, X.jsxs)(`div`, {
    className: `secondary-panel`,
    children: [
      (0, X.jsx)(an, {
        title: `新規スポットを投稿`,
        description: `見つけた生活インフラの情報を記録できます。`,
      }),
      (0, X.jsxs)(`div`, {
        className: `contribution-banner`,
        children: [
          (0, X.jsx)(Re, { size: 22 }),
          (0, X.jsxs)(`div`, {
            children: [
              (0, X.jsx)(`strong`, { children: `新規施設登録` }),
              (0, X.jsx)(`span`, {
                children: `端末内に未確認の情報として保存`,
              }),
            ],
          }),
          (0, X.jsx)(`b`, { children: `+20 pt` }),
        ],
      }),
      (0, X.jsxs)(`form`, {
        className: `app-form`,
        onSubmit: f,
        children: [
          (0, X.jsxs)(`label`, {
            children: [
              `施設名`,
              (0, X.jsx)(`input`, {
                name: `name`,
                type: `text`,
                maxLength: 80,
                placeholder: `施設に表示された名前`,
                required: !0,
              }),
            ],
          }),
          (0, X.jsxs)(`div`, {
            className: `form-field`,
            children: [
              (0, X.jsx)(`label`, {
                htmlFor: `submission-category`,
                children: `カテゴリ`,
              }),
              (0, X.jsx)(`select`, {
                id: `submission-category`,
                value: a,
                onChange: (e) => o(e.target.value),
                children: ee.map((e) =>
                  (0, X.jsx)(`option`, { value: e, children: C[e].label }, e),
                ),
              }),
            ],
          }),
          (0, X.jsxs)(`fieldset`, {
            className: `placement-box`,
            children: [
              (0, X.jsx)(`legend`, { children: `施設の位置` }),
              (0, X.jsxs)(`button`, {
                className: `subtle-button`,
                type: `button`,
                onClick: n,
                "aria-pressed": t,
                children: [
                  (0, X.jsx)(l, { size: 17 }),
                  ` 地図をタップして指定`,
                ],
              }),
              (0, X.jsxs)(`button`, {
                className: `subtle-button`,
                type: `button`,
                onClick: r,
                children: [(0, X.jsx)(Pe, { size: 17 }), ` 地図の中心を使う`],
              }),
              (0, X.jsx)(`output`, {
                "aria-live": `polite`,
                children: e
                  ? `緯度 ${e.lat.toFixed(5)} · 経度 ${e.lng.toFixed(5)}`
                  : `地図上で施設の場所を指定してください。`,
              }),
            ],
          }),
          (0, X.jsxs)(`label`, {
            children: [
              `補足 `,
              (0, X.jsx)(`small`, { children: `任意` }),
              (0, X.jsx)(`textarea`, {
                name: `notes`,
                maxLength: 400,
                rows: 3,
                placeholder: `目印、階数、利用条件など`,
              }),
            ],
          }),
          (0, X.jsx)(`p`, {
            className: `form-help`,
            children: `施設情報を入力してください。個人名や住所などの個人情報は入力しないでください。`,
          }),
          u &&
            (0, X.jsx)(`p`, {
              className: `form-error`,
              role: `alert`,
              children: u,
            }),
          (0, X.jsxs)(`button`, {
            className: `primary-button`,
            type: `submit`,
            disabled: !e || s,
            children: [
              (0, X.jsx)(x, { size: 17 }),
              ` `,
              s ? `保存中` : `スポットを保存`,
            ],
          }),
        ],
      }),
    ],
  });
}
function ln({ action: e, facility: t, onClose: n, onSubmit: r }) {
  let [i, a] = (0, J.useState)(!1),
    [o, s] = (0, J.useState)(``),
    c = Z[e],
    l = tn[e];
  async function u(o) {
    if ((o.preventDefault(), i)) return;
    let c = new FormData(o.currentTarget),
      l = [
        String(c.get(`reason`) ?? ``),
        String(c.get(`notes`) ?? ``).trim(),
      ].filter(Boolean).join(`
`);
    if (e === `correction` && !l)
      s(`修正の種類を選ぶか、内容を入力してください。`);
    else {
      (a(!0), s(``));
      try {
        let i = c.get(`photo`),
          a = e === `photo` && i instanceof File ? await At(i) : void 0;
        (await r({
          id: crypto.randomUUID(),
          facilityId: t.id,
          action: e,
          name: t.name,
          date: Date.now(),
          notes: l,
          photo: a,
        }),
          n());
      } catch (e) {
        s(e instanceof Error ? e.message : `投稿を保存できませんでした。`);
      } finally {
        a(!1);
      }
    }
  }
  return (0, X.jsxs)(oe, {
    title: c.label,
    onClose: n,
    children: [
      (0, X.jsxs)(`div`, {
        className: `contribution-banner`,
        children: [
          (0, X.jsx)(l, { size: 21 }),
          (0, X.jsxs)(`div`, {
            children: [
              (0, X.jsx)(`strong`, { children: t.name }),
              (0, X.jsx)(`span`, { children: `端末内に保存` }),
            ],
          }),
          (0, X.jsxs)(`b`, { children: [`+`, c.points, ` pt`] }),
        ],
      }),
      (0, X.jsxs)(`form`, {
        className: `app-form`,
        onSubmit: u,
        children: [
          e === `correction` &&
            (0, X.jsxs)(X.Fragment, {
              children: [
                (0, X.jsxs)(`fieldset`, {
                  className: `report-options`,
                  children: [
                    (0, X.jsx)(`legend`, { children: `修正の種類` }),
                    rn.map((e) =>
                      (0, X.jsxs)(
                        `label`,
                        {
                          children: [
                            (0, X.jsx)(`input`, {
                              type: `radio`,
                              name: `reason`,
                              value: e,
                            }),
                            ` `,
                            e,
                          ],
                        },
                        e,
                      ),
                    ),
                  ],
                }),
                (0, X.jsxs)(`label`, {
                  children: [
                    `修正したい内容`,
                    (0, X.jsx)(`textarea`, {
                      maxLength: 380,
                      name: `notes`,
                      rows: 3,
                      placeholder: `正しい情報や確認方法`,
                    }),
                  ],
                }),
              ],
            }),
          e === `photo` &&
            (0, X.jsxs)(X.Fragment, {
              children: [
                (0, X.jsxs)(`label`, {
                  children: [
                    (0, X.jsx)(N, { size: 16 }),
                    ` 施設の写真`,
                    (0, X.jsx)(`input`, {
                      type: `file`,
                      name: `photo`,
                      accept: `image/jpeg,image/png,image/webp,image/heic,image/heif`,
                      required: !0,
                    }),
                  ],
                }),
                (0, X.jsx)(`p`, {
                  className: `form-help`,
                  children: `12 MBまで。人物や車のナンバーが写っていない写真を選んでください。`,
                }),
              ],
            }),
          e === `confirm` &&
            (0, X.jsxs)(`label`, {
              className: `checkbox-label`,
              children: [
                (0, X.jsx)(`input`, { type: `checkbox`, required: !0 }),
                ` この施設が現在も存在することを現地で確認しました。`,
              ],
            }),
          o &&
            (0, X.jsx)(`p`, {
              className: `form-error`,
              role: `alert`,
              children: o,
            }),
          (0, X.jsxs)(`div`, {
            className: `modal-actions`,
            children: [
              (0, X.jsx)(`button`, {
                type: `button`,
                className: `subtle-button`,
                onClick: n,
                children: `キャンセル`,
              }),
              (0, X.jsx)(`button`, {
                className: `primary-button`,
                disabled: i,
                children: i ? `保存中` : `保存する`,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function un({ contributions: e }) {
  let t = e.reduce((e, t) => e + Z[t.action].points, 0);
  return (0, X.jsxs)(`div`, {
    className: `secondary-panel points-panel`,
    children: [
      (0, X.jsx)(an, {
        title: `Spot Points`,
        description: `生活インフラの情報提供で貯まる貢献ポイント。`,
      }),
      (0, X.jsxs)(`div`, {
        className: `points-card`,
        children: [
          (0, X.jsxs)(`div`, {
            children: [
              (0, X.jsxs)(`span`, {
                children: [(0, X.jsx)(q, { size: 16 }), ` デモポイント`],
              }),
              (0, X.jsxs)(`strong`, {
                children: [
                  t.toLocaleString(`ja-JP`),
                  ` `,
                  (0, X.jsx)(`small`, { children: `pt` }),
                ],
              }),
            ],
          }),
          (0, X.jsx)(q, {
            className: `points-decoration`,
            size: 88,
            strokeWidth: 1.15,
            "aria-hidden": `true`,
          }),
        ],
      }),
      (0, X.jsx)(`p`, {
        className: `points-notice`,
        children: `デモポイントに金銭的価値はありません。換金・譲渡はできません。`,
      }),
      (0, X.jsx)(`h2`, { children: `ポイントの貯め方` }),
      (0, X.jsx)(`div`, {
        className: `point-rules`,
        children: Object.keys(Z).map((e) => {
          let t = tn[e];
          return (0, X.jsxs)(
            `div`,
            {
              children: [
                (0, X.jsx)(t, { size: 18 }),
                (0, X.jsx)(`span`, { children: Z[e].label }),
                (0, X.jsxs)(`b`, { children: [`+`, Z[e].points, ` pt`] }),
              ],
            },
            e,
          );
        }),
      }),
      (0, X.jsx)(`h2`, { children: `この端末の投稿履歴` }),
      e.length
        ? (0, X.jsx)(`ul`, {
            className: `history-list`,
            children: e.map((e) => {
              let t = (0, X.jsxs)(X.Fragment, {
                children: [
                  (0, X.jsxs)(`span`, {
                    className: `history-copy`,
                    children: [
                      (0, X.jsx)(`strong`, { children: e.name }),
                      (0, X.jsxs)(`span`, {
                        children: [
                          Z[e.action].label,
                          ` · `,
                          nn.format(e.date),
                          ` · 未確認`,
                        ],
                      }),
                    ],
                  }),
                  (0, X.jsxs)(`b`, {
                    children: [`+`, Z[e.action].points, ` pt`],
                  }),
                ],
              });
              return (0, X.jsx)(
                `li`,
                {
                  children:
                    e.site || e.notes
                      ? (0, X.jsxs)(`details`, {
                          children: [
                            (0, X.jsxs)(`summary`, {
                              children: [t, (0, X.jsx)(Se, { size: 14 })],
                            }),
                            (0, X.jsxs)(`div`, {
                              className: `history-details`,
                              children: [
                                e.site &&
                                  (0, X.jsxs)(`p`, {
                                    children: [
                                      C[e.site.category].label,
                                      ` · `,
                                      e.site.lat.toFixed(5),
                                      `, `,
                                      e.site.lng.toFixed(5),
                                    ],
                                  }),
                                e.notes &&
                                  (0, X.jsx)(`p`, { children: e.notes }),
                              ],
                            }),
                          ],
                        })
                      : (0, X.jsx)(`div`, {
                          className: `history-summary`,
                          children: t,
                        }),
                },
                e.id,
              );
            }),
          })
        : (0, X.jsx)(`p`, {
            className: `empty-history`,
            children: `投稿履歴はまだありません。`,
          }),
    ],
  });
}
function dn({
  preference: e,
  onTheme: t,
  install: n,
  onInstall: i,
  clearData: a,
}) {
  return (0, X.jsxs)(`div`, {
    className: `secondary-panel settings-panel`,
    children: [
      (0, X.jsx)(an, { title: `設定` }),
      (0, X.jsxs)(`section`, {
        className: `settings-section`,
        children: [
          (0, X.jsx)(`h2`, { children: `画面表示` }),
          (0, X.jsx)(`div`, {
            className: `theme-options`,
            role: `group`,
            "aria-label": `テーマ`,
            children: [
              { id: `system`, name: `端末設定`, Icon: L },
              { id: `light`, name: `ライト`, Icon: d },
              { id: `dark`, name: `ダーク`, Icon: r },
            ].map(({ id: n, name: r, Icon: i }) =>
              (0, X.jsxs)(
                `button`,
                {
                  className: `subtle-button`,
                  "aria-pressed": e === n,
                  onClick: () => t(n),
                  children: [(0, X.jsx)(i, { size: 17 }), ` `, r],
                },
                n,
              ),
            ),
          }),
        ],
      }),
      (0, X.jsxs)(`section`, {
        className: `settings-section`,
        children: [
          (0, X.jsxs)(`h2`, {
            children: [(0, X.jsx)(K, { size: 19 }), ` 位置情報とプライバシー`],
          }),
          (0, X.jsx)(`p`, {
            children: `現在地を選び許可したときに、一度だけ位置情報を取得します。位置履歴の保存、バックグラウンド取得、位置情報の販売、実データの分析収集は行いません。`,
          }),
          (0, X.jsx)(`p`, {
            children: `収集済み地域では約10 km四方に分けた施設データを読み込み、距離の計算は端末内で行います。それ以外の地域ではOverpass APIに約100 m単位に丸めた検索エリアを送ります。地図の表示範囲に応じて、OpenFreeMapと、航空写真を選んだときは国土地理院のタイルを取得します。`,
          }),
          (0, X.jsx)(`p`, {
            children: `経路案内を開いた場合、選んだ地図サービスには施設の座標を渡します。施設名の入力やカテゴリの絞り込みは端末内で処理します。`,
          }),
          (0, X.jsx)(`p`, {
            children: `お気に入り、投稿、デモポイントはこの端末のブラウザに保存されます。`,
          }),
          (0, X.jsx)(`button`, {
            className: `subtle-button danger-button`,
            onClick: a,
            children: `端末内の投稿とお気に入りを消去`,
          }),
        ],
      }),
      (0, X.jsxs)(`section`, {
        className: `settings-section`,
        children: [
          (0, X.jsxs)(`h2`, {
            children: [(0, X.jsx)(f, { size: 18 }), ` Spotをホーム画面に追加`],
          }),
          n
            ? (0, X.jsxs)(`button`, {
                className: `subtle-button`,
                onClick: i,
                children: [
                  (0, X.jsx)(f, { size: 16 }),
                  ` アプリをインストール`,
                ],
              })
            : (0, X.jsx)(`p`, {
                children: `iOSのSafariでは共有メニューから「ホーム画面に追加」を選択します。対応するAndroid・PCブラウザではブラウザメニューから追加できます。`,
              }),
        ],
      }),
      (0, X.jsxs)(`section`, {
        className: `settings-section`,
        children: [
          (0, X.jsx)(`h2`, { children: `Spot Experience Revolution` }),
          (0, X.jsx)(`p`, { children: `TacCityPark · 完全無料` }),
          (0, X.jsxs)(`a`, {
            className: `source-link`,
            href: `https://www.openstreetmap.org/copyright`,
            target: `_blank`,
            rel: `noreferrer`,
            children: [
              `地図・施設データの帰属とライセンス `,
              (0, X.jsx)(j, { size: 13 }),
            ],
          }),
          (0, X.jsx)(`p`, {
            children: (0, X.jsx)(`a`, {
              className: `source-link`,
              href: `/Today-public-candidate/spot/analytics/`,
              children: `Spot Analytics`,
            }),
          }),
          (0, X.jsx)(`p`, {
            children: (0, X.jsx)(`a`, {
              className: `source-link`,
              href: `/Today-public-candidate/today/`,
              children: `Todayを開く`,
            }),
          }),
          (0, X.jsx)(`p`, {
            children: (0, X.jsx)(`a`, {
              className: `source-link`,
              href: `/Today-public-candidate/spot/data-status/`,
              children: `Spot Data Analytics`,
            }),
          }),
        ],
      }),
    ],
  });
}
var hn = [];
function gn(e, t, n, r = !1) {
  let i = Bt(e.lat),
    a = Bt(e.lng),
    o = Vt(t),
    s = (0, J.useMemo)(() => Ht(i, a, o, r), [i, a, o, r]),
    [c, l] = (0, J.useState)(),
    u = (0, J.useRef)({ lat: i, lng: a, band: o, refresh: n, waterOnly: r }),
    d = c?.key === s.key && c.refresh === n ? c : void 0,
    f = Yt.cached(s),
    p = Ft(e, t),
    m = f && Date.now() - f.fetchedAt <= 3e5;
  return (
    (0, J.useEffect)(() => {
      let e = u.current;
      u.current = { lat: i, lng: a, band: o, refresh: n, waterOnly: r };
      let t = e.refresh !== n,
        c =
          !t && e.lat === i && e.lng === a && e.band !== o && e.waterOnly === r,
        d = new AbortController(),
        f = { key: s.key, refresh: n, message: ``, retryAt: 0 },
        p = Yt.cached(s);
      if (!t && p && Date.now() - p.fetchedAt <= 3e5) {
        l(f);
        return;
      }
      let m = () => {
          Yt.search(s, d.signal, t).then(
            () => {
              d.signal.aborted || l(f);
            },
            (e) => {
              d.signal.aborted ||
                l({
                  ...f,
                  message:
                    e instanceof Error
                      ? e.message
                      : `施設を取得できませんでした。`,
                  retryAt: e instanceof Q ? e.retryAt : 0,
                });
            },
          );
        },
        h = c ? setTimeout(m, 240) : void 0;
      return (
        c || m(),
        () => {
          (clearTimeout(h), d.abort());
        }
      );
    }, [s, i, a, o, n, r]),
    {
      facilities: f?.facilities ?? p ?? hn,
      source: f ? (f.dataset ? `dataset` : `live`) : p ? `snapshot` : `none`,
      sourceDate: f?.sourceDate,
      fetchedAt: f?.fetchedAt,
      pending: !d && (!m || (c?.refresh ?? 0) !== n),
      stale: !(!f || (m && !d?.message)),
      truncated: f?.truncated ?? !1,
      partial: f?.partial ?? !1,
      error: d?.message ?? ``,
      retryAt: d?.retryAt ?? 0,
    }
  );
}
function MapUnavailable() {
  return X.jsxs('div', {
    className: 'map-error', role: 'alert',
    children: ['地図を読み込めませんでした', X.jsx('button', {
      className: 'subtle-button', onClick: () => location.reload(), children: 'ページを再読み込み',
    })],
  });
}
var _n = (0, J.lazy)(() =>
    n(
      () => import(`./MapCanvas-Cj6T0XT-.js`),
      __vite__mapDeps([0, 1, 2, 3, 4]),
    ).catch(() => ({ default: MapUnavailable })),
  ),
  $ = 28,
  vn = {
    point: { lat: 33.5671, lng: 133.5438 },
    label: `高知駅周辺`,
    kind: `default`,
  },
  yn = [
    { id: `map`, label: `マップ`, Icon: ze },
    { id: `search`, label: `検索`, Icon: Ke },
    { id: `submit`, label: `投稿`, Icon: Oe },
    { id: `points`, label: `ポイント`, Icon: q },
    { id: `settings`, label: `設定`, Icon: Je },
  ];
function bn() {
  let { theme: e, preference: t, changePreference: n } = se(),
    [r, i] = (0, J.useState)(`map`),
    o = useSpotBottomSheet(J),
    { sheet: s, setSheet: c } = o,
    [u, d] = (0, J.useState)(null),
    [f, p] = (0, J.useState)(vn),
    [h, g] = (0, J.useState)(vn.point),
    [_, ne] = (0, J.useState)(!1),
    [y, b] = (0, J.useState)(null),
    [ae, S] = (0, J.useState)(null),
    [le, de] = (0, J.useState)(`standard`),
    [fe, pe] = (0, J.useState)(!1),
    [E, me] = (0, J.useState)(800),
    [he, ge] = (0, J.useState)(800),
    [_e, ve] = (0, J.useState)(0),
    [ye, be] = (0, J.useState)(``),
    [D, Se] = (0, J.useState)(`featured`),
    [Ce, Te] = (0, J.useState)(!1),
    [Ee, De] = (0, J.useState)(!0),
    firstPage = o.mobile ? 12 : $,
    [Oe, O] = (0, J.useState)(() => matchMedia("(max-width: 790px)").matches ? 12 : $),
    [ke, Ae] = (0, J.useState)(St),
    [k, je] = (0, J.useState)(!1),
    [Me, Ne] = (0, J.useState)(null),
    [A, j] = (0, J.useState)(!1),
    [M, N] = (0, J.useState)(null),
    [Fe, Ie] = (0, J.useState)(null),
    [P, F] = (0, J.useState)(!1),
    [Re, I] = (0, J.useState)(``),
    [ze, Be] = (0, J.useState)(null),
    L = (0, J.useRef)(null),
    mapInitialized = (0, J.useRef)(false),
    pendingCamera = (0, J.useRef)([]),
    R = (0, J.useRef)(null),
    z = (0, J.useRef)(null),
    B = (0, J.useRef)(0),
    Ve = (0, J.useRef)(null),
    V = (0, J.useRef)(0),
    H = r === `map` || r === `search`,
    U = ae?.radius === E ? ae : null,
    W = gn(f.point, E, _e, D === `water` && !k && !U),
    G = U?.point ?? f.point,
    He = U?.data.facilities ?? W.facilities,
    [showMap, startMap] = useMapStartup(J, He.length > 0 || !!W.error),
    Ue = U ? `地図の中心周辺` : f.label,
    We = w(h, G) > Math.max(65, Math.min(120, E / 8)),
    Ge = (0, J.useMemo)(
      () =>
        o.mobile
          ? {
              bottom: Math.round(o.height + o.navHeight + 6),
              top: Math.round(o.toolbarBottom),
            }
          : { left: o.desktopPadding, top: 65, bottom: 28 },
      [o.mobile, o.height, o.desktopPadding, o.navHeight, o.toolbarBottom],
    ),
    qe = (0, J.useMemo)(() => {
      let e = new Map();
      for (let t of He) {
        e.set(t.id, t);
        for (let n of t.sourceIds ?? []) e.set(n, t);
      }
      return e;
    }, [He]),
    Je = (0, J.useMemo)(() => {
      let e = new Map();
      for (let t of ke.favorites) {
        let n = qe.get(t.id) ?? t;
        e.set(n.id, n);
      }
      return [...e.values()];
    }, [ke.favorites, qe]),
    Ye = (0, J.useMemo)(() => new Set(Je.map(({ id: e }) => e)), [Je]),
    K = u && (qe.get(u.id) ?? u),
    Xe = k ? Je : He,
    q = (0, J.useMemo)(() => T(ye), [ye]),
    hasTextSearch = q.length > 0,
    searchText = (0, J.useMemo)(
      () => hasTextSearch ? new Map(Xe.map(facility => [facility.id, ie(facility)])) : null,
      [Xe, hasTextSearch],
    ),
    Qe = (0, J.useMemo)(
      () => Xe.map(facility => ({ facility, distance: w(G, facility) })).sort(
        (a, b) => a.distance - b.distance || a.facility.id.localeCompare(b.facility.id),
      ),
      [Xe, G],
    ),
    selectResults = (0, J.useMemo)(() => createResultSelector(Qe, {
      featured: ce, publicAccess: (facility, category) => te(facility, v(facility, category)).kind === 'public',
      radius: E, favorites: k,
    }), [Qe, E, k]),
    et = (0, J.useMemo)(() => selectResults(D, Ce, q, searchText), [selectResults, D, Ce, q, searchText]),
    tt = (0, J.useMemo)(() => (Ee ? et : [...et].reverse()), [et, Ee]),
    nt = (0, J.useMemo)(() => categoryPins(et, D, v), [et, D]),
    rt = (0, J.useMemo)(() => (K ? { ...K, category: v(K, D) } : null), [K, D]);
  ((0, J.useEffect)(() => {
    if (!y || !H || A || k || u || P) return;
    if (w(y, f.point) < 25) {
      S(null);
      return;
    }
    let e = new AbortController();
    Ve.current = e;
    const area = Ht(y.lat, y.lng, E);
    if (U?.key === area.key && Date.now() - U.loadedAt < 300000) {
      if (U.point !== y) S({ ...U, point: y });
      return;
    }
    const n = window.setTimeout(() => {
      if (e.signal.aborted) return;
      vt(area, area.radius, e.signal).then(data => {
        if (e.signal.aborted) return;
        S(data ? { point: y, radius: E, key: area.key, loadedAt: Date.now(), data } : null);
        if (data) {
          O(firstPage);
          z.current?.scrollTo({ top: 0 });
        }
      }, () => {
        if (!e.signal.aborted) S(null);
      });
    }, 230);
    return () => {
      (window.clearTimeout(n), e.abort());
    };
  }, [y, f.point, E, H, u, k, P, A]),
    (0, J.useEffect)(() => {
      let e = !0;
      function t() {
        Dt()
          .then((t) => {
            e && Ae(t);
          })
          .catch(() => void 0);
      }
      return (
        t(),
        window.addEventListener(`focus`, t),
        () => {
          ((e = !1), window.removeEventListener(`focus`, t));
        }
      );
    }, []),
    (0, J.useEffect)(() => {
      function e(e) {
        (e.preventDefault(), Be(e));
      }
      function t() {
        Be(null);
      }
      return (
        window.addEventListener(`beforeinstallprompt`, e),
        window.addEventListener(`appinstalled`, t),
        () => {
          (window.removeEventListener(`beforeinstallprompt`, e),
            window.removeEventListener(`appinstalled`, t));
        }
      );
    }, []),
    (0, J.useEffect)(() => {
      if (!Re) return;
      let e = window.setTimeout(() => I(``), 5500);
      return () => window.clearTimeout(e);
    }, [Re]),
    (0, J.useEffect)(() => {
      function e(e) {
        if (
          e.defaultPrevented ||
          e.key !== `/` ||
          e.ctrlKey ||
          e.altKey ||
          e.metaKey ||
          M ||
          Fe
        )
          return;
        let t = e.target;
        (t instanceof HTMLElement &&
          (t.closest(`input, textarea, select, [contenteditable]`) ||
            t.closest(`.maplibregl-canvas`))) ||
          (e.preventDefault(),
          i(`search`),
          d(null),
          j(!1),
          c(`expanded`),
          requestAnimationFrame(() => R.current?.focus()));
      }
      return (
        window.addEventListener(`keydown`, e),
        () => window.removeEventListener(`keydown`, e)
      );
    }, [M, Fe]),
    (0, J.useEffect)(() => {
      z.current?.scrollTo({ top: u ? 0 : V.current });
    }, [r, u]),
    (0, J.useEffect)(() => {
      let e = () => {
        document.visibilityState === `hidden` && (B.current++, F(!1));
      };
      return (
        document.addEventListener(`visibilitychange`, e),
        () => document.removeEventListener(`visibilitychange`, e)
      );
    }, []));
  function it(e) {
    ((V.current = 0),
      i(e),
      d(null),
      j(!1),
      c(e === `map` ? `peek` : `expanded`),
      e === `search` &&
        (R.current?.focus({ preventScroll: !0 }),
        document.activeElement !== R.current &&
          requestAnimationFrame(() =>
            R.current?.focus({ preventScroll: !0 }),
          )));
  }
  const cameraAction = J.useCallback((method, ...args) => {
    if (mapInitialized.current && L.current) L.current[method](...args);
    else {
      if (method === 'goTo') pendingCamera.current = [];
      if (pendingCamera.current.length < 16) pendingCamera.current.push([method, args]);
      startMap();
    }
  }, [startMap]);
  function mapDidStart() {
    mapInitialized.current = true;
    for (const [method, args] of pendingCamera.current) L.current?.[method](...args);
    pendingCamera.current = [];
  }
  const Y = J.useCallback((facility, fromMap = false) => {
    V.current = z.current?.scrollTop ?? 0;
    if (!H) i(`map`);
    R.current?.blur();
    d(facility);
    if (fromMap && o.mobile || s === `collapsed` || s === `stowed`) c(`peek`);
    cameraAction('goTo', facility, _ ? 14 : void 0);
  }, [H, o.mobile, s, c, cameraAction, _]);
  function at() {
    if (A) return;
    P && (B.current++, F(!1));
    let e = L.current?.center() ?? h;
    (b(null), S(null));
    let t = w(e, f.point) > 25;
    (t &&
      p(
        w(e, vn.point) < 35
          ? vn
          : { point: e, label: `地図の中心周辺`, kind: `map` },
      ),
      (V.current = 0),
      z.current?.scrollTo({ top: 0 }),
      d(null),
      je(!1),
      O(firstPage),
      H || i(`map`),
      s === `collapsed` && c(`peek`));
    let n = W.error || !W.fetchedAt || Date.now() - W.fetchedAt > 3e5;
    !t && n && !W.pending && ve((e) => e + 1);
  }
  function ot() {
    if (P || document.visibilityState !== `visible`) return;
    if (!navigator.geolocation || !window.isSecureContext) {
      I(`現在地の取得には、位置情報に対応したブラウザとHTTPSが必要です。`);
      return;
    }
    F(!0);
    let e = ++B.current;
    navigator.geolocation.getCurrentPosition(
      ({ coords: t }) => {
        if (e !== B.current || document.visibilityState !== `visible`) return;
        F(!1);
        let n = { lat: t.latitude, lng: t.longitude };
        ue(n)
          ? (b(null),
            S(null),
            p({ point: n, label: `現在地周辺`, kind: `geo` }),
            g(n),
            d(null),
            Ie(null),
            je(!1),
            i(`map`),
            j(!1),
            c(`peek`),
            cameraAction('goTo',
              n,
              matchMedia(`(max-width: 790px)`).matches ? 13.72 : 14.55,
            ),
            t.accuracy > 400 &&
              I(`現在地の精度が低いため、施設までの距離は目安です。`))
          : I(`有効な現在地を取得できませんでした。`);
      },
      (t) => {
        e === B.current &&
          (F(!1),
          I(
            t.code === 1
              ? `位置情報が許可されていません。地図を動かして「このエリアを検索」を使えます。`
              : `現在地を取得できませんでした。地図を動かして「このエリアを検索」を使えます。`,
          ));
      },
      { enableHighAccuracy: !0, maximumAge: 0, timeout: 13e3 },
    );
  }
  const st = J.useCallback(async (e) => {
    try {
      let t = await Ot((t) => ({
        ...t,
        favorites: t.favorites.some((t) => m(t, e))
          ? t.favorites.filter((t) => !m(t, e))
          : [e, ...t.favorites],
      }));
      (Ae(t),
        I(
          t.favorites.some((t) => m(t, e))
            ? `お気に入りに追加しました。`
            : `お気に入りから削除しました。`,
        ));
    } catch {
      I(`この端末にお気に入りを保存できませんでした。`);
    }
  }, []);
  async function ct(e) {
    let t = await Ot((t) => kt(t, e, [...He, ...savedTokyoFacilities(), ...t.favorites]));
    (Ae(t),
      I(`この端末に保存しました。+${Z[e.action].points} デモpt`),
      e.action === `new` && (Ne(null), it(`points`)));
  }
  async function lt() {
    N(null);
    try {
      let e = await Ot(() => St);
      (Ae(e), I(`端末内の投稿とお気に入りを消去しました。`));
    } catch {
      I(`端末内のデータを消去できませんでした。`);
    }
  }
  function ut(e) {
    (Ne(e), j(!1), c(`expanded`));
  }
  function dt(e) {
    if (e !== D) deviceMeasure?.categoryStart(e, performance.now());
    R.current?.blur();
    (Se(e),
      d(null),
      (V.current = 0),
      s === `collapsed` && c(`peek`),
      e !== `toilet` && e !== `convenience` && Te(!1),
      O(firstPage),
      z.current?.scrollTo({ top: 0 }));
  }
  return (0, X.jsxs)(`div`, {
    className: `app-shell experience`,
    children: [
      (0, X.jsxs)(`main`, {
        ref: o.workbench,
        className: `workbench sheet-${s}`,
        "data-tab": r,
        style: o.height
          ? {
              "--sheet-height": `${o.height}px`,
              "--map-center-offset": `${Ge.top - Ge.bottom}px`,
            }
          : void 0,
        children: [
          (0, X.jsx)(yt, {
            query: ye,
            onQuery: (e) => {
              (be(e), O(firstPage), z.current?.scrollTo({ top: 0 }));
            },
            inputRef: R,
            onFocus: () => {
              ((!H || u) && (d(null), i(`search`), j(!1)),
                [`collapsed`, `stowed`].includes(s) && c(`peek`));
            },
            filter: D,
            onFilter: dt,
            onCategoryPicker: () => N(`categories`),
            radius: E,
            onRadiusPicker: () => {
              (ge(E), N(`radius`));
            },
            showCategories: H,
            theme: e,
            onToggleTheme: () => n(e === `light` ? `dark` : `light`),
          }),
          (0, X.jsxs)(`aside`, {
            className: `sidebar`,
            "aria-label": K ? `施設の詳細` : `操作パネル`,
            "data-detail": !!K,
            children: [
              (0, X.jsxs)(`button`, {
                className: `sheet-handle`,
                "aria-label": s === `stowed` ? `操作パネルを開く` : `操作パネルの高さを変更`,
                "aria-controls": `operation-panel`,
                "aria-expanded": s === `peek` || s === `expanded`,
                onPointerDown: o.press,
                onPointerMove: o.move,
                onPointerUp: o.release,
                onPointerCancel: o.resetDrag,
                onLostPointerCapture: o.resetDrag,
                onClick: (e) => {
                  e.detail && o.suppressClick.current
                    ? (o.suppressClick.current = !1)
                    : o.step(s === `expanded` ? -1 : 1);
                },
                onKeyDown: (e) => {
                  e.key === `ArrowUp` || e.key === `ArrowDown`
                    ? (e.preventDefault(), o.step(e.key === `ArrowUp` ? 1 : -1))
                    : (e.key === `Home` || e.key === `End`) &&
                      (e.preventDefault(),
                      c(e.key === `Home` ? `expanded` : `stowed`));
                },
                children: [
                  (0, X.jsx)(`span`, { className: `handle-mark`, "aria-hidden": true }),
                  (0, X.jsxs)(`span`, {
                    className: `handle-summary`,
                    children: [
                      (0, X.jsx)(`span`, {
                        children: A
                          ? `位置を指定中`
                          : (K?.name ??
                            (H
                              ? `近くのスポット`
                              : yn.find(({ id: e }) => e === r)?.label)),
                      }),
                      (0, X.jsx)(we, { size: 17 }),
                    ],
                  }),
                ],
              }),
              (0, X.jsxs)(`div`, {
                className: `panel-scroll`,
                id: `operation-panel`,
                ref: z,
                inert: o.mobile && (s === `stowed` || s === `collapsed`),
                children: [
                  H &&
                    (K
                      ? (0, X.jsx)(on, {
                          facility: K,
                          category: v(K, D),
                          distance: w(G, K),
                          favorite: Ye.has(K.id),
                          onFavorite: () => void st(K),
                          onBack: () => {
                            (d(null),
                              requestAnimationFrame(() =>
                                document
                                  .getElementById(`spot-${K.id}`)
                                  ?.focus({ preventScroll: !0 }),
                              ));
                          },
                          onContribute: Ie,
                          contributions: ke.contributions,
                        })
                      : (0, X.jsx)(en, {
                          filter: D,
                          location: Ue,
                          publicOnly: Ce,
                          onTogglePublic: () => {
                            (Te(!Ce), O(firstPage));
                          },
                          results: tt,
                          favorites: Ye,
                          showFavorites: k,
                          onShowFavorites: () => {
                            (je(!k),
                              O(firstPage),
                              Se(k ? `featured` : `all`),
                              Te(!1),
                              be(``));
                          },
                          toggleFavorite: st,
                          closestFirst: Ee,
                          onOrder: (e) => {
                            (De(e), O(firstPage));
                          },
                          onOpen: Y,
                          error: U ? `` : W.error,
                          pending: !U && W.pending,
                          truncated: !U && W.truncated,
                          partial: U?.data.partial ?? W.partial,
                          source: U ? `dataset` : W.source,
                          stale: !U && W.stale,
                          sourceDate: U?.data.sourceDate ?? W.sourceDate,
                          fetchedAt: W.fetchedAt,
                          retryAt: W.retryAt,
                          onRetry: () => ve((e) => e + 1),
                          visibleCount: Oe,
                          loadMore: () => O((e) => e + $),
                        })),
                  r === `submit` &&
                    (0, X.jsx)(cn, {
                      placement: Me,
                      picking: A,
                      onSubmit: ct,
                      onPick: () => {
                        (j(!0), c(`collapsed`));
                      },
                      onUseCenter: () => ut(L.current?.center() ?? h),
                    }),
                  r === `points` &&
                    (0, X.jsx)(un, { contributions: ke.contributions }),
                  r === `settings` &&
                    (0, X.jsx)(dn, {
                      preference: t,
                      onTheme: n,
                      install: ze,
                      onInstall: () => {
                        ze &&
                          (Be(null),
                          ze
                            .prompt()
                            .catch(() =>
                              I(`ブラウザのメニューからアプリを追加できます。`),
                            ));
                      },
                      clearData: () => N(`clear`),
                    }),
                ],
              }),
              H && K && (0, X.jsx)(sn, { facility: K }),
            ],
          }),
          (0, X.jsxs)(`section`, {
            className: `map-stage ${A ? `is-picking` : ``}`,
            "data-mode": le,
            "aria-label": `マップ`,
            children: [
              showMap ? (0, X.jsx)(J.Suspense, {
                fallback: (0, X.jsx)(`div`, {
                  className: `map-loading`,
                  role: `status`,
                  children: `地図を読み込み中`,
                }),
                children: (0, X.jsx)(_n, {
                  ref: L,
                  onReady: mapDidStart,
                  onPinsRendered: measureDevice ? () => deviceMeasure?.pinFrame(D) : undefined,
                  onMovement: () => Ve.current?.abort(),
                  theme: e,
                  mode: le,
                  initialCenter: vn.point,
                  focus: G,
                  padding: Ge,
                  radius: E,
                  isUserCenter: f.kind === `geo` && !U,
                  location: f.kind === `geo` ? f.point : void 0,
                  pins: nt,
                  selected: rt,
                  placement: r === `submit` ? Me : null,
                  picking: A,
                  onCenter: (e, t, n, r) => {
                    (g((t) => (t.lat === e.lat && t.lng === e.lng ? t : e)),
                      ne(r < 10.5),
                      n &&
                        (r < 10.5
                          ? b(null)
                          : (w(e, f.point) > 25 || y) && b(e)));
                  },
                  onPick: ut,
                  onSelect: (e) => {
                    if (r === `submit`) return;
                    let t =
                      qe.get(e) ??
                      Je.find((t) => t.id === e) ??
                      (K?.id === e ? K : void 0);
                    t && Y(t, !0);
                  },
                }),
              }) : (0, X.jsx)('div', {
                className: 'map-loading', role: 'status', children: '地図を読み込み中',
              }),
              We &&
                !A &&
                !K &&
                H &&
                (0, X.jsx)(Pe, {
                  size: 36,
                  className: `map-target`,
                  "aria-hidden": `true`,
                }),
              (0, X.jsx)(`div`, {
                className: `map-area`,
                children: A
                  ? (0, X.jsxs)(`div`, {
                      className: `map-floating map-picking`,
                      children: [
                        (0, X.jsxs)(`span`, {
                          children: [
                            (0, X.jsx)(l, { size: 17 }),
                            ` 地図をタップして位置を指定`,
                          ],
                        }),
                        (0, X.jsx)(`button`, {
                          className: `icon-button`,
                          onClick: () => {
                            (j(!1), c(`expanded`));
                          },
                          "aria-label": `位置の指定をキャンセル`,
                          children: (0, X.jsx)(a, { size: 17 }),
                        }),
                      ],
                    })
                  : _ && H && !K
                    ? (0, X.jsxs)(`button`, {
                        className: `map-floating area-button`,
                        onClick: () => cameraAction('zoomBy', 3),
                        children: [
                          (0, X.jsx)(x, { size: 17, "aria-hidden": `true` }),
                          ` 拡大して施設を表示`,
                        ],
                      })
                    : H &&
                      !K &&
                      (We || W.error || !1) &&
                      (0, X.jsxs)(`button`, {
                        className: `map-floating area-button`,
                        "data-moved": We,
                        onClick: at,
                        disabled: !We && W.pending,
                        children: [
                          (0, X.jsx)(Ke, { size: 17, "aria-hidden": `true` }),
                          ` このエリアを検索`,
                        ],
                      }),
              }),
              (0, X.jsxs)(`div`, {
                className: `map-controls`,
                children: [
                  (0, X.jsxs)(`div`, {
                    className: `map-floating zoom-controls`,
                    role: `group`,
                    "aria-label": `地図のズーム`,
                    children: [
                      (0, X.jsx)(`button`, {
                        className: `icon-button`,
                        "aria-label": `拡大`,
                        onClick: () => cameraAction('zoomBy', 1),
                        children: (0, X.jsx)(x, { size: 22 }),
                      }),
                      (0, X.jsx)(`button`, {
                        className: `icon-button`,
                        "aria-label": `縮小`,
                        onClick: () => cameraAction('zoomBy', -1),
                        children: (0, X.jsx)(re, { size: 22 }),
                      }),
                    ],
                  }),
                  (0, X.jsx)(xt, {
                    mode: le,
                    open: fe,
                    onOpen: pe,
                    onMode: de,
                  }),
                  (0, X.jsx)(`button`, {
                    className: `map-floating location-button icon-button`,
                    onClick: ot,
                    "aria-label": `現在地を取得`,
                    title: `現在地を取得`,
                    "data-located": f.kind === `geo`,
                    "aria-busy": P,
                    disabled: P,
                    children: P
                      ? (0, X.jsx)(Le, { className: `spin`, size: 22 })
                      : (0, X.jsx)(Le, { size: 22 }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, X.jsx)(`footer`, {
        className: `bottom-bar`,
        children: (0, X.jsx)(`nav`, {
          className: `tab-bar`,
          "aria-label": `メインナビゲーション`,
          children: yn.map(({ id: e, label: t, Icon: n }) =>
            (0, X.jsxs)(
              `button`,
              {
                className: `tab-button`,
                "aria-current": r === e ? `page` : void 0,
                onClick: () => it(e),
                children: [
                  (0, X.jsx)(n, { size: 21, strokeWidth: r === e ? 2.3 : 1.8 }),
                  ` `,
                  (0, X.jsx)(`span`, { children: t }),
                ],
              },
              e,
            ),
          ),
        }),
      }),
      Re &&
        (0, X.jsxs)(`div`, {
          className: `toast`,
          role: `status`,
          children: [
            (0, X.jsx)(`span`, { children: Re }),
            (0, X.jsx)(`button`, {
              className: `icon-button`,
              onClick: () => I(``),
              "aria-label": `通知を閉じる`,
              children: (0, X.jsx)(a, { size: 16 }),
            }),
          ],
        }),
      M === `categories` &&
        (0, X.jsxs)(oe, {
          title: `カテゴリを選択`,
          onClose: () => N(null),
          children: [
            (0, X.jsxs)(`div`, {
              className: `category-picker`,
              children: [
                (0, X.jsxs)(`button`, {
                  className: `subtle-button`,
                  "aria-pressed": D === `featured`,
                  onClick: () => {
                    (dt(`featured`), N(null));
                  },
                  children: [
                    (0, X.jsx)(l, { size: 17 }),
                    (0, X.jsx)(`span`, { children: `生活設備` }),
                    D === `featured` && (0, X.jsx)(xe, { size: 15 }),
                  ],
                }),
                (0, X.jsxs)(`button`, {
                  className: `subtle-button`,
                  "aria-pressed": D === `all`,
                  onClick: () => {
                    (dt(`all`), N(null));
                  },
                  children: [
                    (0, X.jsx)(Ke, { size: 17 }),
                    (0, X.jsx)(`span`, { children: `すべて` }),
                    D === `all` && (0, X.jsx)(xe, { size: 15 }),
                  ],
                }),
                ee.map((e) =>
                  (0, X.jsxs)(
                    `button`,
                    {
                      className: `subtle-button`,
                      "aria-pressed": D === e,
                      onClick: () => {
                        (dt(e), N(null));
                      },
                      children: [
                        (0, X.jsx)(Xt, { category: e, size: 17 }),
                        (0, X.jsx)(`span`, { children: C[e].label }),
                        D === e && (0, X.jsx)(xe, { size: 15 }),
                      ],
                    },
                    e,
                  ),
                ),
              ],
            }),
            (0, X.jsx)(`div`, {
              className: `modal-actions`,
              children: (0, X.jsx)(`button`, {
                className: `subtle-button`,
                onClick: () => N(null),
                children: `閉じる`,
              }),
            }),
          ],
        }),
      M === `radius` &&
        (0, X.jsxs)(oe, {
          title: `検索範囲を変更`,
          onClose: () => N(null),
          children: [
            (0, X.jsx)($t, { radius: he, onRadius: ge }),
            (0, X.jsxs)(`div`, {
              className: `modal-actions`,
              children: [
                (0, X.jsx)(`button`, {
                  className: `subtle-button`,
                  onClick: () => N(null),
                  children: `キャンセル`,
                }),
                (0, X.jsx)(`button`, {
                  className: `primary-button`,
                  onClick: () => {
                    (me(he), O(firstPage), N(null));
                  },
                  children: `表示する`,
                }),
              ],
            }),
          ],
        }),
      M === `clear` &&
        (0, X.jsxs)(oe, {
          title: `端末内のデータを消去しますか？`,
          onClose: () => N(null),
          children: [
            (0, X.jsx)(`p`, {
              children: `このブラウザの投稿、写真、お気に入り、デモポイントが消去されます。`,
            }),
            (0, X.jsxs)(`div`, {
              className: `modal-actions`,
              children: [
                (0, X.jsx)(`button`, {
                  className: `subtle-button`,
                  onClick: () => N(null),
                  children: `キャンセル`,
                }),
                (0, X.jsx)(`button`, {
                  className: `primary-button destructive-button`,
                  onClick: () => void lt(),
                  children: `データを消去`,
                }),
              ],
            }),
          ],
        }),
      K &&
        Fe &&
        (0, X.jsx)(ln, {
          action: Fe,
          facility: K,
          onClose: () => Ie(null),
          onSubmit: ct,
        }),
    ],
  });
}
export { bn as default };
