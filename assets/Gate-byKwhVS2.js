import{c as a,r as n,j as e,L as h,A as d,S as p,b as y}from"./index-r6VMKwIB.js";/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=a("ArrowUpRight",[["path",{d:"M7 7h10v10",key:"1tivn9"}],["path",{d:"M7 17 17 7",key:"1vkiza"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=a("Calendar",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g=a("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=a("Hash",[["line",{x1:"4",x2:"20",y1:"9",y2:"9",key:"4lhtct"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15",key:"vyu0kd"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21",key:"1ggp8o"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21",key:"weycgp"}]]);function k({onUnlock:i}){const[t,r]=n.useState(""),[o,c]=n.useState(!1);function l(s){s.preventDefault(),t===p?(sessionStorage.setItem(y,"1"),i()):(c(!0),r(""))}return e.jsx("div",{className:"gate",children:e.jsxs("div",{className:"gate-card",children:[e.jsx("p",{className:"gate-kicker",children:"REPI GATHERING — TEST ENVIRONMENT"}),e.jsx("h1",{children:"レピちゃん集会"}),e.jsx("p",{children:"このサイトはテスト環境です。合言葉を入れると、中身を見ることができます。"}),e.jsxs("form",{className:"gate-form",onSubmit:l,children:[e.jsx("label",{htmlFor:"gate-password",children:"合言葉 / PASSWORD"}),e.jsx("input",{id:"gate-password",type:"password",value:t,onChange:s=>{r(s.target.value),c(!1)},placeholder:"合言葉を入力",autoComplete:"current-password",autoFocus:!0}),o&&e.jsx("p",{className:"gate-error",children:"合言葉がちがいます。もう一度ためしてください。"}),e.jsxs("button",{type:"submit",className:"btn btn-primary",style:{marginTop:"0.4rem",justifyContent:"center"},children:[e.jsx(h,{className:"icon","aria-hidden":"true"}),"サイトをひらく",e.jsx(d,{className:"icon","aria-hidden":"true"})]})]}),e.jsx("p",{className:"gate-note",children:"TEST ENVIRONMENT — NOT THE PRODUCTION SITE"})]})})}export{x as A,u as C,k as G,N as H,g as a};
