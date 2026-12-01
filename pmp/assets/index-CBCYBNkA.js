const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./Dashboard-i-vihqS9.js","./react-vendor-n-PaGmnT.js","./rolldown-runtime-WkwZ5CU-.js","./eco2026-SLoB0GzR.js","./reference-bank-001-100-vCwAgNzp.js","./reference-bank-101-200-BOtC1wif.js","./original-bank-Dnv82Q9P.js","./store-CcEyLakU.js","./scoring-D0Pl3sw_.js","./Practice-DMCnpFs-.js","./Formats-B_hH3FYE.js","./glossary-BwjtjzL7.js","./Review-CEQkOxiS.js","./Task-DA5cXovW.js","./Flashcards-DDf5ZTjb.js","./sentence-analysis-DP8EvG5k.js","./MockPlan-L9_QKZY2.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-WkwZ5CU-.js";import{c as t,i as n,l as r,m as i,o as a,p as o,r as s,u as c}from"./react-vendor-n-PaGmnT.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var l=e(i(),1),u=o(),d=`https://www.youtube.com/watch?v=1sWpc6765AI`,f=s(),p=`learn-console-v1`;function m(){try{return JSON.parse(localStorage.getItem(p)||`{}`).lang===`en`?`en`:`vi`}catch{return`vi`}}var h=(0,l.createContext)(null);function g({children:e}){let[t,n]=(0,l.useState)(m),r=e=>{n(e);try{let t=JSON.parse(localStorage.getItem(p)||`{}`);localStorage.setItem(p,JSON.stringify({...t,lang:e}))}catch{localStorage.setItem(p,JSON.stringify({lang:e}))}};(0,l.useEffect)(()=>{document.documentElement.lang=t},[t]);let i=(0,l.useMemo)(()=>({lang:t,setLang:r,isEN:t===`en`,L:(e,n)=>t===`en`?e:n}),[t]);return(0,f.jsx)(h.Provider,{value:i,children:e})}function _(){let e=(0,l.useContext)(h);if(!e)throw Error(`useI18n must be used inside I18nProvider`);return e}var v=`modulepreload`,y=function(e,t){return new URL(e,t).href},b={},x=function(e){return e.pathname.endsWith(`.css`)},S=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},C=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=y(t,n);let r=s(t),i=x(r);return S(b,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:v,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{t.addEventListener(`load`,e),t.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${r}`)))})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},w=(0,l.lazy)(()=>C(()=>import(`./Dashboard-i-vihqS9.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url)),T=(0,l.lazy)(()=>C(()=>import(`./Practice-DMCnpFs-.js`),__vite__mapDeps([9,2,1,3,4,5,6,7,10,8,11]),import.meta.url)),E=(0,l.lazy)(()=>C(()=>import(`./Review-CEQkOxiS.js`),__vite__mapDeps([12,1,2,3,4,5,6,7,8]),import.meta.url)),D=(0,l.lazy)(()=>C(()=>import(`./Task-DA5cXovW.js`),__vite__mapDeps([13,2,1,3,4,5,6,7,10,8,11]),import.meta.url)),O=(0,l.lazy)(()=>C(()=>import(`./Flashcards-DDf5ZTjb.js`),__vite__mapDeps([14,2,1,3,4,5,6,11,15,7]),import.meta.url)),k=(0,l.lazy)(()=>C(()=>import(`./MockPlan-L9_QKZY2.js`),__vite__mapDeps([16,1,2,3,4,5,6]),import.meta.url));function A(){let[e,t]=(0,l.useState)(()=>{let e=localStorage.getItem(`site-theme`)??localStorage.getItem(`pmp-theme`);return e?e===`dark`:window.matchMedia(`(prefers-color-scheme: dark)`).matches});return(0,l.useEffect)(()=>{document.documentElement.dataset.theme=e?`dark`:`light`},[e]),(0,f.jsx)(`button`,{className:`theme-toggle`,onClick:()=>{let n=!e;t(n),localStorage.setItem(`site-theme`,n?`dark`:`light`),document.documentElement.dataset.theme=n?`dark`:`light`},"aria-label":e?`Chuyển sang giao diện sáng`:`Chuyển sang giao diện tối`,title:`Đổi sáng/tối`,children:e?`☀`:`◐`})}function j(){
  let {lang:e,setLang:n,L:i}=_();
  const otherPages = [
    ["/flashcards", "Flashcards"],
    ["/review", i("Review","Ôn tập")],
    ["/mock", "Mock 180"]
  ];
  function navLink(to, label, className = "", onClick) {
    return (0,f.jsx)(a,{
      to,end:to==="/",onClick,
      className:({isActive})=>[className,isActive?"on":""].filter(Boolean).join(" "),
      children:label
    },to);
  }
  function closeMore(details) {
    details.open = false;
    details.querySelector("summary").focus();
  }
  const overview = ["/", i("Overview","Tổng quan")];
  return (0,f.jsxs)(f.Fragment,{children:[
    (0,f.jsx)("header",{className:"top",children:(0,f.jsxs)("div",{className:"wrap",children:[
      (0,f.jsxs)(a,{to:"/",className:"brand",children:[
        (0,f.jsx)("span",{className:"brand-mark","aria-hidden":true,children:"✦"}),
        (0,f.jsxs)("span",{className:"brand-desktop",children:[
          (0,f.jsx)("b",{children:"Cert Learning"}),
          (0,f.jsx)("small",{children:"› PMP Exam Lab 2026"})
        ]}),
        (0,f.jsx)("b",{className:"brand-mobile",children:"PMP Exam Lab 2026"})
      ]}),
      (0,f.jsxs)("nav",{"aria-label":i("PMP navigation","Điều hướng PMP"),children:[
        navLink(...overview,"nav-secondary"),
        navLink("/tasks/P1","Labs"),
        navLink("/q/1",i("Practice","Luyện đề")),
        ...otherPages.map(([to,label])=>navLink(to,label,"nav-secondary")),
        (0,f.jsxs)("details",{className:"nav-more",onKeyDown:event=>{
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            closeMore(event.currentTarget);
          }
        },children:[
          (0,f.jsx)("summary",{children:i("More","Thêm")}),
          (0,f.jsx)("div",{className:"nav-more-links",children:[overview,...otherPages].map(([to,label])=>
            navLink(to,label,"",event=>closeMore(event.currentTarget.closest("details")))
          )})
        ]})
      ]}),
      (0,f.jsxs)("div",{className:"langsw",role:"group","aria-label":"Ngôn ngữ / Language",children:[
        (0,f.jsx)("button",{className:e==="vi"?"on":"",onClick:()=>n("vi"),"aria-pressed":e==="vi",children:"VI"}),
        (0,f.jsx)("button",{className:e==="en"?"on":"",onClick:()=>n("en"),"aria-pressed":e==="en",children:"EN"})
      ]}),
      (0,f.jsx)(A,{})
    ]})}),
(0,f.jsxs)(`main`,{className:`wrap`,children:[(0,f.jsx)(l.Suspense,{fallback:(0,f.jsx)(`div`,{className:`card`,children:(0,f.jsx)(`p`,{children:i(`Loading study data…`,`Đang tải dữ liệu ôn tập…`)})}),children:(0,f.jsxs)(c,{children:[(0,f.jsx)(r,{path:`/`,element:(0,f.jsx)(w,{})}),(0,f.jsx)(r,{path:`/q/:n`,element:(0,f.jsx)(T,{})}),(0,f.jsx)(r,{path:`/tasks/:id`,element:(0,f.jsx)(D,{})}),(0,f.jsx)(r,{path:`/flashcards`,element:(0,f.jsx)(O,{})}),(0,f.jsx)(r,{path:`/review`,element:(0,f.jsx)(E,{})}),(0,f.jsx)(r,{path:`/mock`,element:(0,f.jsx)(k,{})}),(0,f.jsx)(r,{path:`*`,element:(0,f.jsx)(t,{to:`/`,replace:!0})})]})}),(0,f.jsxs)(`footer`,{className:`src`,children:[i(`Sources: `,`Nguồn: `),200,` `,i(`reference questions from `,`câu tham khảo từ `),(0,f.jsx)(`a`,{href:d,target:`_blank`,rel:`noreferrer`,children:`200 Ultra Hard PMP Questions`}),` — Andrew Ramdayal / Technical Institute of America; `,300,` `,i(`original ECO 2026 questions; `,`câu nguyên bản theo ECO 2026; `),60,` `,i(`original questions in the other exam formats (case, graphic, matching, pull-down, point and click). `,`câu nguyên bản ở các dạng khác của đề thi (tình huống, biểu đồ, ghép cặp, chọn từ danh sách, bấm vào hình). `),i(`Total 560 study questions; this is not an official PMP exam.`,`Tổng 560 câu ôn tập; đây không phải đề thi PMP chính thức.`)]})]})]})}(0,u.createRoot)(document.getElementById(`root`)).render((0,f.jsx)(l.StrictMode,{children:(0,f.jsx)(n,{children:(0,f.jsx)(g,{children:(0,f.jsx)(j,{})})})}));export{d as n,_ as t};