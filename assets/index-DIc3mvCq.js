var lh=Object.defineProperty;var uh=(h,i,s)=>i in h?lh(h,i,{enumerable:!0,configurable:!0,writable:!0,value:s}):h[i]=s;var v=(h,i,s)=>uh(h,typeof i!="symbol"?i+"":i,s);(function(){const i=document.createElement("link").relList;if(i&&i.supports&&i.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))o(l);new MutationObserver(l=>{for(const d of l)if(d.type==="childList")for(const p of d.addedNodes)p.tagName==="LINK"&&p.rel==="modulepreload"&&o(p)}).observe(document,{childList:!0,subtree:!0});function s(l){const d={};return l.integrity&&(d.integrity=l.integrity),l.referrerPolicy&&(d.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?d.credentials="include":l.crossOrigin==="anonymous"?d.credentials="omit":d.credentials="same-origin",d}function o(l){if(l.ep)return;l.ep=!0;const d=s(l);fetch(l.href,d)}})();var Fa={exports:{}},Cn={},Aa={exports:{}},Ye={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Fc;function ch(){if(Fc)return Ye;Fc=1;var h=Symbol.for("react.element"),i=Symbol.for("react.portal"),s=Symbol.for("react.fragment"),o=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),d=Symbol.for("react.provider"),p=Symbol.for("react.context"),M=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),f=Symbol.for("react.memo"),c=Symbol.for("react.lazy"),S=Symbol.iterator;function g(k){return k===null||typeof k!="object"?null:(k=S&&k[S]||k["@@iterator"],typeof k=="function"?k:null)}var w={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},R=Object.assign,B={};function P(k,U,Q){this.props=k,this.context=U,this.refs=B,this.updater=Q||w}P.prototype.isReactComponent={},P.prototype.setState=function(k,U){if(typeof k!="object"&&typeof k!="function"&&k!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,k,U,"setState")},P.prototype.forceUpdate=function(k){this.updater.enqueueForceUpdate(this,k,"forceUpdate")};function b(){}b.prototype=P.prototype;function A(k,U,Q){this.props=k,this.context=U,this.refs=B,this.updater=Q||w}var C=A.prototype=new b;C.constructor=A,R(C,P.prototype),C.isPureReactComponent=!0;var y=Array.isArray,T=Object.prototype.hasOwnProperty,F={current:null},I={key:!0,ref:!0,__self:!0,__source:!0};function z(k,U,Q){var te,J={},ne=null,oe=null;if(U!=null)for(te in U.ref!==void 0&&(oe=U.ref),U.key!==void 0&&(ne=""+U.key),U)T.call(U,te)&&!I.hasOwnProperty(te)&&(J[te]=U[te]);var le=arguments.length-2;if(le===1)J.children=Q;else if(1<le){for(var pe=Array(le),me=0;me<le;me++)pe[me]=arguments[me+2];J.children=pe}if(k&&k.defaultProps)for(te in le=k.defaultProps,le)J[te]===void 0&&(J[te]=le[te]);return{$$typeof:h,type:k,key:ne,ref:oe,props:J,_owner:F.current}}function N(k,U){return{$$typeof:h,type:k.type,key:U,ref:k.ref,props:k.props,_owner:k._owner}}function Y(k){return typeof k=="object"&&k!==null&&k.$$typeof===h}function K(k){var U={"=":"=0",":":"=2"};return"$"+k.replace(/[=:]/g,function(Q){return U[Q]})}var W=/\/+/g;function X(k,U){return typeof k=="object"&&k!==null&&k.key!=null?K(""+k.key):U.toString(36)}function q(k,U,Q,te,J){var ne=typeof k;(ne==="undefined"||ne==="boolean")&&(k=null);var oe=!1;if(k===null)oe=!0;else switch(ne){case"string":case"number":oe=!0;break;case"object":switch(k.$$typeof){case h:case i:oe=!0}}if(oe)return oe=k,J=J(oe),k=te===""?"."+X(oe,0):te,y(J)?(Q="",k!=null&&(Q=k.replace(W,"$&/")+"/"),q(J,U,Q,"",function(me){return me})):J!=null&&(Y(J)&&(J=N(J,Q+(!J.key||oe&&oe.key===J.key?"":(""+J.key).replace(W,"$&/")+"/")+k)),U.push(J)),1;if(oe=0,te=te===""?".":te+":",y(k))for(var le=0;le<k.length;le++){ne=k[le];var pe=te+X(ne,le);oe+=q(ne,U,Q,pe,J)}else if(pe=g(k),typeof pe=="function")for(k=pe.call(k),le=0;!(ne=k.next()).done;)ne=ne.value,pe=te+X(ne,le++),oe+=q(ne,U,Q,pe,J);else if(ne==="object")throw U=String(k),Error("Objects are not valid as a React child (found: "+(U==="[object Object]"?"object with keys {"+Object.keys(k).join(", ")+"}":U)+"). If you meant to render a collection of children, use an array instead.");return oe}function H(k,U,Q){if(k==null)return k;var te=[],J=0;return q(k,te,"","",function(ne){return U.call(Q,ne,J++)}),te}function D(k){if(k._status===-1){var U=k._result;U=U(),U.then(function(Q){(k._status===0||k._status===-1)&&(k._status=1,k._result=Q)},function(Q){(k._status===0||k._status===-1)&&(k._status=2,k._result=Q)}),k._status===-1&&(k._status=0,k._result=U)}if(k._status===1)return k._result.default;throw k._result}var V={current:null},_={transition:null},j={ReactCurrentDispatcher:V,ReactCurrentBatchConfig:_,ReactCurrentOwner:F};function G(){throw Error("act(...) is not supported in production builds of React.")}return Ye.Children={map:H,forEach:function(k,U,Q){H(k,function(){U.apply(this,arguments)},Q)},count:function(k){var U=0;return H(k,function(){U++}),U},toArray:function(k){return H(k,function(U){return U})||[]},only:function(k){if(!Y(k))throw Error("React.Children.only expected to receive a single React element child.");return k}},Ye.Component=P,Ye.Fragment=s,Ye.Profiler=l,Ye.PureComponent=A,Ye.StrictMode=o,Ye.Suspense=m,Ye.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=j,Ye.act=G,Ye.cloneElement=function(k,U,Q){if(k==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+k+".");var te=R({},k.props),J=k.key,ne=k.ref,oe=k._owner;if(U!=null){if(U.ref!==void 0&&(ne=U.ref,oe=F.current),U.key!==void 0&&(J=""+U.key),k.type&&k.type.defaultProps)var le=k.type.defaultProps;for(pe in U)T.call(U,pe)&&!I.hasOwnProperty(pe)&&(te[pe]=U[pe]===void 0&&le!==void 0?le[pe]:U[pe])}var pe=arguments.length-2;if(pe===1)te.children=Q;else if(1<pe){le=Array(pe);for(var me=0;me<pe;me++)le[me]=arguments[me+2];te.children=le}return{$$typeof:h,type:k.type,key:J,ref:ne,props:te,_owner:oe}},Ye.createContext=function(k){return k={$$typeof:p,_currentValue:k,_currentValue2:k,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},k.Provider={$$typeof:d,_context:k},k.Consumer=k},Ye.createElement=z,Ye.createFactory=function(k){var U=z.bind(null,k);return U.type=k,U},Ye.createRef=function(){return{current:null}},Ye.forwardRef=function(k){return{$$typeof:M,render:k}},Ye.isValidElement=Y,Ye.lazy=function(k){return{$$typeof:c,_payload:{_status:-1,_result:k},_init:D}},Ye.memo=function(k,U){return{$$typeof:f,type:k,compare:U===void 0?null:U}},Ye.startTransition=function(k){var U=_.transition;_.transition={};try{k()}finally{_.transition=U}},Ye.unstable_act=G,Ye.useCallback=function(k,U){return V.current.useCallback(k,U)},Ye.useContext=function(k){return V.current.useContext(k)},Ye.useDebugValue=function(){},Ye.useDeferredValue=function(k){return V.current.useDeferredValue(k)},Ye.useEffect=function(k,U){return V.current.useEffect(k,U)},Ye.useId=function(){return V.current.useId()},Ye.useImperativeHandle=function(k,U,Q){return V.current.useImperativeHandle(k,U,Q)},Ye.useInsertionEffect=function(k,U){return V.current.useInsertionEffect(k,U)},Ye.useLayoutEffect=function(k,U){return V.current.useLayoutEffect(k,U)},Ye.useMemo=function(k,U){return V.current.useMemo(k,U)},Ye.useReducer=function(k,U,Q){return V.current.useReducer(k,U,Q)},Ye.useRef=function(k){return V.current.useRef(k)},Ye.useState=function(k){return V.current.useState(k)},Ye.useSyncExternalStore=function(k,U,Q){return V.current.useSyncExternalStore(k,U,Q)},Ye.useTransition=function(){return V.current.useTransition()},Ye.version="18.3.1",Ye}var Ac;function Ha(){return Ac||(Ac=1,Aa.exports=ch()),Aa.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Ec;function fh(){if(Ec)return Cn;Ec=1;var h=Ha(),i=Symbol.for("react.element"),s=Symbol.for("react.fragment"),o=Object.prototype.hasOwnProperty,l=h.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,d={key:!0,ref:!0,__self:!0,__source:!0};function p(M,m,f){var c,S={},g=null,w=null;f!==void 0&&(g=""+f),m.key!==void 0&&(g=""+m.key),m.ref!==void 0&&(w=m.ref);for(c in m)o.call(m,c)&&!d.hasOwnProperty(c)&&(S[c]=m[c]);if(M&&M.defaultProps)for(c in m=M.defaultProps,m)S[c]===void 0&&(S[c]=m[c]);return{$$typeof:i,type:M,key:g,ref:w,props:S,_owner:l.current}}return Cn.Fragment=s,Cn.jsx=p,Cn.jsxs=p,Cn}var _c;function dh(){return _c||(_c=1,Fa.exports=fh()),Fa.exports}var L=dh(),Oe=Ha(),js={},Ea={exports:{}},Wt={},_a={exports:{}},Da={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Dc;function hh(){return Dc||(Dc=1,(function(h){function i(_,j){var G=_.length;_.push(j);e:for(;0<G;){var k=G-1>>>1,U=_[k];if(0<l(U,j))_[k]=j,_[G]=U,G=k;else break e}}function s(_){return _.length===0?null:_[0]}function o(_){if(_.length===0)return null;var j=_[0],G=_.pop();if(G!==j){_[0]=G;e:for(var k=0,U=_.length,Q=U>>>1;k<Q;){var te=2*(k+1)-1,J=_[te],ne=te+1,oe=_[ne];if(0>l(J,G))ne<U&&0>l(oe,J)?(_[k]=oe,_[ne]=G,k=ne):(_[k]=J,_[te]=G,k=te);else if(ne<U&&0>l(oe,G))_[k]=oe,_[ne]=G,k=ne;else break e}}return j}function l(_,j){var G=_.sortIndex-j.sortIndex;return G!==0?G:_.id-j.id}if(typeof performance=="object"&&typeof performance.now=="function"){var d=performance;h.unstable_now=function(){return d.now()}}else{var p=Date,M=p.now();h.unstable_now=function(){return p.now()-M}}var m=[],f=[],c=1,S=null,g=3,w=!1,R=!1,B=!1,P=typeof setTimeout=="function"?setTimeout:null,b=typeof clearTimeout=="function"?clearTimeout:null,A=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function C(_){for(var j=s(f);j!==null;){if(j.callback===null)o(f);else if(j.startTime<=_)o(f),j.sortIndex=j.expirationTime,i(m,j);else break;j=s(f)}}function y(_){if(B=!1,C(_),!R)if(s(m)!==null)R=!0,D(T);else{var j=s(f);j!==null&&V(y,j.startTime-_)}}function T(_,j){R=!1,B&&(B=!1,b(z),z=-1),w=!0;var G=g;try{for(C(j),S=s(m);S!==null&&(!(S.expirationTime>j)||_&&!K());){var k=S.callback;if(typeof k=="function"){S.callback=null,g=S.priorityLevel;var U=k(S.expirationTime<=j);j=h.unstable_now(),typeof U=="function"?S.callback=U:S===s(m)&&o(m),C(j)}else o(m);S=s(m)}if(S!==null)var Q=!0;else{var te=s(f);te!==null&&V(y,te.startTime-j),Q=!1}return Q}finally{S=null,g=G,w=!1}}var F=!1,I=null,z=-1,N=5,Y=-1;function K(){return!(h.unstable_now()-Y<N)}function W(){if(I!==null){var _=h.unstable_now();Y=_;var j=!0;try{j=I(!0,_)}finally{j?X():(F=!1,I=null)}}else F=!1}var X;if(typeof A=="function")X=function(){A(W)};else if(typeof MessageChannel<"u"){var q=new MessageChannel,H=q.port2;q.port1.onmessage=W,X=function(){H.postMessage(null)}}else X=function(){P(W,0)};function D(_){I=_,F||(F=!0,X())}function V(_,j){z=P(function(){_(h.unstable_now())},j)}h.unstable_IdlePriority=5,h.unstable_ImmediatePriority=1,h.unstable_LowPriority=4,h.unstable_NormalPriority=3,h.unstable_Profiling=null,h.unstable_UserBlockingPriority=2,h.unstable_cancelCallback=function(_){_.callback=null},h.unstable_continueExecution=function(){R||w||(R=!0,D(T))},h.unstable_forceFrameRate=function(_){0>_||125<_?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):N=0<_?Math.floor(1e3/_):5},h.unstable_getCurrentPriorityLevel=function(){return g},h.unstable_getFirstCallbackNode=function(){return s(m)},h.unstable_next=function(_){switch(g){case 1:case 2:case 3:var j=3;break;default:j=g}var G=g;g=j;try{return _()}finally{g=G}},h.unstable_pauseExecution=function(){},h.unstable_requestPaint=function(){},h.unstable_runWithPriority=function(_,j){switch(_){case 1:case 2:case 3:case 4:case 5:break;default:_=3}var G=g;g=_;try{return j()}finally{g=G}},h.unstable_scheduleCallback=function(_,j,G){var k=h.unstable_now();switch(typeof G=="object"&&G!==null?(G=G.delay,G=typeof G=="number"&&0<G?k+G:k):G=k,_){case 1:var U=-1;break;case 2:U=250;break;case 5:U=1073741823;break;case 4:U=1e4;break;default:U=5e3}return U=G+U,_={id:c++,callback:j,priorityLevel:_,startTime:G,expirationTime:U,sortIndex:-1},G>k?(_.sortIndex=G,i(f,_),s(m)===null&&_===s(f)&&(B?(b(z),z=-1):B=!0,V(y,G-k))):(_.sortIndex=U,i(m,_),R||w||(R=!0,D(T))),_},h.unstable_shouldYield=K,h.unstable_wrapCallback=function(_){var j=g;return function(){var G=g;g=j;try{return _.apply(this,arguments)}finally{g=G}}}})(Da)),Da}var Ic;function ph(){return Ic||(Ic=1,_a.exports=hh()),_a.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Gc;function mh(){if(Gc)return Wt;Gc=1;var h=Ha(),i=ph();function s(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,r=1;r<arguments.length;r++)t+="&args[]="+encodeURIComponent(arguments[r]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var o=new Set,l={};function d(e,t){p(e,t),p(e+"Capture",t)}function p(e,t){for(l[e]=t,e=0;e<t.length;e++)o.add(t[e])}var M=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),m=Object.prototype.hasOwnProperty,f=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,c={},S={};function g(e){return m.call(S,e)?!0:m.call(c,e)?!1:f.test(e)?S[e]=!0:(c[e]=!0,!1)}function w(e,t,r,n){if(r!==null&&r.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return n?!1:r!==null?!r.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function R(e,t,r,n){if(t===null||typeof t>"u"||w(e,t,r,n))return!0;if(n)return!1;if(r!==null)switch(r.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function B(e,t,r,n,a,u,x){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=n,this.attributeNamespace=a,this.mustUseProperty=r,this.propertyName=e,this.type=t,this.sanitizeURL=u,this.removeEmptyString=x}var P={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){P[e]=new B(e,0,!1,e,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];P[t]=new B(t,1,!1,e[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(e){P[e]=new B(e,2,!1,e.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){P[e]=new B(e,2,!1,e,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){P[e]=new B(e,3,!1,e.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(e){P[e]=new B(e,3,!0,e,null,!1,!1)}),["capture","download"].forEach(function(e){P[e]=new B(e,4,!1,e,null,!1,!1)}),["cols","rows","size","span"].forEach(function(e){P[e]=new B(e,6,!1,e,null,!1,!1)}),["rowSpan","start"].forEach(function(e){P[e]=new B(e,5,!1,e.toLowerCase(),null,!1,!1)});var b=/[\-:]([a-z])/g;function A(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(b,A);P[t]=new B(t,1,!1,e,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(b,A);P[t]=new B(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(b,A);P[t]=new B(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(e){P[e]=new B(e,1,!1,e.toLowerCase(),null,!1,!1)}),P.xlinkHref=new B("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(e){P[e]=new B(e,1,!1,e.toLowerCase(),null,!0,!0)});function C(e,t,r,n){var a=P.hasOwnProperty(t)?P[t]:null;(a!==null?a.type!==0:n||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(R(t,r,a,n)&&(r=null),n||a===null?g(t)&&(r===null?e.removeAttribute(t):e.setAttribute(t,""+r)):a.mustUseProperty?e[a.propertyName]=r===null?a.type===3?!1:"":r:(t=a.attributeName,n=a.attributeNamespace,r===null?e.removeAttribute(t):(a=a.type,r=a===3||a===4&&r===!0?"":""+r,n?e.setAttributeNS(n,t,r):e.setAttribute(t,r))))}var y=h.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,T=Symbol.for("react.element"),F=Symbol.for("react.portal"),I=Symbol.for("react.fragment"),z=Symbol.for("react.strict_mode"),N=Symbol.for("react.profiler"),Y=Symbol.for("react.provider"),K=Symbol.for("react.context"),W=Symbol.for("react.forward_ref"),X=Symbol.for("react.suspense"),q=Symbol.for("react.suspense_list"),H=Symbol.for("react.memo"),D=Symbol.for("react.lazy"),V=Symbol.for("react.offscreen"),_=Symbol.iterator;function j(e){return e===null||typeof e!="object"?null:(e=_&&e[_]||e["@@iterator"],typeof e=="function"?e:null)}var G=Object.assign,k;function U(e){if(k===void 0)try{throw Error()}catch(r){var t=r.stack.trim().match(/\n( *(at )?)/);k=t&&t[1]||""}return`
`+k+e}var Q=!1;function te(e,t){if(!e||Q)return"";Q=!0;var r=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(re){var n=re}Reflect.construct(e,[],t)}else{try{t.call()}catch(re){n=re}e.call(t.prototype)}else{try{throw Error()}catch(re){n=re}e()}}catch(re){if(re&&n&&typeof re.stack=="string"){for(var a=re.stack.split(`
`),u=n.stack.split(`
`),x=a.length-1,E=u.length-1;1<=x&&0<=E&&a[x]!==u[E];)E--;for(;1<=x&&0<=E;x--,E--)if(a[x]!==u[E]){if(x!==1||E!==1)do if(x--,E--,0>E||a[x]!==u[E]){var O=`
`+a[x].replace(" at new "," at ");return e.displayName&&O.includes("<anonymous>")&&(O=O.replace("<anonymous>",e.displayName)),O}while(1<=x&&0<=E);break}}}finally{Q=!1,Error.prepareStackTrace=r}return(e=e?e.displayName||e.name:"")?U(e):""}function J(e){switch(e.tag){case 5:return U(e.type);case 16:return U("Lazy");case 13:return U("Suspense");case 19:return U("SuspenseList");case 0:case 2:case 15:return e=te(e.type,!1),e;case 11:return e=te(e.type.render,!1),e;case 1:return e=te(e.type,!0),e;default:return""}}function ne(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case I:return"Fragment";case F:return"Portal";case N:return"Profiler";case z:return"StrictMode";case X:return"Suspense";case q:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case K:return(e.displayName||"Context")+".Consumer";case Y:return(e._context.displayName||"Context")+".Provider";case W:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case H:return t=e.displayName||null,t!==null?t:ne(e.type)||"Memo";case D:t=e._payload,e=e._init;try{return ne(e(t))}catch{}}return null}function oe(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ne(t);case 8:return t===z?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function le(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function pe(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function me(e){var t=pe(e)?"checked":"value",r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),n=""+e[t];if(!e.hasOwnProperty(t)&&typeof r<"u"&&typeof r.get=="function"&&typeof r.set=="function"){var a=r.get,u=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return a.call(this)},set:function(x){n=""+x,u.call(this,x)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(x){n=""+x},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ae(e){e._valueTracker||(e._valueTracker=me(e))}function ue(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var r=t.getValue(),n="";return e&&(n=pe(e)?e.checked?"true":"false":e.value),e=n,e!==r?(t.setValue(e),!0):!1}function Se(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function be(e,t){var r=t.checked;return G({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:r??e._wrapperState.initialChecked})}function Ce(e,t){var r=t.defaultValue==null?"":t.defaultValue,n=t.checked!=null?t.checked:t.defaultChecked;r=le(t.value!=null?t.value:r),e._wrapperState={initialChecked:n,initialValue:r,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function Fe(e,t){t=t.checked,t!=null&&C(e,"checked",t,!1)}function ke(e,t){Fe(e,t);var r=le(t.value),n=t.type;if(r!=null)n==="number"?(r===0&&e.value===""||e.value!=r)&&(e.value=""+r):e.value!==""+r&&(e.value=""+r);else if(n==="submit"||n==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?Ve(e,t.type,r):t.hasOwnProperty("defaultValue")&&Ve(e,t.type,le(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function Ie(e,t,r){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var n=t.type;if(!(n!=="submit"&&n!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,r||t===e.value||(e.value=t),e.defaultValue=t}r=e.name,r!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,r!==""&&(e.name=r)}function Ve(e,t,r){(t!=="number"||Se(e.ownerDocument)!==e)&&(r==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+r&&(e.defaultValue=""+r))}var ie=Array.isArray;function se(e,t,r,n){if(e=e.options,t){t={};for(var a=0;a<r.length;a++)t["$"+r[a]]=!0;for(r=0;r<e.length;r++)a=t.hasOwnProperty("$"+e[r].value),e[r].selected!==a&&(e[r].selected=a),a&&n&&(e[r].defaultSelected=!0)}else{for(r=""+le(r),t=null,a=0;a<e.length;a++){if(e[a].value===r){e[a].selected=!0,n&&(e[a].defaultSelected=!0);return}t!==null||e[a].disabled||(t=e[a])}t!==null&&(t.selected=!0)}}function ye(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(s(91));return G({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function Pe(e,t){var r=t.value;if(r==null){if(r=t.children,t=t.defaultValue,r!=null){if(t!=null)throw Error(s(92));if(ie(r)){if(1<r.length)throw Error(s(93));r=r[0]}t=r}t==null&&(t=""),r=t}e._wrapperState={initialValue:le(r)}}function Me(e,t){var r=le(t.value),n=le(t.defaultValue);r!=null&&(r=""+r,r!==e.value&&(e.value=r),t.defaultValue==null&&e.defaultValue!==r&&(e.defaultValue=r)),n!=null&&(e.defaultValue=""+n)}function xe(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function he(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function we(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?he(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var Le,Ne=(function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,r,n,a){MSApp.execUnsafeLocalFunction(function(){return e(t,r,n,a)})}:e})(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(Le=Le||document.createElement("div"),Le.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=Le.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function rt(e,t){if(t){var r=e.firstChild;if(r&&r===e.lastChild&&r.nodeType===3){r.nodeValue=t;return}}e.textContent=t}var Ze={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},vt=["Webkit","ms","Moz","O"];Object.keys(Ze).forEach(function(e){vt.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),Ze[t]=Ze[e]})});function De(e,t,r){return t==null||typeof t=="boolean"||t===""?"":r||typeof t!="number"||t===0||Ze.hasOwnProperty(e)&&Ze[e]?(""+t).trim():t+"px"}function Be(e,t){e=e.style;for(var r in t)if(t.hasOwnProperty(r)){var n=r.indexOf("--")===0,a=De(r,t[r],n);r==="float"&&(r="cssFloat"),n?e.setProperty(r,a):e[r]=a}}var tt=G({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function Xe(e,t){if(t){if(tt[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(s(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(s(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(s(61))}if(t.style!=null&&typeof t.style!="object")throw Error(s(62))}}function ve(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Ge=null;function $e(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var _e=null,He=null,qe=null;function Ke(e){if(e=hn(e)){if(typeof _e!="function")throw Error(s(280));var t=e.stateNode;t&&(t=ts(t),_e(e.stateNode,e.type,t))}}function xt(e){He?qe?qe.push(e):qe=[e]:He=e}function St(){if(He){var e=He,t=qe;if(qe=He=null,Ke(e),t)for(e=0;e<t.length;e++)Ke(t[e])}}function qt(e,t){return e(t)}function Mt(){}var dt=!1;function ht(e,t,r){if(dt)return e(t,r);dt=!0;try{return qt(e,t,r)}finally{dt=!1,(He!==null||qe!==null)&&(Mt(),St())}}function sr(e,t){var r=e.stateNode;if(r===null)return null;var n=ts(r);if(n===null)return null;r=n[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(n=!n.disabled)||(e=e.type,n=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!n;break e;default:e=!1}if(e)return null;if(r&&typeof r!="function")throw Error(s(231,t,typeof r));return r}var Ct=!1;if(M)try{var $t={};Object.defineProperty($t,"passive",{get:function(){Ct=!0}}),window.addEventListener("test",$t,$t),window.removeEventListener("test",$t,$t)}catch{Ct=!1}function qi(e,t,r,n,a,u,x,E,O){var re=Array.prototype.slice.call(arguments,3);try{t.apply(r,re)}catch(fe){this.onError(fe)}}var $i=!1,En=null,_n=!1,Xs=null,mf={onError:function(e){$i=!0,En=e}};function gf(e,t,r,n,a,u,x,E,O){$i=!1,En=null,qi.apply(mf,arguments)}function yf(e,t,r,n,a,u,x,E,O){if(gf.apply(this,arguments),$i){if($i){var re=En;$i=!1,En=null}else throw Error(s(198));_n||(_n=!0,Xs=re)}}function Zr(e){var t=e,r=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(r=t.return),e=t.return;while(e)}return t.tag===3?r:null}function el(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function tl(e){if(Zr(e)!==e)throw Error(s(188))}function vf(e){var t=e.alternate;if(!t){if(t=Zr(e),t===null)throw Error(s(188));return t!==e?null:e}for(var r=e,n=t;;){var a=r.return;if(a===null)break;var u=a.alternate;if(u===null){if(n=a.return,n!==null){r=n;continue}break}if(a.child===u.child){for(u=a.child;u;){if(u===r)return tl(a),e;if(u===n)return tl(a),t;u=u.sibling}throw Error(s(188))}if(r.return!==n.return)r=a,n=u;else{for(var x=!1,E=a.child;E;){if(E===r){x=!0,r=a,n=u;break}if(E===n){x=!0,n=a,r=u;break}E=E.sibling}if(!x){for(E=u.child;E;){if(E===r){x=!0,r=u,n=a;break}if(E===n){x=!0,n=u,r=a;break}E=E.sibling}if(!x)throw Error(s(189))}}if(r.alternate!==n)throw Error(s(190))}if(r.tag!==3)throw Error(s(188));return r.stateNode.current===r?e:t}function rl(e){return e=vf(e),e!==null?il(e):null}function il(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=il(e);if(t!==null)return t;e=e.sibling}return null}var nl=i.unstable_scheduleCallback,sl=i.unstable_cancelCallback,xf=i.unstable_shouldYield,Sf=i.unstable_requestPaint,pt=i.unstable_now,wf=i.unstable_getCurrentPriorityLevel,Ks=i.unstable_ImmediatePriority,ol=i.unstable_UserBlockingPriority,Dn=i.unstable_NormalPriority,Mf=i.unstable_LowPriority,al=i.unstable_IdlePriority,In=null,hr=null;function Bf(e){if(hr&&typeof hr.onCommitFiberRoot=="function")try{hr.onCommitFiberRoot(In,e,void 0,(e.current.flags&128)===128)}catch{}}var or=Math.clz32?Math.clz32:bf,Pf=Math.log,Rf=Math.LN2;function bf(e){return e>>>=0,e===0?32:31-(Pf(e)/Rf|0)|0}var Gn=64,Ln=4194304;function Yi(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Un(e,t){var r=e.pendingLanes;if(r===0)return 0;var n=0,a=e.suspendedLanes,u=e.pingedLanes,x=r&268435455;if(x!==0){var E=x&~a;E!==0?n=Yi(E):(u&=x,u!==0&&(n=Yi(u)))}else x=r&~a,x!==0?n=Yi(x):u!==0&&(n=Yi(u));if(n===0)return 0;if(t!==0&&t!==n&&(t&a)===0&&(a=n&-n,u=t&-t,a>=u||a===16&&(u&4194240)!==0))return t;if((n&4)!==0&&(n|=r&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=n;0<t;)r=31-or(t),a=1<<r,n|=e[r],t&=~a;return n}function kf(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Cf(e,t){for(var r=e.suspendedLanes,n=e.pingedLanes,a=e.expirationTimes,u=e.pendingLanes;0<u;){var x=31-or(u),E=1<<x,O=a[x];O===-1?((E&r)===0||(E&n)!==0)&&(a[x]=kf(E,t)):O<=t&&(e.expiredLanes|=E),u&=~E}}function Qs(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function ll(){var e=Gn;return Gn<<=1,(Gn&4194240)===0&&(Gn=64),e}function Zs(e){for(var t=[],r=0;31>r;r++)t.push(e);return t}function Xi(e,t,r){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-or(t),e[t]=r}function Tf(e,t){var r=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var n=e.eventTimes;for(e=e.expirationTimes;0<r;){var a=31-or(r),u=1<<a;t[a]=0,n[a]=-1,e[a]=-1,r&=~u}}function Js(e,t){var r=e.entangledLanes|=t;for(e=e.entanglements;r;){var n=31-or(r),a=1<<n;a&t|e[n]&t&&(e[n]|=t),r&=~a}}var it=0;function ul(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}var cl,eo,fl,dl,hl,to=!1,jn=[],zr=null,Fr=null,Ar=null,Ki=new Map,Qi=new Map,Er=[],zf="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function pl(e,t){switch(e){case"focusin":case"focusout":zr=null;break;case"dragenter":case"dragleave":Fr=null;break;case"mouseover":case"mouseout":Ar=null;break;case"pointerover":case"pointerout":Ki.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Qi.delete(t.pointerId)}}function Zi(e,t,r,n,a,u){return e===null||e.nativeEvent!==u?(e={blockedOn:t,domEventName:r,eventSystemFlags:n,nativeEvent:u,targetContainers:[a]},t!==null&&(t=hn(t),t!==null&&eo(t)),e):(e.eventSystemFlags|=n,t=e.targetContainers,a!==null&&t.indexOf(a)===-1&&t.push(a),e)}function Ff(e,t,r,n,a){switch(t){case"focusin":return zr=Zi(zr,e,t,r,n,a),!0;case"dragenter":return Fr=Zi(Fr,e,t,r,n,a),!0;case"mouseover":return Ar=Zi(Ar,e,t,r,n,a),!0;case"pointerover":var u=a.pointerId;return Ki.set(u,Zi(Ki.get(u)||null,e,t,r,n,a)),!0;case"gotpointercapture":return u=a.pointerId,Qi.set(u,Zi(Qi.get(u)||null,e,t,r,n,a)),!0}return!1}function ml(e){var t=Jr(e.target);if(t!==null){var r=Zr(t);if(r!==null){if(t=r.tag,t===13){if(t=el(r),t!==null){e.blockedOn=t,hl(e.priority,function(){fl(r)});return}}else if(t===3&&r.stateNode.current.memoizedState.isDehydrated){e.blockedOn=r.tag===3?r.stateNode.containerInfo:null;return}}}e.blockedOn=null}function On(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var r=io(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(r===null){r=e.nativeEvent;var n=new r.constructor(r.type,r);Ge=n,r.target.dispatchEvent(n),Ge=null}else return t=hn(r),t!==null&&eo(t),e.blockedOn=r,!1;t.shift()}return!0}function gl(e,t,r){On(e)&&r.delete(t)}function Af(){to=!1,zr!==null&&On(zr)&&(zr=null),Fr!==null&&On(Fr)&&(Fr=null),Ar!==null&&On(Ar)&&(Ar=null),Ki.forEach(gl),Qi.forEach(gl)}function Ji(e,t){e.blockedOn===t&&(e.blockedOn=null,to||(to=!0,i.unstable_scheduleCallback(i.unstable_NormalPriority,Af)))}function en(e){function t(a){return Ji(a,e)}if(0<jn.length){Ji(jn[0],e);for(var r=1;r<jn.length;r++){var n=jn[r];n.blockedOn===e&&(n.blockedOn=null)}}for(zr!==null&&Ji(zr,e),Fr!==null&&Ji(Fr,e),Ar!==null&&Ji(Ar,e),Ki.forEach(t),Qi.forEach(t),r=0;r<Er.length;r++)n=Er[r],n.blockedOn===e&&(n.blockedOn=null);for(;0<Er.length&&(r=Er[0],r.blockedOn===null);)ml(r),r.blockedOn===null&&Er.shift()}var yi=y.ReactCurrentBatchConfig,Nn=!0;function Ef(e,t,r,n){var a=it,u=yi.transition;yi.transition=null;try{it=1,ro(e,t,r,n)}finally{it=a,yi.transition=u}}function _f(e,t,r,n){var a=it,u=yi.transition;yi.transition=null;try{it=4,ro(e,t,r,n)}finally{it=a,yi.transition=u}}function ro(e,t,r,n){if(Nn){var a=io(e,t,r,n);if(a===null)wo(e,t,n,Vn,r),pl(e,n);else if(Ff(a,e,t,r,n))n.stopPropagation();else if(pl(e,n),t&4&&-1<zf.indexOf(e)){for(;a!==null;){var u=hn(a);if(u!==null&&cl(u),u=io(e,t,r,n),u===null&&wo(e,t,n,Vn,r),u===a)break;a=u}a!==null&&n.stopPropagation()}else wo(e,t,n,null,r)}}var Vn=null;function io(e,t,r,n){if(Vn=null,e=$e(n),e=Jr(e),e!==null)if(t=Zr(e),t===null)e=null;else if(r=t.tag,r===13){if(e=el(t),e!==null)return e;e=null}else if(r===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return Vn=e,null}function yl(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(wf()){case Ks:return 1;case ol:return 4;case Dn:case Mf:return 16;case al:return 536870912;default:return 16}default:return 16}}var _r=null,no=null,Hn=null;function vl(){if(Hn)return Hn;var e,t=no,r=t.length,n,a="value"in _r?_r.value:_r.textContent,u=a.length;for(e=0;e<r&&t[e]===a[e];e++);var x=r-e;for(n=1;n<=x&&t[r-n]===a[u-n];n++);return Hn=a.slice(e,1<n?1-n:void 0)}function Wn(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function qn(){return!0}function xl(){return!1}function Yt(e){function t(r,n,a,u,x){this._reactName=r,this._targetInst=a,this.type=n,this.nativeEvent=u,this.target=x,this.currentTarget=null;for(var E in e)e.hasOwnProperty(E)&&(r=e[E],this[E]=r?r(u):u[E]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?qn:xl,this.isPropagationStopped=xl,this}return G(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var r=this.nativeEvent;r&&(r.preventDefault?r.preventDefault():typeof r.returnValue!="unknown"&&(r.returnValue=!1),this.isDefaultPrevented=qn)},stopPropagation:function(){var r=this.nativeEvent;r&&(r.stopPropagation?r.stopPropagation():typeof r.cancelBubble!="unknown"&&(r.cancelBubble=!0),this.isPropagationStopped=qn)},persist:function(){},isPersistent:qn}),t}var vi={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},so=Yt(vi),tn=G({},vi,{view:0,detail:0}),Df=Yt(tn),oo,ao,rn,$n=G({},tn,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:uo,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==rn&&(rn&&e.type==="mousemove"?(oo=e.screenX-rn.screenX,ao=e.screenY-rn.screenY):ao=oo=0,rn=e),oo)},movementY:function(e){return"movementY"in e?e.movementY:ao}}),Sl=Yt($n),If=G({},$n,{dataTransfer:0}),Gf=Yt(If),Lf=G({},tn,{relatedTarget:0}),lo=Yt(Lf),Uf=G({},vi,{animationName:0,elapsedTime:0,pseudoElement:0}),jf=Yt(Uf),Of=G({},vi,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Nf=Yt(Of),Vf=G({},vi,{data:0}),wl=Yt(Vf),Hf={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Wf={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},qf={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function $f(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=qf[e])?!!t[e]:!1}function uo(){return $f}var Yf=G({},tn,{key:function(e){if(e.key){var t=Hf[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Wn(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Wf[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:uo,charCode:function(e){return e.type==="keypress"?Wn(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Wn(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Xf=Yt(Yf),Kf=G({},$n,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Ml=Yt(Kf),Qf=G({},tn,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:uo}),Zf=Yt(Qf),Jf=G({},vi,{propertyName:0,elapsedTime:0,pseudoElement:0}),ed=Yt(Jf),td=G({},$n,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),rd=Yt(td),id=[9,13,27,32],co=M&&"CompositionEvent"in window,nn=null;M&&"documentMode"in document&&(nn=document.documentMode);var nd=M&&"TextEvent"in window&&!nn,Bl=M&&(!co||nn&&8<nn&&11>=nn),Pl=" ",Rl=!1;function bl(e,t){switch(e){case"keyup":return id.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function kl(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var xi=!1;function sd(e,t){switch(e){case"compositionend":return kl(t);case"keypress":return t.which!==32?null:(Rl=!0,Pl);case"textInput":return e=t.data,e===Pl&&Rl?null:e;default:return null}}function od(e,t){if(xi)return e==="compositionend"||!co&&bl(e,t)?(e=vl(),Hn=no=_r=null,xi=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return Bl&&t.locale!=="ko"?null:t.data;default:return null}}var ad={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Cl(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!ad[e.type]:t==="textarea"}function Tl(e,t,r,n){xt(n),t=Zn(t,"onChange"),0<t.length&&(r=new so("onChange","change",null,r,n),e.push({event:r,listeners:t}))}var sn=null,on=null;function ld(e){$l(e,0)}function Yn(e){var t=Pi(e);if(ue(t))return e}function ud(e,t){if(e==="change")return t}var zl=!1;if(M){var fo;if(M){var ho="oninput"in document;if(!ho){var Fl=document.createElement("div");Fl.setAttribute("oninput","return;"),ho=typeof Fl.oninput=="function"}fo=ho}else fo=!1;zl=fo&&(!document.documentMode||9<document.documentMode)}function Al(){sn&&(sn.detachEvent("onpropertychange",El),on=sn=null)}function El(e){if(e.propertyName==="value"&&Yn(on)){var t=[];Tl(t,on,e,$e(e)),ht(ld,t)}}function cd(e,t,r){e==="focusin"?(Al(),sn=t,on=r,sn.attachEvent("onpropertychange",El)):e==="focusout"&&Al()}function fd(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Yn(on)}function dd(e,t){if(e==="click")return Yn(t)}function hd(e,t){if(e==="input"||e==="change")return Yn(t)}function pd(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var ar=typeof Object.is=="function"?Object.is:pd;function an(e,t){if(ar(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var r=Object.keys(e),n=Object.keys(t);if(r.length!==n.length)return!1;for(n=0;n<r.length;n++){var a=r[n];if(!m.call(t,a)||!ar(e[a],t[a]))return!1}return!0}function _l(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Dl(e,t){var r=_l(e);e=0;for(var n;r;){if(r.nodeType===3){if(n=e+r.textContent.length,e<=t&&n>=t)return{node:r,offset:t-e};e=n}e:{for(;r;){if(r.nextSibling){r=r.nextSibling;break e}r=r.parentNode}r=void 0}r=_l(r)}}function Il(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Il(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Gl(){for(var e=window,t=Se();t instanceof e.HTMLIFrameElement;){try{var r=typeof t.contentWindow.location.href=="string"}catch{r=!1}if(r)e=t.contentWindow;else break;t=Se(e.document)}return t}function po(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function md(e){var t=Gl(),r=e.focusedElem,n=e.selectionRange;if(t!==r&&r&&r.ownerDocument&&Il(r.ownerDocument.documentElement,r)){if(n!==null&&po(r)){if(t=n.start,e=n.end,e===void 0&&(e=t),"selectionStart"in r)r.selectionStart=t,r.selectionEnd=Math.min(e,r.value.length);else if(e=(t=r.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var a=r.textContent.length,u=Math.min(n.start,a);n=n.end===void 0?u:Math.min(n.end,a),!e.extend&&u>n&&(a=n,n=u,u=a),a=Dl(r,u);var x=Dl(r,n);a&&x&&(e.rangeCount!==1||e.anchorNode!==a.node||e.anchorOffset!==a.offset||e.focusNode!==x.node||e.focusOffset!==x.offset)&&(t=t.createRange(),t.setStart(a.node,a.offset),e.removeAllRanges(),u>n?(e.addRange(t),e.extend(x.node,x.offset)):(t.setEnd(x.node,x.offset),e.addRange(t)))}}for(t=[],e=r;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof r.focus=="function"&&r.focus(),r=0;r<t.length;r++)e=t[r],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var gd=M&&"documentMode"in document&&11>=document.documentMode,Si=null,mo=null,ln=null,go=!1;function Ll(e,t,r){var n=r.window===r?r.document:r.nodeType===9?r:r.ownerDocument;go||Si==null||Si!==Se(n)||(n=Si,"selectionStart"in n&&po(n)?n={start:n.selectionStart,end:n.selectionEnd}:(n=(n.ownerDocument&&n.ownerDocument.defaultView||window).getSelection(),n={anchorNode:n.anchorNode,anchorOffset:n.anchorOffset,focusNode:n.focusNode,focusOffset:n.focusOffset}),ln&&an(ln,n)||(ln=n,n=Zn(mo,"onSelect"),0<n.length&&(t=new so("onSelect","select",null,t,r),e.push({event:t,listeners:n}),t.target=Si)))}function Xn(e,t){var r={};return r[e.toLowerCase()]=t.toLowerCase(),r["Webkit"+e]="webkit"+t,r["Moz"+e]="moz"+t,r}var wi={animationend:Xn("Animation","AnimationEnd"),animationiteration:Xn("Animation","AnimationIteration"),animationstart:Xn("Animation","AnimationStart"),transitionend:Xn("Transition","TransitionEnd")},yo={},Ul={};M&&(Ul=document.createElement("div").style,"AnimationEvent"in window||(delete wi.animationend.animation,delete wi.animationiteration.animation,delete wi.animationstart.animation),"TransitionEvent"in window||delete wi.transitionend.transition);function Kn(e){if(yo[e])return yo[e];if(!wi[e])return e;var t=wi[e],r;for(r in t)if(t.hasOwnProperty(r)&&r in Ul)return yo[e]=t[r];return e}var jl=Kn("animationend"),Ol=Kn("animationiteration"),Nl=Kn("animationstart"),Vl=Kn("transitionend"),Hl=new Map,Wl="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Dr(e,t){Hl.set(e,t),d(t,[e])}for(var vo=0;vo<Wl.length;vo++){var xo=Wl[vo],yd=xo.toLowerCase(),vd=xo[0].toUpperCase()+xo.slice(1);Dr(yd,"on"+vd)}Dr(jl,"onAnimationEnd"),Dr(Ol,"onAnimationIteration"),Dr(Nl,"onAnimationStart"),Dr("dblclick","onDoubleClick"),Dr("focusin","onFocus"),Dr("focusout","onBlur"),Dr(Vl,"onTransitionEnd"),p("onMouseEnter",["mouseout","mouseover"]),p("onMouseLeave",["mouseout","mouseover"]),p("onPointerEnter",["pointerout","pointerover"]),p("onPointerLeave",["pointerout","pointerover"]),d("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),d("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),d("onBeforeInput",["compositionend","keypress","textInput","paste"]),d("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),d("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),d("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var un="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),xd=new Set("cancel close invalid load scroll toggle".split(" ").concat(un));function ql(e,t,r){var n=e.type||"unknown-event";e.currentTarget=r,yf(n,t,void 0,e),e.currentTarget=null}function $l(e,t){t=(t&4)!==0;for(var r=0;r<e.length;r++){var n=e[r],a=n.event;n=n.listeners;e:{var u=void 0;if(t)for(var x=n.length-1;0<=x;x--){var E=n[x],O=E.instance,re=E.currentTarget;if(E=E.listener,O!==u&&a.isPropagationStopped())break e;ql(a,E,re),u=O}else for(x=0;x<n.length;x++){if(E=n[x],O=E.instance,re=E.currentTarget,E=E.listener,O!==u&&a.isPropagationStopped())break e;ql(a,E,re),u=O}}}if(_n)throw e=Xs,_n=!1,Xs=null,e}function st(e,t){var r=t[ko];r===void 0&&(r=t[ko]=new Set);var n=e+"__bubble";r.has(n)||(Yl(t,e,2,!1),r.add(n))}function So(e,t,r){var n=0;t&&(n|=4),Yl(r,e,n,t)}var Qn="_reactListening"+Math.random().toString(36).slice(2);function cn(e){if(!e[Qn]){e[Qn]=!0,o.forEach(function(r){r!=="selectionchange"&&(xd.has(r)||So(r,!1,e),So(r,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Qn]||(t[Qn]=!0,So("selectionchange",!1,t))}}function Yl(e,t,r,n){switch(yl(t)){case 1:var a=Ef;break;case 4:a=_f;break;default:a=ro}r=a.bind(null,t,r,e),a=void 0,!Ct||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(a=!0),n?a!==void 0?e.addEventListener(t,r,{capture:!0,passive:a}):e.addEventListener(t,r,!0):a!==void 0?e.addEventListener(t,r,{passive:a}):e.addEventListener(t,r,!1)}function wo(e,t,r,n,a){var u=n;if((t&1)===0&&(t&2)===0&&n!==null)e:for(;;){if(n===null)return;var x=n.tag;if(x===3||x===4){var E=n.stateNode.containerInfo;if(E===a||E.nodeType===8&&E.parentNode===a)break;if(x===4)for(x=n.return;x!==null;){var O=x.tag;if((O===3||O===4)&&(O=x.stateNode.containerInfo,O===a||O.nodeType===8&&O.parentNode===a))return;x=x.return}for(;E!==null;){if(x=Jr(E),x===null)return;if(O=x.tag,O===5||O===6){n=u=x;continue e}E=E.parentNode}}n=n.return}ht(function(){var re=u,fe=$e(r),de=[];e:{var ce=Hl.get(e);if(ce!==void 0){var Re=so,ze=e;switch(e){case"keypress":if(Wn(r)===0)break e;case"keydown":case"keyup":Re=Xf;break;case"focusin":ze="focus",Re=lo;break;case"focusout":ze="blur",Re=lo;break;case"beforeblur":case"afterblur":Re=lo;break;case"click":if(r.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":Re=Sl;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":Re=Gf;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":Re=Zf;break;case jl:case Ol:case Nl:Re=jf;break;case Vl:Re=ed;break;case"scroll":Re=Df;break;case"wheel":Re=rd;break;case"copy":case"cut":case"paste":Re=Nf;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":Re=Ml}var Ae=(t&4)!==0,mt=!Ae&&e==="scroll",Z=Ae?ce!==null?ce+"Capture":null:ce;Ae=[];for(var $=re,ee;$!==null;){ee=$;var ge=ee.stateNode;if(ee.tag===5&&ge!==null&&(ee=ge,Z!==null&&(ge=sr($,Z),ge!=null&&Ae.push(fn($,ge,ee)))),mt)break;$=$.return}0<Ae.length&&(ce=new Re(ce,ze,null,r,fe),de.push({event:ce,listeners:Ae}))}}if((t&7)===0){e:{if(ce=e==="mouseover"||e==="pointerover",Re=e==="mouseout"||e==="pointerout",ce&&r!==Ge&&(ze=r.relatedTarget||r.fromElement)&&(Jr(ze)||ze[vr]))break e;if((Re||ce)&&(ce=fe.window===fe?fe:(ce=fe.ownerDocument)?ce.defaultView||ce.parentWindow:window,Re?(ze=r.relatedTarget||r.toElement,Re=re,ze=ze?Jr(ze):null,ze!==null&&(mt=Zr(ze),ze!==mt||ze.tag!==5&&ze.tag!==6)&&(ze=null)):(Re=null,ze=re),Re!==ze)){if(Ae=Sl,ge="onMouseLeave",Z="onMouseEnter",$="mouse",(e==="pointerout"||e==="pointerover")&&(Ae=Ml,ge="onPointerLeave",Z="onPointerEnter",$="pointer"),mt=Re==null?ce:Pi(Re),ee=ze==null?ce:Pi(ze),ce=new Ae(ge,$+"leave",Re,r,fe),ce.target=mt,ce.relatedTarget=ee,ge=null,Jr(fe)===re&&(Ae=new Ae(Z,$+"enter",ze,r,fe),Ae.target=ee,Ae.relatedTarget=mt,ge=Ae),mt=ge,Re&&ze)t:{for(Ae=Re,Z=ze,$=0,ee=Ae;ee;ee=Mi(ee))$++;for(ee=0,ge=Z;ge;ge=Mi(ge))ee++;for(;0<$-ee;)Ae=Mi(Ae),$--;for(;0<ee-$;)Z=Mi(Z),ee--;for(;$--;){if(Ae===Z||Z!==null&&Ae===Z.alternate)break t;Ae=Mi(Ae),Z=Mi(Z)}Ae=null}else Ae=null;Re!==null&&Xl(de,ce,Re,Ae,!1),ze!==null&&mt!==null&&Xl(de,mt,ze,Ae,!0)}}e:{if(ce=re?Pi(re):window,Re=ce.nodeName&&ce.nodeName.toLowerCase(),Re==="select"||Re==="input"&&ce.type==="file")var Ee=ud;else if(Cl(ce))if(zl)Ee=hd;else{Ee=fd;var Ue=cd}else(Re=ce.nodeName)&&Re.toLowerCase()==="input"&&(ce.type==="checkbox"||ce.type==="radio")&&(Ee=dd);if(Ee&&(Ee=Ee(e,re))){Tl(de,Ee,r,fe);break e}Ue&&Ue(e,ce,re),e==="focusout"&&(Ue=ce._wrapperState)&&Ue.controlled&&ce.type==="number"&&Ve(ce,"number",ce.value)}switch(Ue=re?Pi(re):window,e){case"focusin":(Cl(Ue)||Ue.contentEditable==="true")&&(Si=Ue,mo=re,ln=null);break;case"focusout":ln=mo=Si=null;break;case"mousedown":go=!0;break;case"contextmenu":case"mouseup":case"dragend":go=!1,Ll(de,r,fe);break;case"selectionchange":if(gd)break;case"keydown":case"keyup":Ll(de,r,fe)}var je;if(co)e:{switch(e){case"compositionstart":var We="onCompositionStart";break e;case"compositionend":We="onCompositionEnd";break e;case"compositionupdate":We="onCompositionUpdate";break e}We=void 0}else xi?bl(e,r)&&(We="onCompositionEnd"):e==="keydown"&&r.keyCode===229&&(We="onCompositionStart");We&&(Bl&&r.locale!=="ko"&&(xi||We!=="onCompositionStart"?We==="onCompositionEnd"&&xi&&(je=vl()):(_r=fe,no="value"in _r?_r.value:_r.textContent,xi=!0)),Ue=Zn(re,We),0<Ue.length&&(We=new wl(We,e,null,r,fe),de.push({event:We,listeners:Ue}),je?We.data=je:(je=kl(r),je!==null&&(We.data=je)))),(je=nd?sd(e,r):od(e,r))&&(re=Zn(re,"onBeforeInput"),0<re.length&&(fe=new wl("onBeforeInput","beforeinput",null,r,fe),de.push({event:fe,listeners:re}),fe.data=je))}$l(de,t)})}function fn(e,t,r){return{instance:e,listener:t,currentTarget:r}}function Zn(e,t){for(var r=t+"Capture",n=[];e!==null;){var a=e,u=a.stateNode;a.tag===5&&u!==null&&(a=u,u=sr(e,r),u!=null&&n.unshift(fn(e,u,a)),u=sr(e,t),u!=null&&n.push(fn(e,u,a))),e=e.return}return n}function Mi(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function Xl(e,t,r,n,a){for(var u=t._reactName,x=[];r!==null&&r!==n;){var E=r,O=E.alternate,re=E.stateNode;if(O!==null&&O===n)break;E.tag===5&&re!==null&&(E=re,a?(O=sr(r,u),O!=null&&x.unshift(fn(r,O,E))):a||(O=sr(r,u),O!=null&&x.push(fn(r,O,E)))),r=r.return}x.length!==0&&e.push({event:t,listeners:x})}var Sd=/\r\n?/g,wd=/\u0000|\uFFFD/g;function Kl(e){return(typeof e=="string"?e:""+e).replace(Sd,`
`).replace(wd,"")}function Jn(e,t,r){if(t=Kl(t),Kl(e)!==t&&r)throw Error(s(425))}function es(){}var Mo=null,Bo=null;function Po(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Ro=typeof setTimeout=="function"?setTimeout:void 0,Md=typeof clearTimeout=="function"?clearTimeout:void 0,Ql=typeof Promise=="function"?Promise:void 0,Bd=typeof queueMicrotask=="function"?queueMicrotask:typeof Ql<"u"?function(e){return Ql.resolve(null).then(e).catch(Pd)}:Ro;function Pd(e){setTimeout(function(){throw e})}function bo(e,t){var r=t,n=0;do{var a=r.nextSibling;if(e.removeChild(r),a&&a.nodeType===8)if(r=a.data,r==="/$"){if(n===0){e.removeChild(a),en(t);return}n--}else r!=="$"&&r!=="$?"&&r!=="$!"||n++;r=a}while(r);en(t)}function Ir(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function Zl(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var r=e.data;if(r==="$"||r==="$!"||r==="$?"){if(t===0)return e;t--}else r==="/$"&&t++}e=e.previousSibling}return null}var Bi=Math.random().toString(36).slice(2),pr="__reactFiber$"+Bi,dn="__reactProps$"+Bi,vr="__reactContainer$"+Bi,ko="__reactEvents$"+Bi,Rd="__reactListeners$"+Bi,bd="__reactHandles$"+Bi;function Jr(e){var t=e[pr];if(t)return t;for(var r=e.parentNode;r;){if(t=r[vr]||r[pr]){if(r=t.alternate,t.child!==null||r!==null&&r.child!==null)for(e=Zl(e);e!==null;){if(r=e[pr])return r;e=Zl(e)}return t}e=r,r=e.parentNode}return null}function hn(e){return e=e[pr]||e[vr],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function Pi(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(s(33))}function ts(e){return e[dn]||null}var Co=[],Ri=-1;function Gr(e){return{current:e}}function ot(e){0>Ri||(e.current=Co[Ri],Co[Ri]=null,Ri--)}function nt(e,t){Ri++,Co[Ri]=e.current,e.current=t}var Lr={},At=Gr(Lr),jt=Gr(!1),ei=Lr;function bi(e,t){var r=e.type.contextTypes;if(!r)return Lr;var n=e.stateNode;if(n&&n.__reactInternalMemoizedUnmaskedChildContext===t)return n.__reactInternalMemoizedMaskedChildContext;var a={},u;for(u in r)a[u]=t[u];return n&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=a),a}function Ot(e){return e=e.childContextTypes,e!=null}function rs(){ot(jt),ot(At)}function Jl(e,t,r){if(At.current!==Lr)throw Error(s(168));nt(At,t),nt(jt,r)}function eu(e,t,r){var n=e.stateNode;if(t=t.childContextTypes,typeof n.getChildContext!="function")return r;n=n.getChildContext();for(var a in n)if(!(a in t))throw Error(s(108,oe(e)||"Unknown",a));return G({},r,n)}function is(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Lr,ei=At.current,nt(At,e),nt(jt,jt.current),!0}function tu(e,t,r){var n=e.stateNode;if(!n)throw Error(s(169));r?(e=eu(e,t,ei),n.__reactInternalMemoizedMergedChildContext=e,ot(jt),ot(At),nt(At,e)):ot(jt),nt(jt,r)}var xr=null,ns=!1,To=!1;function ru(e){xr===null?xr=[e]:xr.push(e)}function kd(e){ns=!0,ru(e)}function Ur(){if(!To&&xr!==null){To=!0;var e=0,t=it;try{var r=xr;for(it=1;e<r.length;e++){var n=r[e];do n=n(!0);while(n!==null)}xr=null,ns=!1}catch(a){throw xr!==null&&(xr=xr.slice(e+1)),nl(Ks,Ur),a}finally{it=t,To=!1}}return null}var ki=[],Ci=0,ss=null,os=0,Jt=[],er=0,ti=null,Sr=1,wr="";function ri(e,t){ki[Ci++]=os,ki[Ci++]=ss,ss=e,os=t}function iu(e,t,r){Jt[er++]=Sr,Jt[er++]=wr,Jt[er++]=ti,ti=e;var n=Sr;e=wr;var a=32-or(n)-1;n&=~(1<<a),r+=1;var u=32-or(t)+a;if(30<u){var x=a-a%5;u=(n&(1<<x)-1).toString(32),n>>=x,a-=x,Sr=1<<32-or(t)+a|r<<a|n,wr=u+e}else Sr=1<<u|r<<a|n,wr=e}function zo(e){e.return!==null&&(ri(e,1),iu(e,1,0))}function Fo(e){for(;e===ss;)ss=ki[--Ci],ki[Ci]=null,os=ki[--Ci],ki[Ci]=null;for(;e===ti;)ti=Jt[--er],Jt[er]=null,wr=Jt[--er],Jt[er]=null,Sr=Jt[--er],Jt[er]=null}var Xt=null,Kt=null,at=!1,lr=null;function nu(e,t){var r=nr(5,null,null,0);r.elementType="DELETED",r.stateNode=t,r.return=e,t=e.deletions,t===null?(e.deletions=[r],e.flags|=16):t.push(r)}function su(e,t){switch(e.tag){case 5:var r=e.type;return t=t.nodeType!==1||r.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,Xt=e,Kt=Ir(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,Xt=e,Kt=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(r=ti!==null?{id:Sr,overflow:wr}:null,e.memoizedState={dehydrated:t,treeContext:r,retryLane:1073741824},r=nr(18,null,null,0),r.stateNode=t,r.return=e,e.child=r,Xt=e,Kt=null,!0):!1;default:return!1}}function Ao(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Eo(e){if(at){var t=Kt;if(t){var r=t;if(!su(e,t)){if(Ao(e))throw Error(s(418));t=Ir(r.nextSibling);var n=Xt;t&&su(e,t)?nu(n,r):(e.flags=e.flags&-4097|2,at=!1,Xt=e)}}else{if(Ao(e))throw Error(s(418));e.flags=e.flags&-4097|2,at=!1,Xt=e}}}function ou(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Xt=e}function as(e){if(e!==Xt)return!1;if(!at)return ou(e),at=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Po(e.type,e.memoizedProps)),t&&(t=Kt)){if(Ao(e))throw au(),Error(s(418));for(;t;)nu(e,t),t=Ir(t.nextSibling)}if(ou(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(s(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var r=e.data;if(r==="/$"){if(t===0){Kt=Ir(e.nextSibling);break e}t--}else r!=="$"&&r!=="$!"&&r!=="$?"||t++}e=e.nextSibling}Kt=null}}else Kt=Xt?Ir(e.stateNode.nextSibling):null;return!0}function au(){for(var e=Kt;e;)e=Ir(e.nextSibling)}function Ti(){Kt=Xt=null,at=!1}function _o(e){lr===null?lr=[e]:lr.push(e)}var Cd=y.ReactCurrentBatchConfig;function pn(e,t,r){if(e=r.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(r._owner){if(r=r._owner,r){if(r.tag!==1)throw Error(s(309));var n=r.stateNode}if(!n)throw Error(s(147,e));var a=n,u=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===u?t.ref:(t=function(x){var E=a.refs;x===null?delete E[u]:E[u]=x},t._stringRef=u,t)}if(typeof e!="string")throw Error(s(284));if(!r._owner)throw Error(s(290,e))}return e}function ls(e,t){throw e=Object.prototype.toString.call(t),Error(s(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function lu(e){var t=e._init;return t(e._payload)}function uu(e){function t(Z,$){if(e){var ee=Z.deletions;ee===null?(Z.deletions=[$],Z.flags|=16):ee.push($)}}function r(Z,$){if(!e)return null;for(;$!==null;)t(Z,$),$=$.sibling;return null}function n(Z,$){for(Z=new Map;$!==null;)$.key!==null?Z.set($.key,$):Z.set($.index,$),$=$.sibling;return Z}function a(Z,$){return Z=$r(Z,$),Z.index=0,Z.sibling=null,Z}function u(Z,$,ee){return Z.index=ee,e?(ee=Z.alternate,ee!==null?(ee=ee.index,ee<$?(Z.flags|=2,$):ee):(Z.flags|=2,$)):(Z.flags|=1048576,$)}function x(Z){return e&&Z.alternate===null&&(Z.flags|=2),Z}function E(Z,$,ee,ge){return $===null||$.tag!==6?($=Ra(ee,Z.mode,ge),$.return=Z,$):($=a($,ee),$.return=Z,$)}function O(Z,$,ee,ge){var Ee=ee.type;return Ee===I?fe(Z,$,ee.props.children,ge,ee.key):$!==null&&($.elementType===Ee||typeof Ee=="object"&&Ee!==null&&Ee.$$typeof===D&&lu(Ee)===$.type)?(ge=a($,ee.props),ge.ref=pn(Z,$,ee),ge.return=Z,ge):(ge=As(ee.type,ee.key,ee.props,null,Z.mode,ge),ge.ref=pn(Z,$,ee),ge.return=Z,ge)}function re(Z,$,ee,ge){return $===null||$.tag!==4||$.stateNode.containerInfo!==ee.containerInfo||$.stateNode.implementation!==ee.implementation?($=ba(ee,Z.mode,ge),$.return=Z,$):($=a($,ee.children||[]),$.return=Z,$)}function fe(Z,$,ee,ge,Ee){return $===null||$.tag!==7?($=ci(ee,Z.mode,ge,Ee),$.return=Z,$):($=a($,ee),$.return=Z,$)}function de(Z,$,ee){if(typeof $=="string"&&$!==""||typeof $=="number")return $=Ra(""+$,Z.mode,ee),$.return=Z,$;if(typeof $=="object"&&$!==null){switch($.$$typeof){case T:return ee=As($.type,$.key,$.props,null,Z.mode,ee),ee.ref=pn(Z,null,$),ee.return=Z,ee;case F:return $=ba($,Z.mode,ee),$.return=Z,$;case D:var ge=$._init;return de(Z,ge($._payload),ee)}if(ie($)||j($))return $=ci($,Z.mode,ee,null),$.return=Z,$;ls(Z,$)}return null}function ce(Z,$,ee,ge){var Ee=$!==null?$.key:null;if(typeof ee=="string"&&ee!==""||typeof ee=="number")return Ee!==null?null:E(Z,$,""+ee,ge);if(typeof ee=="object"&&ee!==null){switch(ee.$$typeof){case T:return ee.key===Ee?O(Z,$,ee,ge):null;case F:return ee.key===Ee?re(Z,$,ee,ge):null;case D:return Ee=ee._init,ce(Z,$,Ee(ee._payload),ge)}if(ie(ee)||j(ee))return Ee!==null?null:fe(Z,$,ee,ge,null);ls(Z,ee)}return null}function Re(Z,$,ee,ge,Ee){if(typeof ge=="string"&&ge!==""||typeof ge=="number")return Z=Z.get(ee)||null,E($,Z,""+ge,Ee);if(typeof ge=="object"&&ge!==null){switch(ge.$$typeof){case T:return Z=Z.get(ge.key===null?ee:ge.key)||null,O($,Z,ge,Ee);case F:return Z=Z.get(ge.key===null?ee:ge.key)||null,re($,Z,ge,Ee);case D:var Ue=ge._init;return Re(Z,$,ee,Ue(ge._payload),Ee)}if(ie(ge)||j(ge))return Z=Z.get(ee)||null,fe($,Z,ge,Ee,null);ls($,ge)}return null}function ze(Z,$,ee,ge){for(var Ee=null,Ue=null,je=$,We=$=0,kt=null;je!==null&&We<ee.length;We++){je.index>We?(kt=je,je=null):kt=je.sibling;var et=ce(Z,je,ee[We],ge);if(et===null){je===null&&(je=kt);break}e&&je&&et.alternate===null&&t(Z,je),$=u(et,$,We),Ue===null?Ee=et:Ue.sibling=et,Ue=et,je=kt}if(We===ee.length)return r(Z,je),at&&ri(Z,We),Ee;if(je===null){for(;We<ee.length;We++)je=de(Z,ee[We],ge),je!==null&&($=u(je,$,We),Ue===null?Ee=je:Ue.sibling=je,Ue=je);return at&&ri(Z,We),Ee}for(je=n(Z,je);We<ee.length;We++)kt=Re(je,Z,We,ee[We],ge),kt!==null&&(e&&kt.alternate!==null&&je.delete(kt.key===null?We:kt.key),$=u(kt,$,We),Ue===null?Ee=kt:Ue.sibling=kt,Ue=kt);return e&&je.forEach(function(Yr){return t(Z,Yr)}),at&&ri(Z,We),Ee}function Ae(Z,$,ee,ge){var Ee=j(ee);if(typeof Ee!="function")throw Error(s(150));if(ee=Ee.call(ee),ee==null)throw Error(s(151));for(var Ue=Ee=null,je=$,We=$=0,kt=null,et=ee.next();je!==null&&!et.done;We++,et=ee.next()){je.index>We?(kt=je,je=null):kt=je.sibling;var Yr=ce(Z,je,et.value,ge);if(Yr===null){je===null&&(je=kt);break}e&&je&&Yr.alternate===null&&t(Z,je),$=u(Yr,$,We),Ue===null?Ee=Yr:Ue.sibling=Yr,Ue=Yr,je=kt}if(et.done)return r(Z,je),at&&ri(Z,We),Ee;if(je===null){for(;!et.done;We++,et=ee.next())et=de(Z,et.value,ge),et!==null&&($=u(et,$,We),Ue===null?Ee=et:Ue.sibling=et,Ue=et);return at&&ri(Z,We),Ee}for(je=n(Z,je);!et.done;We++,et=ee.next())et=Re(je,Z,We,et.value,ge),et!==null&&(e&&et.alternate!==null&&je.delete(et.key===null?We:et.key),$=u(et,$,We),Ue===null?Ee=et:Ue.sibling=et,Ue=et);return e&&je.forEach(function(ah){return t(Z,ah)}),at&&ri(Z,We),Ee}function mt(Z,$,ee,ge){if(typeof ee=="object"&&ee!==null&&ee.type===I&&ee.key===null&&(ee=ee.props.children),typeof ee=="object"&&ee!==null){switch(ee.$$typeof){case T:e:{for(var Ee=ee.key,Ue=$;Ue!==null;){if(Ue.key===Ee){if(Ee=ee.type,Ee===I){if(Ue.tag===7){r(Z,Ue.sibling),$=a(Ue,ee.props.children),$.return=Z,Z=$;break e}}else if(Ue.elementType===Ee||typeof Ee=="object"&&Ee!==null&&Ee.$$typeof===D&&lu(Ee)===Ue.type){r(Z,Ue.sibling),$=a(Ue,ee.props),$.ref=pn(Z,Ue,ee),$.return=Z,Z=$;break e}r(Z,Ue);break}else t(Z,Ue);Ue=Ue.sibling}ee.type===I?($=ci(ee.props.children,Z.mode,ge,ee.key),$.return=Z,Z=$):(ge=As(ee.type,ee.key,ee.props,null,Z.mode,ge),ge.ref=pn(Z,$,ee),ge.return=Z,Z=ge)}return x(Z);case F:e:{for(Ue=ee.key;$!==null;){if($.key===Ue)if($.tag===4&&$.stateNode.containerInfo===ee.containerInfo&&$.stateNode.implementation===ee.implementation){r(Z,$.sibling),$=a($,ee.children||[]),$.return=Z,Z=$;break e}else{r(Z,$);break}else t(Z,$);$=$.sibling}$=ba(ee,Z.mode,ge),$.return=Z,Z=$}return x(Z);case D:return Ue=ee._init,mt(Z,$,Ue(ee._payload),ge)}if(ie(ee))return ze(Z,$,ee,ge);if(j(ee))return Ae(Z,$,ee,ge);ls(Z,ee)}return typeof ee=="string"&&ee!==""||typeof ee=="number"?(ee=""+ee,$!==null&&$.tag===6?(r(Z,$.sibling),$=a($,ee),$.return=Z,Z=$):(r(Z,$),$=Ra(ee,Z.mode,ge),$.return=Z,Z=$),x(Z)):r(Z,$)}return mt}var zi=uu(!0),cu=uu(!1),us=Gr(null),cs=null,Fi=null,Do=null;function Io(){Do=Fi=cs=null}function Go(e){var t=us.current;ot(us),e._currentValue=t}function Lo(e,t,r){for(;e!==null;){var n=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,n!==null&&(n.childLanes|=t)):n!==null&&(n.childLanes&t)!==t&&(n.childLanes|=t),e===r)break;e=e.return}}function Ai(e,t){cs=e,Do=Fi=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(Nt=!0),e.firstContext=null)}function tr(e){var t=e._currentValue;if(Do!==e)if(e={context:e,memoizedValue:t,next:null},Fi===null){if(cs===null)throw Error(s(308));Fi=e,cs.dependencies={lanes:0,firstContext:e}}else Fi=Fi.next=e;return t}var ii=null;function Uo(e){ii===null?ii=[e]:ii.push(e)}function fu(e,t,r,n){var a=t.interleaved;return a===null?(r.next=r,Uo(t)):(r.next=a.next,a.next=r),t.interleaved=r,Mr(e,n)}function Mr(e,t){e.lanes|=t;var r=e.alternate;for(r!==null&&(r.lanes|=t),r=e,e=e.return;e!==null;)e.childLanes|=t,r=e.alternate,r!==null&&(r.childLanes|=t),r=e,e=e.return;return r.tag===3?r.stateNode:null}var jr=!1;function jo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function du(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Br(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function Or(e,t,r){var n=e.updateQueue;if(n===null)return null;if(n=n.shared,(Je&2)!==0){var a=n.pending;return a===null?t.next=t:(t.next=a.next,a.next=t),n.pending=t,Mr(e,r)}return a=n.interleaved,a===null?(t.next=t,Uo(n)):(t.next=a.next,a.next=t),n.interleaved=t,Mr(e,r)}function fs(e,t,r){if(t=t.updateQueue,t!==null&&(t=t.shared,(r&4194240)!==0)){var n=t.lanes;n&=e.pendingLanes,r|=n,t.lanes=r,Js(e,r)}}function hu(e,t){var r=e.updateQueue,n=e.alternate;if(n!==null&&(n=n.updateQueue,r===n)){var a=null,u=null;if(r=r.firstBaseUpdate,r!==null){do{var x={eventTime:r.eventTime,lane:r.lane,tag:r.tag,payload:r.payload,callback:r.callback,next:null};u===null?a=u=x:u=u.next=x,r=r.next}while(r!==null);u===null?a=u=t:u=u.next=t}else a=u=t;r={baseState:n.baseState,firstBaseUpdate:a,lastBaseUpdate:u,shared:n.shared,effects:n.effects},e.updateQueue=r;return}e=r.lastBaseUpdate,e===null?r.firstBaseUpdate=t:e.next=t,r.lastBaseUpdate=t}function ds(e,t,r,n){var a=e.updateQueue;jr=!1;var u=a.firstBaseUpdate,x=a.lastBaseUpdate,E=a.shared.pending;if(E!==null){a.shared.pending=null;var O=E,re=O.next;O.next=null,x===null?u=re:x.next=re,x=O;var fe=e.alternate;fe!==null&&(fe=fe.updateQueue,E=fe.lastBaseUpdate,E!==x&&(E===null?fe.firstBaseUpdate=re:E.next=re,fe.lastBaseUpdate=O))}if(u!==null){var de=a.baseState;x=0,fe=re=O=null,E=u;do{var ce=E.lane,Re=E.eventTime;if((n&ce)===ce){fe!==null&&(fe=fe.next={eventTime:Re,lane:0,tag:E.tag,payload:E.payload,callback:E.callback,next:null});e:{var ze=e,Ae=E;switch(ce=t,Re=r,Ae.tag){case 1:if(ze=Ae.payload,typeof ze=="function"){de=ze.call(Re,de,ce);break e}de=ze;break e;case 3:ze.flags=ze.flags&-65537|128;case 0:if(ze=Ae.payload,ce=typeof ze=="function"?ze.call(Re,de,ce):ze,ce==null)break e;de=G({},de,ce);break e;case 2:jr=!0}}E.callback!==null&&E.lane!==0&&(e.flags|=64,ce=a.effects,ce===null?a.effects=[E]:ce.push(E))}else Re={eventTime:Re,lane:ce,tag:E.tag,payload:E.payload,callback:E.callback,next:null},fe===null?(re=fe=Re,O=de):fe=fe.next=Re,x|=ce;if(E=E.next,E===null){if(E=a.shared.pending,E===null)break;ce=E,E=ce.next,ce.next=null,a.lastBaseUpdate=ce,a.shared.pending=null}}while(!0);if(fe===null&&(O=de),a.baseState=O,a.firstBaseUpdate=re,a.lastBaseUpdate=fe,t=a.shared.interleaved,t!==null){a=t;do x|=a.lane,a=a.next;while(a!==t)}else u===null&&(a.shared.lanes=0);oi|=x,e.lanes=x,e.memoizedState=de}}function pu(e,t,r){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var n=e[t],a=n.callback;if(a!==null){if(n.callback=null,n=r,typeof a!="function")throw Error(s(191,a));a.call(n)}}}var mn={},mr=Gr(mn),gn=Gr(mn),yn=Gr(mn);function ni(e){if(e===mn)throw Error(s(174));return e}function Oo(e,t){switch(nt(yn,t),nt(gn,e),nt(mr,mn),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:we(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=we(t,e)}ot(mr),nt(mr,t)}function Ei(){ot(mr),ot(gn),ot(yn)}function mu(e){ni(yn.current);var t=ni(mr.current),r=we(t,e.type);t!==r&&(nt(gn,e),nt(mr,r))}function No(e){gn.current===e&&(ot(mr),ot(gn))}var ut=Gr(0);function hs(e){for(var t=e;t!==null;){if(t.tag===13){var r=t.memoizedState;if(r!==null&&(r=r.dehydrated,r===null||r.data==="$?"||r.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Vo=[];function Ho(){for(var e=0;e<Vo.length;e++)Vo[e]._workInProgressVersionPrimary=null;Vo.length=0}var ps=y.ReactCurrentDispatcher,Wo=y.ReactCurrentBatchConfig,si=0,ct=null,Bt=null,Rt=null,ms=!1,vn=!1,xn=0,Td=0;function Et(){throw Error(s(321))}function qo(e,t){if(t===null)return!1;for(var r=0;r<t.length&&r<e.length;r++)if(!ar(e[r],t[r]))return!1;return!0}function $o(e,t,r,n,a,u){if(si=u,ct=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,ps.current=e===null||e.memoizedState===null?Ed:_d,e=r(n,a),vn){u=0;do{if(vn=!1,xn=0,25<=u)throw Error(s(301));u+=1,Rt=Bt=null,t.updateQueue=null,ps.current=Dd,e=r(n,a)}while(vn)}if(ps.current=vs,t=Bt!==null&&Bt.next!==null,si=0,Rt=Bt=ct=null,ms=!1,t)throw Error(s(300));return e}function Yo(){var e=xn!==0;return xn=0,e}function gr(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Rt===null?ct.memoizedState=Rt=e:Rt=Rt.next=e,Rt}function rr(){if(Bt===null){var e=ct.alternate;e=e!==null?e.memoizedState:null}else e=Bt.next;var t=Rt===null?ct.memoizedState:Rt.next;if(t!==null)Rt=t,Bt=e;else{if(e===null)throw Error(s(310));Bt=e,e={memoizedState:Bt.memoizedState,baseState:Bt.baseState,baseQueue:Bt.baseQueue,queue:Bt.queue,next:null},Rt===null?ct.memoizedState=Rt=e:Rt=Rt.next=e}return Rt}function Sn(e,t){return typeof t=="function"?t(e):t}function Xo(e){var t=rr(),r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=e;var n=Bt,a=n.baseQueue,u=r.pending;if(u!==null){if(a!==null){var x=a.next;a.next=u.next,u.next=x}n.baseQueue=a=u,r.pending=null}if(a!==null){u=a.next,n=n.baseState;var E=x=null,O=null,re=u;do{var fe=re.lane;if((si&fe)===fe)O!==null&&(O=O.next={lane:0,action:re.action,hasEagerState:re.hasEagerState,eagerState:re.eagerState,next:null}),n=re.hasEagerState?re.eagerState:e(n,re.action);else{var de={lane:fe,action:re.action,hasEagerState:re.hasEagerState,eagerState:re.eagerState,next:null};O===null?(E=O=de,x=n):O=O.next=de,ct.lanes|=fe,oi|=fe}re=re.next}while(re!==null&&re!==u);O===null?x=n:O.next=E,ar(n,t.memoizedState)||(Nt=!0),t.memoizedState=n,t.baseState=x,t.baseQueue=O,r.lastRenderedState=n}if(e=r.interleaved,e!==null){a=e;do u=a.lane,ct.lanes|=u,oi|=u,a=a.next;while(a!==e)}else a===null&&(r.lanes=0);return[t.memoizedState,r.dispatch]}function Ko(e){var t=rr(),r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=e;var n=r.dispatch,a=r.pending,u=t.memoizedState;if(a!==null){r.pending=null;var x=a=a.next;do u=e(u,x.action),x=x.next;while(x!==a);ar(u,t.memoizedState)||(Nt=!0),t.memoizedState=u,t.baseQueue===null&&(t.baseState=u),r.lastRenderedState=u}return[u,n]}function gu(){}function yu(e,t){var r=ct,n=rr(),a=t(),u=!ar(n.memoizedState,a);if(u&&(n.memoizedState=a,Nt=!0),n=n.queue,Qo(Su.bind(null,r,n,e),[e]),n.getSnapshot!==t||u||Rt!==null&&Rt.memoizedState.tag&1){if(r.flags|=2048,wn(9,xu.bind(null,r,n,a,t),void 0,null),bt===null)throw Error(s(349));(si&30)!==0||vu(r,t,a)}return a}function vu(e,t,r){e.flags|=16384,e={getSnapshot:t,value:r},t=ct.updateQueue,t===null?(t={lastEffect:null,stores:null},ct.updateQueue=t,t.stores=[e]):(r=t.stores,r===null?t.stores=[e]:r.push(e))}function xu(e,t,r,n){t.value=r,t.getSnapshot=n,wu(t)&&Mu(e)}function Su(e,t,r){return r(function(){wu(t)&&Mu(e)})}function wu(e){var t=e.getSnapshot;e=e.value;try{var r=t();return!ar(e,r)}catch{return!0}}function Mu(e){var t=Mr(e,1);t!==null&&dr(t,e,1,-1)}function Bu(e){var t=gr();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Sn,lastRenderedState:e},t.queue=e,e=e.dispatch=Ad.bind(null,ct,e),[t.memoizedState,e]}function wn(e,t,r,n){return e={tag:e,create:t,destroy:r,deps:n,next:null},t=ct.updateQueue,t===null?(t={lastEffect:null,stores:null},ct.updateQueue=t,t.lastEffect=e.next=e):(r=t.lastEffect,r===null?t.lastEffect=e.next=e:(n=r.next,r.next=e,e.next=n,t.lastEffect=e)),e}function Pu(){return rr().memoizedState}function gs(e,t,r,n){var a=gr();ct.flags|=e,a.memoizedState=wn(1|t,r,void 0,n===void 0?null:n)}function ys(e,t,r,n){var a=rr();n=n===void 0?null:n;var u=void 0;if(Bt!==null){var x=Bt.memoizedState;if(u=x.destroy,n!==null&&qo(n,x.deps)){a.memoizedState=wn(t,r,u,n);return}}ct.flags|=e,a.memoizedState=wn(1|t,r,u,n)}function Ru(e,t){return gs(8390656,8,e,t)}function Qo(e,t){return ys(2048,8,e,t)}function bu(e,t){return ys(4,2,e,t)}function ku(e,t){return ys(4,4,e,t)}function Cu(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Tu(e,t,r){return r=r!=null?r.concat([e]):null,ys(4,4,Cu.bind(null,t,e),r)}function Zo(){}function zu(e,t){var r=rr();t=t===void 0?null:t;var n=r.memoizedState;return n!==null&&t!==null&&qo(t,n[1])?n[0]:(r.memoizedState=[e,t],e)}function Fu(e,t){var r=rr();t=t===void 0?null:t;var n=r.memoizedState;return n!==null&&t!==null&&qo(t,n[1])?n[0]:(e=e(),r.memoizedState=[e,t],e)}function Au(e,t,r){return(si&21)===0?(e.baseState&&(e.baseState=!1,Nt=!0),e.memoizedState=r):(ar(r,t)||(r=ll(),ct.lanes|=r,oi|=r,e.baseState=!0),t)}function zd(e,t){var r=it;it=r!==0&&4>r?r:4,e(!0);var n=Wo.transition;Wo.transition={};try{e(!1),t()}finally{it=r,Wo.transition=n}}function Eu(){return rr().memoizedState}function Fd(e,t,r){var n=Wr(e);if(r={lane:n,action:r,hasEagerState:!1,eagerState:null,next:null},_u(e))Du(t,r);else if(r=fu(e,t,r,n),r!==null){var a=Lt();dr(r,e,n,a),Iu(r,t,n)}}function Ad(e,t,r){var n=Wr(e),a={lane:n,action:r,hasEagerState:!1,eagerState:null,next:null};if(_u(e))Du(t,a);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=t.lastRenderedReducer,u!==null))try{var x=t.lastRenderedState,E=u(x,r);if(a.hasEagerState=!0,a.eagerState=E,ar(E,x)){var O=t.interleaved;O===null?(a.next=a,Uo(t)):(a.next=O.next,O.next=a),t.interleaved=a;return}}catch{}finally{}r=fu(e,t,a,n),r!==null&&(a=Lt(),dr(r,e,n,a),Iu(r,t,n))}}function _u(e){var t=e.alternate;return e===ct||t!==null&&t===ct}function Du(e,t){vn=ms=!0;var r=e.pending;r===null?t.next=t:(t.next=r.next,r.next=t),e.pending=t}function Iu(e,t,r){if((r&4194240)!==0){var n=t.lanes;n&=e.pendingLanes,r|=n,t.lanes=r,Js(e,r)}}var vs={readContext:tr,useCallback:Et,useContext:Et,useEffect:Et,useImperativeHandle:Et,useInsertionEffect:Et,useLayoutEffect:Et,useMemo:Et,useReducer:Et,useRef:Et,useState:Et,useDebugValue:Et,useDeferredValue:Et,useTransition:Et,useMutableSource:Et,useSyncExternalStore:Et,useId:Et,unstable_isNewReconciler:!1},Ed={readContext:tr,useCallback:function(e,t){return gr().memoizedState=[e,t===void 0?null:t],e},useContext:tr,useEffect:Ru,useImperativeHandle:function(e,t,r){return r=r!=null?r.concat([e]):null,gs(4194308,4,Cu.bind(null,t,e),r)},useLayoutEffect:function(e,t){return gs(4194308,4,e,t)},useInsertionEffect:function(e,t){return gs(4,2,e,t)},useMemo:function(e,t){var r=gr();return t=t===void 0?null:t,e=e(),r.memoizedState=[e,t],e},useReducer:function(e,t,r){var n=gr();return t=r!==void 0?r(t):t,n.memoizedState=n.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},n.queue=e,e=e.dispatch=Fd.bind(null,ct,e),[n.memoizedState,e]},useRef:function(e){var t=gr();return e={current:e},t.memoizedState=e},useState:Bu,useDebugValue:Zo,useDeferredValue:function(e){return gr().memoizedState=e},useTransition:function(){var e=Bu(!1),t=e[0];return e=zd.bind(null,e[1]),gr().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,r){var n=ct,a=gr();if(at){if(r===void 0)throw Error(s(407));r=r()}else{if(r=t(),bt===null)throw Error(s(349));(si&30)!==0||vu(n,t,r)}a.memoizedState=r;var u={value:r,getSnapshot:t};return a.queue=u,Ru(Su.bind(null,n,u,e),[e]),n.flags|=2048,wn(9,xu.bind(null,n,u,r,t),void 0,null),r},useId:function(){var e=gr(),t=bt.identifierPrefix;if(at){var r=wr,n=Sr;r=(n&~(1<<32-or(n)-1)).toString(32)+r,t=":"+t+"R"+r,r=xn++,0<r&&(t+="H"+r.toString(32)),t+=":"}else r=Td++,t=":"+t+"r"+r.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},_d={readContext:tr,useCallback:zu,useContext:tr,useEffect:Qo,useImperativeHandle:Tu,useInsertionEffect:bu,useLayoutEffect:ku,useMemo:Fu,useReducer:Xo,useRef:Pu,useState:function(){return Xo(Sn)},useDebugValue:Zo,useDeferredValue:function(e){var t=rr();return Au(t,Bt.memoizedState,e)},useTransition:function(){var e=Xo(Sn)[0],t=rr().memoizedState;return[e,t]},useMutableSource:gu,useSyncExternalStore:yu,useId:Eu,unstable_isNewReconciler:!1},Dd={readContext:tr,useCallback:zu,useContext:tr,useEffect:Qo,useImperativeHandle:Tu,useInsertionEffect:bu,useLayoutEffect:ku,useMemo:Fu,useReducer:Ko,useRef:Pu,useState:function(){return Ko(Sn)},useDebugValue:Zo,useDeferredValue:function(e){var t=rr();return Bt===null?t.memoizedState=e:Au(t,Bt.memoizedState,e)},useTransition:function(){var e=Ko(Sn)[0],t=rr().memoizedState;return[e,t]},useMutableSource:gu,useSyncExternalStore:yu,useId:Eu,unstable_isNewReconciler:!1};function ur(e,t){if(e&&e.defaultProps){t=G({},t),e=e.defaultProps;for(var r in e)t[r]===void 0&&(t[r]=e[r]);return t}return t}function Jo(e,t,r,n){t=e.memoizedState,r=r(n,t),r=r==null?t:G({},t,r),e.memoizedState=r,e.lanes===0&&(e.updateQueue.baseState=r)}var xs={isMounted:function(e){return(e=e._reactInternals)?Zr(e)===e:!1},enqueueSetState:function(e,t,r){e=e._reactInternals;var n=Lt(),a=Wr(e),u=Br(n,a);u.payload=t,r!=null&&(u.callback=r),t=Or(e,u,a),t!==null&&(dr(t,e,a,n),fs(t,e,a))},enqueueReplaceState:function(e,t,r){e=e._reactInternals;var n=Lt(),a=Wr(e),u=Br(n,a);u.tag=1,u.payload=t,r!=null&&(u.callback=r),t=Or(e,u,a),t!==null&&(dr(t,e,a,n),fs(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var r=Lt(),n=Wr(e),a=Br(r,n);a.tag=2,t!=null&&(a.callback=t),t=Or(e,a,n),t!==null&&(dr(t,e,n,r),fs(t,e,n))}};function Gu(e,t,r,n,a,u,x){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(n,u,x):t.prototype&&t.prototype.isPureReactComponent?!an(r,n)||!an(a,u):!0}function Lu(e,t,r){var n=!1,a=Lr,u=t.contextType;return typeof u=="object"&&u!==null?u=tr(u):(a=Ot(t)?ei:At.current,n=t.contextTypes,u=(n=n!=null)?bi(e,a):Lr),t=new t(r,u),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=xs,e.stateNode=t,t._reactInternals=e,n&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=a,e.__reactInternalMemoizedMaskedChildContext=u),t}function Uu(e,t,r,n){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(r,n),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(r,n),t.state!==e&&xs.enqueueReplaceState(t,t.state,null)}function ea(e,t,r,n){var a=e.stateNode;a.props=r,a.state=e.memoizedState,a.refs={},jo(e);var u=t.contextType;typeof u=="object"&&u!==null?a.context=tr(u):(u=Ot(t)?ei:At.current,a.context=bi(e,u)),a.state=e.memoizedState,u=t.getDerivedStateFromProps,typeof u=="function"&&(Jo(e,t,u,r),a.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof a.getSnapshotBeforeUpdate=="function"||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(t=a.state,typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount(),t!==a.state&&xs.enqueueReplaceState(a,a.state,null),ds(e,r,a,n),a.state=e.memoizedState),typeof a.componentDidMount=="function"&&(e.flags|=4194308)}function _i(e,t){try{var r="",n=t;do r+=J(n),n=n.return;while(n);var a=r}catch(u){a=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:t,stack:a,digest:null}}function ta(e,t,r){return{value:e,source:null,stack:r??null,digest:t??null}}function ra(e,t){try{console.error(t.value)}catch(r){setTimeout(function(){throw r})}}var Id=typeof WeakMap=="function"?WeakMap:Map;function ju(e,t,r){r=Br(-1,r),r.tag=3,r.payload={element:null};var n=t.value;return r.callback=function(){bs||(bs=!0,ya=n),ra(e,t)},r}function Ou(e,t,r){r=Br(-1,r),r.tag=3;var n=e.type.getDerivedStateFromError;if(typeof n=="function"){var a=t.value;r.payload=function(){return n(a)},r.callback=function(){ra(e,t)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch=="function"&&(r.callback=function(){ra(e,t),typeof n!="function"&&(Vr===null?Vr=new Set([this]):Vr.add(this));var x=t.stack;this.componentDidCatch(t.value,{componentStack:x!==null?x:""})}),r}function Nu(e,t,r){var n=e.pingCache;if(n===null){n=e.pingCache=new Id;var a=new Set;n.set(t,a)}else a=n.get(t),a===void 0&&(a=new Set,n.set(t,a));a.has(r)||(a.add(r),e=Kd.bind(null,e,t,r),t.then(e,e))}function Vu(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function Hu(e,t,r,n,a){return(e.mode&1)===0?(e===t?e.flags|=65536:(e.flags|=128,r.flags|=131072,r.flags&=-52805,r.tag===1&&(r.alternate===null?r.tag=17:(t=Br(-1,1),t.tag=2,Or(r,t,1))),r.lanes|=1),e):(e.flags|=65536,e.lanes=a,e)}var Gd=y.ReactCurrentOwner,Nt=!1;function Gt(e,t,r,n){t.child=e===null?cu(t,null,r,n):zi(t,e.child,r,n)}function Wu(e,t,r,n,a){r=r.render;var u=t.ref;return Ai(t,a),n=$o(e,t,r,n,u,a),r=Yo(),e!==null&&!Nt?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,Pr(e,t,a)):(at&&r&&zo(t),t.flags|=1,Gt(e,t,n,a),t.child)}function qu(e,t,r,n,a){if(e===null){var u=r.type;return typeof u=="function"&&!Pa(u)&&u.defaultProps===void 0&&r.compare===null&&r.defaultProps===void 0?(t.tag=15,t.type=u,$u(e,t,u,n,a)):(e=As(r.type,null,n,t,t.mode,a),e.ref=t.ref,e.return=t,t.child=e)}if(u=e.child,(e.lanes&a)===0){var x=u.memoizedProps;if(r=r.compare,r=r!==null?r:an,r(x,n)&&e.ref===t.ref)return Pr(e,t,a)}return t.flags|=1,e=$r(u,n),e.ref=t.ref,e.return=t,t.child=e}function $u(e,t,r,n,a){if(e!==null){var u=e.memoizedProps;if(an(u,n)&&e.ref===t.ref)if(Nt=!1,t.pendingProps=n=u,(e.lanes&a)!==0)(e.flags&131072)!==0&&(Nt=!0);else return t.lanes=e.lanes,Pr(e,t,a)}return ia(e,t,r,n,a)}function Yu(e,t,r){var n=t.pendingProps,a=n.children,u=e!==null?e.memoizedState:null;if(n.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},nt(Ii,Qt),Qt|=r;else{if((r&1073741824)===0)return e=u!==null?u.baseLanes|r:r,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,nt(Ii,Qt),Qt|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},n=u!==null?u.baseLanes:r,nt(Ii,Qt),Qt|=n}else u!==null?(n=u.baseLanes|r,t.memoizedState=null):n=r,nt(Ii,Qt),Qt|=n;return Gt(e,t,a,r),t.child}function Xu(e,t){var r=t.ref;(e===null&&r!==null||e!==null&&e.ref!==r)&&(t.flags|=512,t.flags|=2097152)}function ia(e,t,r,n,a){var u=Ot(r)?ei:At.current;return u=bi(t,u),Ai(t,a),r=$o(e,t,r,n,u,a),n=Yo(),e!==null&&!Nt?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,Pr(e,t,a)):(at&&n&&zo(t),t.flags|=1,Gt(e,t,r,a),t.child)}function Ku(e,t,r,n,a){if(Ot(r)){var u=!0;is(t)}else u=!1;if(Ai(t,a),t.stateNode===null)ws(e,t),Lu(t,r,n),ea(t,r,n,a),n=!0;else if(e===null){var x=t.stateNode,E=t.memoizedProps;x.props=E;var O=x.context,re=r.contextType;typeof re=="object"&&re!==null?re=tr(re):(re=Ot(r)?ei:At.current,re=bi(t,re));var fe=r.getDerivedStateFromProps,de=typeof fe=="function"||typeof x.getSnapshotBeforeUpdate=="function";de||typeof x.UNSAFE_componentWillReceiveProps!="function"&&typeof x.componentWillReceiveProps!="function"||(E!==n||O!==re)&&Uu(t,x,n,re),jr=!1;var ce=t.memoizedState;x.state=ce,ds(t,n,x,a),O=t.memoizedState,E!==n||ce!==O||jt.current||jr?(typeof fe=="function"&&(Jo(t,r,fe,n),O=t.memoizedState),(E=jr||Gu(t,r,E,n,ce,O,re))?(de||typeof x.UNSAFE_componentWillMount!="function"&&typeof x.componentWillMount!="function"||(typeof x.componentWillMount=="function"&&x.componentWillMount(),typeof x.UNSAFE_componentWillMount=="function"&&x.UNSAFE_componentWillMount()),typeof x.componentDidMount=="function"&&(t.flags|=4194308)):(typeof x.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=n,t.memoizedState=O),x.props=n,x.state=O,x.context=re,n=E):(typeof x.componentDidMount=="function"&&(t.flags|=4194308),n=!1)}else{x=t.stateNode,du(e,t),E=t.memoizedProps,re=t.type===t.elementType?E:ur(t.type,E),x.props=re,de=t.pendingProps,ce=x.context,O=r.contextType,typeof O=="object"&&O!==null?O=tr(O):(O=Ot(r)?ei:At.current,O=bi(t,O));var Re=r.getDerivedStateFromProps;(fe=typeof Re=="function"||typeof x.getSnapshotBeforeUpdate=="function")||typeof x.UNSAFE_componentWillReceiveProps!="function"&&typeof x.componentWillReceiveProps!="function"||(E!==de||ce!==O)&&Uu(t,x,n,O),jr=!1,ce=t.memoizedState,x.state=ce,ds(t,n,x,a);var ze=t.memoizedState;E!==de||ce!==ze||jt.current||jr?(typeof Re=="function"&&(Jo(t,r,Re,n),ze=t.memoizedState),(re=jr||Gu(t,r,re,n,ce,ze,O)||!1)?(fe||typeof x.UNSAFE_componentWillUpdate!="function"&&typeof x.componentWillUpdate!="function"||(typeof x.componentWillUpdate=="function"&&x.componentWillUpdate(n,ze,O),typeof x.UNSAFE_componentWillUpdate=="function"&&x.UNSAFE_componentWillUpdate(n,ze,O)),typeof x.componentDidUpdate=="function"&&(t.flags|=4),typeof x.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof x.componentDidUpdate!="function"||E===e.memoizedProps&&ce===e.memoizedState||(t.flags|=4),typeof x.getSnapshotBeforeUpdate!="function"||E===e.memoizedProps&&ce===e.memoizedState||(t.flags|=1024),t.memoizedProps=n,t.memoizedState=ze),x.props=n,x.state=ze,x.context=O,n=re):(typeof x.componentDidUpdate!="function"||E===e.memoizedProps&&ce===e.memoizedState||(t.flags|=4),typeof x.getSnapshotBeforeUpdate!="function"||E===e.memoizedProps&&ce===e.memoizedState||(t.flags|=1024),n=!1)}return na(e,t,r,n,u,a)}function na(e,t,r,n,a,u){Xu(e,t);var x=(t.flags&128)!==0;if(!n&&!x)return a&&tu(t,r,!1),Pr(e,t,u);n=t.stateNode,Gd.current=t;var E=x&&typeof r.getDerivedStateFromError!="function"?null:n.render();return t.flags|=1,e!==null&&x?(t.child=zi(t,e.child,null,u),t.child=zi(t,null,E,u)):Gt(e,t,E,u),t.memoizedState=n.state,a&&tu(t,r,!0),t.child}function Qu(e){var t=e.stateNode;t.pendingContext?Jl(e,t.pendingContext,t.pendingContext!==t.context):t.context&&Jl(e,t.context,!1),Oo(e,t.containerInfo)}function Zu(e,t,r,n,a){return Ti(),_o(a),t.flags|=256,Gt(e,t,r,n),t.child}var sa={dehydrated:null,treeContext:null,retryLane:0};function oa(e){return{baseLanes:e,cachePool:null,transitions:null}}function Ju(e,t,r){var n=t.pendingProps,a=ut.current,u=!1,x=(t.flags&128)!==0,E;if((E=x)||(E=e!==null&&e.memoizedState===null?!1:(a&2)!==0),E?(u=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(a|=1),nt(ut,a&1),e===null)return Eo(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?((t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null):(x=n.children,e=n.fallback,u?(n=t.mode,u=t.child,x={mode:"hidden",children:x},(n&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=x):u=Es(x,n,0,null),e=ci(e,n,r,null),u.return=t,e.return=t,u.sibling=e,t.child=u,t.child.memoizedState=oa(r),t.memoizedState=sa,e):aa(t,x));if(a=e.memoizedState,a!==null&&(E=a.dehydrated,E!==null))return Ld(e,t,x,n,E,a,r);if(u){u=n.fallback,x=t.mode,a=e.child,E=a.sibling;var O={mode:"hidden",children:n.children};return(x&1)===0&&t.child!==a?(n=t.child,n.childLanes=0,n.pendingProps=O,t.deletions=null):(n=$r(a,O),n.subtreeFlags=a.subtreeFlags&14680064),E!==null?u=$r(E,u):(u=ci(u,x,r,null),u.flags|=2),u.return=t,n.return=t,n.sibling=u,t.child=n,n=u,u=t.child,x=e.child.memoizedState,x=x===null?oa(r):{baseLanes:x.baseLanes|r,cachePool:null,transitions:x.transitions},u.memoizedState=x,u.childLanes=e.childLanes&~r,t.memoizedState=sa,n}return u=e.child,e=u.sibling,n=$r(u,{mode:"visible",children:n.children}),(t.mode&1)===0&&(n.lanes=r),n.return=t,n.sibling=null,e!==null&&(r=t.deletions,r===null?(t.deletions=[e],t.flags|=16):r.push(e)),t.child=n,t.memoizedState=null,n}function aa(e,t){return t=Es({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function Ss(e,t,r,n){return n!==null&&_o(n),zi(t,e.child,null,r),e=aa(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Ld(e,t,r,n,a,u,x){if(r)return t.flags&256?(t.flags&=-257,n=ta(Error(s(422))),Ss(e,t,x,n)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(u=n.fallback,a=t.mode,n=Es({mode:"visible",children:n.children},a,0,null),u=ci(u,a,x,null),u.flags|=2,n.return=t,u.return=t,n.sibling=u,t.child=n,(t.mode&1)!==0&&zi(t,e.child,null,x),t.child.memoizedState=oa(x),t.memoizedState=sa,u);if((t.mode&1)===0)return Ss(e,t,x,null);if(a.data==="$!"){if(n=a.nextSibling&&a.nextSibling.dataset,n)var E=n.dgst;return n=E,u=Error(s(419)),n=ta(u,n,void 0),Ss(e,t,x,n)}if(E=(x&e.childLanes)!==0,Nt||E){if(n=bt,n!==null){switch(x&-x){case 4:a=2;break;case 16:a=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:a=32;break;case 536870912:a=268435456;break;default:a=0}a=(a&(n.suspendedLanes|x))!==0?0:a,a!==0&&a!==u.retryLane&&(u.retryLane=a,Mr(e,a),dr(n,e,a,-1))}return Ba(),n=ta(Error(s(421))),Ss(e,t,x,n)}return a.data==="$?"?(t.flags|=128,t.child=e.child,t=Qd.bind(null,e),a._reactRetry=t,null):(e=u.treeContext,Kt=Ir(a.nextSibling),Xt=t,at=!0,lr=null,e!==null&&(Jt[er++]=Sr,Jt[er++]=wr,Jt[er++]=ti,Sr=e.id,wr=e.overflow,ti=t),t=aa(t,n.children),t.flags|=4096,t)}function ec(e,t,r){e.lanes|=t;var n=e.alternate;n!==null&&(n.lanes|=t),Lo(e.return,t,r)}function la(e,t,r,n,a){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:n,tail:r,tailMode:a}:(u.isBackwards=t,u.rendering=null,u.renderingStartTime=0,u.last=n,u.tail=r,u.tailMode=a)}function tc(e,t,r){var n=t.pendingProps,a=n.revealOrder,u=n.tail;if(Gt(e,t,n.children,r),n=ut.current,(n&2)!==0)n=n&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&ec(e,r,t);else if(e.tag===19)ec(e,r,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}n&=1}if(nt(ut,n),(t.mode&1)===0)t.memoizedState=null;else switch(a){case"forwards":for(r=t.child,a=null;r!==null;)e=r.alternate,e!==null&&hs(e)===null&&(a=r),r=r.sibling;r=a,r===null?(a=t.child,t.child=null):(a=r.sibling,r.sibling=null),la(t,!1,a,r,u);break;case"backwards":for(r=null,a=t.child,t.child=null;a!==null;){if(e=a.alternate,e!==null&&hs(e)===null){t.child=a;break}e=a.sibling,a.sibling=r,r=a,a=e}la(t,!0,r,null,u);break;case"together":la(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function ws(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function Pr(e,t,r){if(e!==null&&(t.dependencies=e.dependencies),oi|=t.lanes,(r&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,r=$r(e,e.pendingProps),t.child=r,r.return=t;e.sibling!==null;)e=e.sibling,r=r.sibling=$r(e,e.pendingProps),r.return=t;r.sibling=null}return t.child}function Ud(e,t,r){switch(t.tag){case 3:Qu(t),Ti();break;case 5:mu(t);break;case 1:Ot(t.type)&&is(t);break;case 4:Oo(t,t.stateNode.containerInfo);break;case 10:var n=t.type._context,a=t.memoizedProps.value;nt(us,n._currentValue),n._currentValue=a;break;case 13:if(n=t.memoizedState,n!==null)return n.dehydrated!==null?(nt(ut,ut.current&1),t.flags|=128,null):(r&t.child.childLanes)!==0?Ju(e,t,r):(nt(ut,ut.current&1),e=Pr(e,t,r),e!==null?e.sibling:null);nt(ut,ut.current&1);break;case 19:if(n=(r&t.childLanes)!==0,(e.flags&128)!==0){if(n)return tc(e,t,r);t.flags|=128}if(a=t.memoizedState,a!==null&&(a.rendering=null,a.tail=null,a.lastEffect=null),nt(ut,ut.current),n)break;return null;case 22:case 23:return t.lanes=0,Yu(e,t,r)}return Pr(e,t,r)}var rc,ua,ic,nc;rc=function(e,t){for(var r=t.child;r!==null;){if(r.tag===5||r.tag===6)e.appendChild(r.stateNode);else if(r.tag!==4&&r.child!==null){r.child.return=r,r=r.child;continue}if(r===t)break;for(;r.sibling===null;){if(r.return===null||r.return===t)return;r=r.return}r.sibling.return=r.return,r=r.sibling}},ua=function(){},ic=function(e,t,r,n){var a=e.memoizedProps;if(a!==n){e=t.stateNode,ni(mr.current);var u=null;switch(r){case"input":a=be(e,a),n=be(e,n),u=[];break;case"select":a=G({},a,{value:void 0}),n=G({},n,{value:void 0}),u=[];break;case"textarea":a=ye(e,a),n=ye(e,n),u=[];break;default:typeof a.onClick!="function"&&typeof n.onClick=="function"&&(e.onclick=es)}Xe(r,n);var x;r=null;for(re in a)if(!n.hasOwnProperty(re)&&a.hasOwnProperty(re)&&a[re]!=null)if(re==="style"){var E=a[re];for(x in E)E.hasOwnProperty(x)&&(r||(r={}),r[x]="")}else re!=="dangerouslySetInnerHTML"&&re!=="children"&&re!=="suppressContentEditableWarning"&&re!=="suppressHydrationWarning"&&re!=="autoFocus"&&(l.hasOwnProperty(re)?u||(u=[]):(u=u||[]).push(re,null));for(re in n){var O=n[re];if(E=a!=null?a[re]:void 0,n.hasOwnProperty(re)&&O!==E&&(O!=null||E!=null))if(re==="style")if(E){for(x in E)!E.hasOwnProperty(x)||O&&O.hasOwnProperty(x)||(r||(r={}),r[x]="");for(x in O)O.hasOwnProperty(x)&&E[x]!==O[x]&&(r||(r={}),r[x]=O[x])}else r||(u||(u=[]),u.push(re,r)),r=O;else re==="dangerouslySetInnerHTML"?(O=O?O.__html:void 0,E=E?E.__html:void 0,O!=null&&E!==O&&(u=u||[]).push(re,O)):re==="children"?typeof O!="string"&&typeof O!="number"||(u=u||[]).push(re,""+O):re!=="suppressContentEditableWarning"&&re!=="suppressHydrationWarning"&&(l.hasOwnProperty(re)?(O!=null&&re==="onScroll"&&st("scroll",e),u||E===O||(u=[])):(u=u||[]).push(re,O))}r&&(u=u||[]).push("style",r);var re=u;(t.updateQueue=re)&&(t.flags|=4)}},nc=function(e,t,r,n){r!==n&&(t.flags|=4)};function Mn(e,t){if(!at)switch(e.tailMode){case"hidden":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?e.tail=null:r.sibling=null;break;case"collapsed":r=e.tail;for(var n=null;r!==null;)r.alternate!==null&&(n=r),r=r.sibling;n===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:n.sibling=null}}function _t(e){var t=e.alternate!==null&&e.alternate.child===e.child,r=0,n=0;if(t)for(var a=e.child;a!==null;)r|=a.lanes|a.childLanes,n|=a.subtreeFlags&14680064,n|=a.flags&14680064,a.return=e,a=a.sibling;else for(a=e.child;a!==null;)r|=a.lanes|a.childLanes,n|=a.subtreeFlags,n|=a.flags,a.return=e,a=a.sibling;return e.subtreeFlags|=n,e.childLanes=r,t}function jd(e,t,r){var n=t.pendingProps;switch(Fo(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return _t(t),null;case 1:return Ot(t.type)&&rs(),_t(t),null;case 3:return n=t.stateNode,Ei(),ot(jt),ot(At),Ho(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(as(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,lr!==null&&(Sa(lr),lr=null))),ua(e,t),_t(t),null;case 5:No(t);var a=ni(yn.current);if(r=t.type,e!==null&&t.stateNode!=null)ic(e,t,r,n,a),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!n){if(t.stateNode===null)throw Error(s(166));return _t(t),null}if(e=ni(mr.current),as(t)){n=t.stateNode,r=t.type;var u=t.memoizedProps;switch(n[pr]=t,n[dn]=u,e=(t.mode&1)!==0,r){case"dialog":st("cancel",n),st("close",n);break;case"iframe":case"object":case"embed":st("load",n);break;case"video":case"audio":for(a=0;a<un.length;a++)st(un[a],n);break;case"source":st("error",n);break;case"img":case"image":case"link":st("error",n),st("load",n);break;case"details":st("toggle",n);break;case"input":Ce(n,u),st("invalid",n);break;case"select":n._wrapperState={wasMultiple:!!u.multiple},st("invalid",n);break;case"textarea":Pe(n,u),st("invalid",n)}Xe(r,u),a=null;for(var x in u)if(u.hasOwnProperty(x)){var E=u[x];x==="children"?typeof E=="string"?n.textContent!==E&&(u.suppressHydrationWarning!==!0&&Jn(n.textContent,E,e),a=["children",E]):typeof E=="number"&&n.textContent!==""+E&&(u.suppressHydrationWarning!==!0&&Jn(n.textContent,E,e),a=["children",""+E]):l.hasOwnProperty(x)&&E!=null&&x==="onScroll"&&st("scroll",n)}switch(r){case"input":ae(n),Ie(n,u,!0);break;case"textarea":ae(n),xe(n);break;case"select":case"option":break;default:typeof u.onClick=="function"&&(n.onclick=es)}n=a,t.updateQueue=n,n!==null&&(t.flags|=4)}else{x=a.nodeType===9?a:a.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=he(r)),e==="http://www.w3.org/1999/xhtml"?r==="script"?(e=x.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof n.is=="string"?e=x.createElement(r,{is:n.is}):(e=x.createElement(r),r==="select"&&(x=e,n.multiple?x.multiple=!0:n.size&&(x.size=n.size))):e=x.createElementNS(e,r),e[pr]=t,e[dn]=n,rc(e,t,!1,!1),t.stateNode=e;e:{switch(x=ve(r,n),r){case"dialog":st("cancel",e),st("close",e),a=n;break;case"iframe":case"object":case"embed":st("load",e),a=n;break;case"video":case"audio":for(a=0;a<un.length;a++)st(un[a],e);a=n;break;case"source":st("error",e),a=n;break;case"img":case"image":case"link":st("error",e),st("load",e),a=n;break;case"details":st("toggle",e),a=n;break;case"input":Ce(e,n),a=be(e,n),st("invalid",e);break;case"option":a=n;break;case"select":e._wrapperState={wasMultiple:!!n.multiple},a=G({},n,{value:void 0}),st("invalid",e);break;case"textarea":Pe(e,n),a=ye(e,n),st("invalid",e);break;default:a=n}Xe(r,a),E=a;for(u in E)if(E.hasOwnProperty(u)){var O=E[u];u==="style"?Be(e,O):u==="dangerouslySetInnerHTML"?(O=O?O.__html:void 0,O!=null&&Ne(e,O)):u==="children"?typeof O=="string"?(r!=="textarea"||O!=="")&&rt(e,O):typeof O=="number"&&rt(e,""+O):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(l.hasOwnProperty(u)?O!=null&&u==="onScroll"&&st("scroll",e):O!=null&&C(e,u,O,x))}switch(r){case"input":ae(e),Ie(e,n,!1);break;case"textarea":ae(e),xe(e);break;case"option":n.value!=null&&e.setAttribute("value",""+le(n.value));break;case"select":e.multiple=!!n.multiple,u=n.value,u!=null?se(e,!!n.multiple,u,!1):n.defaultValue!=null&&se(e,!!n.multiple,n.defaultValue,!0);break;default:typeof a.onClick=="function"&&(e.onclick=es)}switch(r){case"button":case"input":case"select":case"textarea":n=!!n.autoFocus;break e;case"img":n=!0;break e;default:n=!1}}n&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return _t(t),null;case 6:if(e&&t.stateNode!=null)nc(e,t,e.memoizedProps,n);else{if(typeof n!="string"&&t.stateNode===null)throw Error(s(166));if(r=ni(yn.current),ni(mr.current),as(t)){if(n=t.stateNode,r=t.memoizedProps,n[pr]=t,(u=n.nodeValue!==r)&&(e=Xt,e!==null))switch(e.tag){case 3:Jn(n.nodeValue,r,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&Jn(n.nodeValue,r,(e.mode&1)!==0)}u&&(t.flags|=4)}else n=(r.nodeType===9?r:r.ownerDocument).createTextNode(n),n[pr]=t,t.stateNode=n}return _t(t),null;case 13:if(ot(ut),n=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(at&&Kt!==null&&(t.mode&1)!==0&&(t.flags&128)===0)au(),Ti(),t.flags|=98560,u=!1;else if(u=as(t),n!==null&&n.dehydrated!==null){if(e===null){if(!u)throw Error(s(318));if(u=t.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[pr]=t}else Ti(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;_t(t),u=!1}else lr!==null&&(Sa(lr),lr=null),u=!0;if(!u)return t.flags&65536?t:null}return(t.flags&128)!==0?(t.lanes=r,t):(n=n!==null,n!==(e!==null&&e.memoizedState!==null)&&n&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(ut.current&1)!==0?Pt===0&&(Pt=3):Ba())),t.updateQueue!==null&&(t.flags|=4),_t(t),null);case 4:return Ei(),ua(e,t),e===null&&cn(t.stateNode.containerInfo),_t(t),null;case 10:return Go(t.type._context),_t(t),null;case 17:return Ot(t.type)&&rs(),_t(t),null;case 19:if(ot(ut),u=t.memoizedState,u===null)return _t(t),null;if(n=(t.flags&128)!==0,x=u.rendering,x===null)if(n)Mn(u,!1);else{if(Pt!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(x=hs(e),x!==null){for(t.flags|=128,Mn(u,!1),n=x.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),t.subtreeFlags=0,n=r,r=t.child;r!==null;)u=r,e=n,u.flags&=14680066,x=u.alternate,x===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=x.childLanes,u.lanes=x.lanes,u.child=x.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=x.memoizedProps,u.memoizedState=x.memoizedState,u.updateQueue=x.updateQueue,u.type=x.type,e=x.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),r=r.sibling;return nt(ut,ut.current&1|2),t.child}e=e.sibling}u.tail!==null&&pt()>Gi&&(t.flags|=128,n=!0,Mn(u,!1),t.lanes=4194304)}else{if(!n)if(e=hs(x),e!==null){if(t.flags|=128,n=!0,r=e.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),Mn(u,!0),u.tail===null&&u.tailMode==="hidden"&&!x.alternate&&!at)return _t(t),null}else 2*pt()-u.renderingStartTime>Gi&&r!==1073741824&&(t.flags|=128,n=!0,Mn(u,!1),t.lanes=4194304);u.isBackwards?(x.sibling=t.child,t.child=x):(r=u.last,r!==null?r.sibling=x:t.child=x,u.last=x)}return u.tail!==null?(t=u.tail,u.rendering=t,u.tail=t.sibling,u.renderingStartTime=pt(),t.sibling=null,r=ut.current,nt(ut,n?r&1|2:r&1),t):(_t(t),null);case 22:case 23:return Ma(),n=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==n&&(t.flags|=8192),n&&(t.mode&1)!==0?(Qt&1073741824)!==0&&(_t(t),t.subtreeFlags&6&&(t.flags|=8192)):_t(t),null;case 24:return null;case 25:return null}throw Error(s(156,t.tag))}function Od(e,t){switch(Fo(t),t.tag){case 1:return Ot(t.type)&&rs(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Ei(),ot(jt),ot(At),Ho(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return No(t),null;case 13:if(ot(ut),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));Ti()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return ot(ut),null;case 4:return Ei(),null;case 10:return Go(t.type._context),null;case 22:case 23:return Ma(),null;case 24:return null;default:return null}}var Ms=!1,Dt=!1,Nd=typeof WeakSet=="function"?WeakSet:Set,Te=null;function Di(e,t){var r=e.ref;if(r!==null)if(typeof r=="function")try{r(null)}catch(n){ft(e,t,n)}else r.current=null}function ca(e,t,r){try{r()}catch(n){ft(e,t,n)}}var sc=!1;function Vd(e,t){if(Mo=Nn,e=Gl(),po(e)){if("selectionStart"in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var n=r.getSelection&&r.getSelection();if(n&&n.rangeCount!==0){r=n.anchorNode;var a=n.anchorOffset,u=n.focusNode;n=n.focusOffset;try{r.nodeType,u.nodeType}catch{r=null;break e}var x=0,E=-1,O=-1,re=0,fe=0,de=e,ce=null;t:for(;;){for(var Re;de!==r||a!==0&&de.nodeType!==3||(E=x+a),de!==u||n!==0&&de.nodeType!==3||(O=x+n),de.nodeType===3&&(x+=de.nodeValue.length),(Re=de.firstChild)!==null;)ce=de,de=Re;for(;;){if(de===e)break t;if(ce===r&&++re===a&&(E=x),ce===u&&++fe===n&&(O=x),(Re=de.nextSibling)!==null)break;de=ce,ce=de.parentNode}de=Re}r=E===-1||O===-1?null:{start:E,end:O}}else r=null}r=r||{start:0,end:0}}else r=null;for(Bo={focusedElem:e,selectionRange:r},Nn=!1,Te=t;Te!==null;)if(t=Te,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,Te=e;else for(;Te!==null;){t=Te;try{var ze=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(ze!==null){var Ae=ze.memoizedProps,mt=ze.memoizedState,Z=t.stateNode,$=Z.getSnapshotBeforeUpdate(t.elementType===t.type?Ae:ur(t.type,Ae),mt);Z.__reactInternalSnapshotBeforeUpdate=$}break;case 3:var ee=t.stateNode.containerInfo;ee.nodeType===1?ee.textContent="":ee.nodeType===9&&ee.documentElement&&ee.removeChild(ee.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(s(163))}}catch(ge){ft(t,t.return,ge)}if(e=t.sibling,e!==null){e.return=t.return,Te=e;break}Te=t.return}return ze=sc,sc=!1,ze}function Bn(e,t,r){var n=t.updateQueue;if(n=n!==null?n.lastEffect:null,n!==null){var a=n=n.next;do{if((a.tag&e)===e){var u=a.destroy;a.destroy=void 0,u!==void 0&&ca(t,r,u)}a=a.next}while(a!==n)}}function Bs(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var r=t=t.next;do{if((r.tag&e)===e){var n=r.create;r.destroy=n()}r=r.next}while(r!==t)}}function fa(e){var t=e.ref;if(t!==null){var r=e.stateNode;switch(e.tag){case 5:e=r;break;default:e=r}typeof t=="function"?t(e):t.current=e}}function oc(e){var t=e.alternate;t!==null&&(e.alternate=null,oc(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[pr],delete t[dn],delete t[ko],delete t[Rd],delete t[bd])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function ac(e){return e.tag===5||e.tag===3||e.tag===4}function lc(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||ac(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function da(e,t,r){var n=e.tag;if(n===5||n===6)e=e.stateNode,t?r.nodeType===8?r.parentNode.insertBefore(e,t):r.insertBefore(e,t):(r.nodeType===8?(t=r.parentNode,t.insertBefore(e,r)):(t=r,t.appendChild(e)),r=r._reactRootContainer,r!=null||t.onclick!==null||(t.onclick=es));else if(n!==4&&(e=e.child,e!==null))for(da(e,t,r),e=e.sibling;e!==null;)da(e,t,r),e=e.sibling}function ha(e,t,r){var n=e.tag;if(n===5||n===6)e=e.stateNode,t?r.insertBefore(e,t):r.appendChild(e);else if(n!==4&&(e=e.child,e!==null))for(ha(e,t,r),e=e.sibling;e!==null;)ha(e,t,r),e=e.sibling}var Tt=null,cr=!1;function Nr(e,t,r){for(r=r.child;r!==null;)uc(e,t,r),r=r.sibling}function uc(e,t,r){if(hr&&typeof hr.onCommitFiberUnmount=="function")try{hr.onCommitFiberUnmount(In,r)}catch{}switch(r.tag){case 5:Dt||Di(r,t);case 6:var n=Tt,a=cr;Tt=null,Nr(e,t,r),Tt=n,cr=a,Tt!==null&&(cr?(e=Tt,r=r.stateNode,e.nodeType===8?e.parentNode.removeChild(r):e.removeChild(r)):Tt.removeChild(r.stateNode));break;case 18:Tt!==null&&(cr?(e=Tt,r=r.stateNode,e.nodeType===8?bo(e.parentNode,r):e.nodeType===1&&bo(e,r),en(e)):bo(Tt,r.stateNode));break;case 4:n=Tt,a=cr,Tt=r.stateNode.containerInfo,cr=!0,Nr(e,t,r),Tt=n,cr=a;break;case 0:case 11:case 14:case 15:if(!Dt&&(n=r.updateQueue,n!==null&&(n=n.lastEffect,n!==null))){a=n=n.next;do{var u=a,x=u.destroy;u=u.tag,x!==void 0&&((u&2)!==0||(u&4)!==0)&&ca(r,t,x),a=a.next}while(a!==n)}Nr(e,t,r);break;case 1:if(!Dt&&(Di(r,t),n=r.stateNode,typeof n.componentWillUnmount=="function"))try{n.props=r.memoizedProps,n.state=r.memoizedState,n.componentWillUnmount()}catch(E){ft(r,t,E)}Nr(e,t,r);break;case 21:Nr(e,t,r);break;case 22:r.mode&1?(Dt=(n=Dt)||r.memoizedState!==null,Nr(e,t,r),Dt=n):Nr(e,t,r);break;default:Nr(e,t,r)}}function cc(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var r=e.stateNode;r===null&&(r=e.stateNode=new Nd),t.forEach(function(n){var a=Zd.bind(null,e,n);r.has(n)||(r.add(n),n.then(a,a))})}}function fr(e,t){var r=t.deletions;if(r!==null)for(var n=0;n<r.length;n++){var a=r[n];try{var u=e,x=t,E=x;e:for(;E!==null;){switch(E.tag){case 5:Tt=E.stateNode,cr=!1;break e;case 3:Tt=E.stateNode.containerInfo,cr=!0;break e;case 4:Tt=E.stateNode.containerInfo,cr=!0;break e}E=E.return}if(Tt===null)throw Error(s(160));uc(u,x,a),Tt=null,cr=!1;var O=a.alternate;O!==null&&(O.return=null),a.return=null}catch(re){ft(a,t,re)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)fc(t,e),t=t.sibling}function fc(e,t){var r=e.alternate,n=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(fr(t,e),yr(e),n&4){try{Bn(3,e,e.return),Bs(3,e)}catch(Ae){ft(e,e.return,Ae)}try{Bn(5,e,e.return)}catch(Ae){ft(e,e.return,Ae)}}break;case 1:fr(t,e),yr(e),n&512&&r!==null&&Di(r,r.return);break;case 5:if(fr(t,e),yr(e),n&512&&r!==null&&Di(r,r.return),e.flags&32){var a=e.stateNode;try{rt(a,"")}catch(Ae){ft(e,e.return,Ae)}}if(n&4&&(a=e.stateNode,a!=null)){var u=e.memoizedProps,x=r!==null?r.memoizedProps:u,E=e.type,O=e.updateQueue;if(e.updateQueue=null,O!==null)try{E==="input"&&u.type==="radio"&&u.name!=null&&Fe(a,u),ve(E,x);var re=ve(E,u);for(x=0;x<O.length;x+=2){var fe=O[x],de=O[x+1];fe==="style"?Be(a,de):fe==="dangerouslySetInnerHTML"?Ne(a,de):fe==="children"?rt(a,de):C(a,fe,de,re)}switch(E){case"input":ke(a,u);break;case"textarea":Me(a,u);break;case"select":var ce=a._wrapperState.wasMultiple;a._wrapperState.wasMultiple=!!u.multiple;var Re=u.value;Re!=null?se(a,!!u.multiple,Re,!1):ce!==!!u.multiple&&(u.defaultValue!=null?se(a,!!u.multiple,u.defaultValue,!0):se(a,!!u.multiple,u.multiple?[]:"",!1))}a[dn]=u}catch(Ae){ft(e,e.return,Ae)}}break;case 6:if(fr(t,e),yr(e),n&4){if(e.stateNode===null)throw Error(s(162));a=e.stateNode,u=e.memoizedProps;try{a.nodeValue=u}catch(Ae){ft(e,e.return,Ae)}}break;case 3:if(fr(t,e),yr(e),n&4&&r!==null&&r.memoizedState.isDehydrated)try{en(t.containerInfo)}catch(Ae){ft(e,e.return,Ae)}break;case 4:fr(t,e),yr(e);break;case 13:fr(t,e),yr(e),a=e.child,a.flags&8192&&(u=a.memoizedState!==null,a.stateNode.isHidden=u,!u||a.alternate!==null&&a.alternate.memoizedState!==null||(ga=pt())),n&4&&cc(e);break;case 22:if(fe=r!==null&&r.memoizedState!==null,e.mode&1?(Dt=(re=Dt)||fe,fr(t,e),Dt=re):fr(t,e),yr(e),n&8192){if(re=e.memoizedState!==null,(e.stateNode.isHidden=re)&&!fe&&(e.mode&1)!==0)for(Te=e,fe=e.child;fe!==null;){for(de=Te=fe;Te!==null;){switch(ce=Te,Re=ce.child,ce.tag){case 0:case 11:case 14:case 15:Bn(4,ce,ce.return);break;case 1:Di(ce,ce.return);var ze=ce.stateNode;if(typeof ze.componentWillUnmount=="function"){n=ce,r=ce.return;try{t=n,ze.props=t.memoizedProps,ze.state=t.memoizedState,ze.componentWillUnmount()}catch(Ae){ft(n,r,Ae)}}break;case 5:Di(ce,ce.return);break;case 22:if(ce.memoizedState!==null){pc(de);continue}}Re!==null?(Re.return=ce,Te=Re):pc(de)}fe=fe.sibling}e:for(fe=null,de=e;;){if(de.tag===5){if(fe===null){fe=de;try{a=de.stateNode,re?(u=a.style,typeof u.setProperty=="function"?u.setProperty("display","none","important"):u.display="none"):(E=de.stateNode,O=de.memoizedProps.style,x=O!=null&&O.hasOwnProperty("display")?O.display:null,E.style.display=De("display",x))}catch(Ae){ft(e,e.return,Ae)}}}else if(de.tag===6){if(fe===null)try{de.stateNode.nodeValue=re?"":de.memoizedProps}catch(Ae){ft(e,e.return,Ae)}}else if((de.tag!==22&&de.tag!==23||de.memoizedState===null||de===e)&&de.child!==null){de.child.return=de,de=de.child;continue}if(de===e)break e;for(;de.sibling===null;){if(de.return===null||de.return===e)break e;fe===de&&(fe=null),de=de.return}fe===de&&(fe=null),de.sibling.return=de.return,de=de.sibling}}break;case 19:fr(t,e),yr(e),n&4&&cc(e);break;case 21:break;default:fr(t,e),yr(e)}}function yr(e){var t=e.flags;if(t&2){try{e:{for(var r=e.return;r!==null;){if(ac(r)){var n=r;break e}r=r.return}throw Error(s(160))}switch(n.tag){case 5:var a=n.stateNode;n.flags&32&&(rt(a,""),n.flags&=-33);var u=lc(e);ha(e,u,a);break;case 3:case 4:var x=n.stateNode.containerInfo,E=lc(e);da(e,E,x);break;default:throw Error(s(161))}}catch(O){ft(e,e.return,O)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Hd(e,t,r){Te=e,dc(e)}function dc(e,t,r){for(var n=(e.mode&1)!==0;Te!==null;){var a=Te,u=a.child;if(a.tag===22&&n){var x=a.memoizedState!==null||Ms;if(!x){var E=a.alternate,O=E!==null&&E.memoizedState!==null||Dt;E=Ms;var re=Dt;if(Ms=x,(Dt=O)&&!re)for(Te=a;Te!==null;)x=Te,O=x.child,x.tag===22&&x.memoizedState!==null?mc(a):O!==null?(O.return=x,Te=O):mc(a);for(;u!==null;)Te=u,dc(u),u=u.sibling;Te=a,Ms=E,Dt=re}hc(e)}else(a.subtreeFlags&8772)!==0&&u!==null?(u.return=a,Te=u):hc(e)}}function hc(e){for(;Te!==null;){var t=Te;if((t.flags&8772)!==0){var r=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:Dt||Bs(5,t);break;case 1:var n=t.stateNode;if(t.flags&4&&!Dt)if(r===null)n.componentDidMount();else{var a=t.elementType===t.type?r.memoizedProps:ur(t.type,r.memoizedProps);n.componentDidUpdate(a,r.memoizedState,n.__reactInternalSnapshotBeforeUpdate)}var u=t.updateQueue;u!==null&&pu(t,u,n);break;case 3:var x=t.updateQueue;if(x!==null){if(r=null,t.child!==null)switch(t.child.tag){case 5:r=t.child.stateNode;break;case 1:r=t.child.stateNode}pu(t,x,r)}break;case 5:var E=t.stateNode;if(r===null&&t.flags&4){r=E;var O=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":O.autoFocus&&r.focus();break;case"img":O.src&&(r.src=O.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var re=t.alternate;if(re!==null){var fe=re.memoizedState;if(fe!==null){var de=fe.dehydrated;de!==null&&en(de)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(s(163))}Dt||t.flags&512&&fa(t)}catch(ce){ft(t,t.return,ce)}}if(t===e){Te=null;break}if(r=t.sibling,r!==null){r.return=t.return,Te=r;break}Te=t.return}}function pc(e){for(;Te!==null;){var t=Te;if(t===e){Te=null;break}var r=t.sibling;if(r!==null){r.return=t.return,Te=r;break}Te=t.return}}function mc(e){for(;Te!==null;){var t=Te;try{switch(t.tag){case 0:case 11:case 15:var r=t.return;try{Bs(4,t)}catch(O){ft(t,r,O)}break;case 1:var n=t.stateNode;if(typeof n.componentDidMount=="function"){var a=t.return;try{n.componentDidMount()}catch(O){ft(t,a,O)}}var u=t.return;try{fa(t)}catch(O){ft(t,u,O)}break;case 5:var x=t.return;try{fa(t)}catch(O){ft(t,x,O)}}}catch(O){ft(t,t.return,O)}if(t===e){Te=null;break}var E=t.sibling;if(E!==null){E.return=t.return,Te=E;break}Te=t.return}}var Wd=Math.ceil,Ps=y.ReactCurrentDispatcher,pa=y.ReactCurrentOwner,ir=y.ReactCurrentBatchConfig,Je=0,bt=null,wt=null,zt=0,Qt=0,Ii=Gr(0),Pt=0,Pn=null,oi=0,Rs=0,ma=0,Rn=null,Vt=null,ga=0,Gi=1/0,Rr=null,bs=!1,ya=null,Vr=null,ks=!1,Hr=null,Cs=0,bn=0,va=null,Ts=-1,zs=0;function Lt(){return(Je&6)!==0?pt():Ts!==-1?Ts:Ts=pt()}function Wr(e){return(e.mode&1)===0?1:(Je&2)!==0&&zt!==0?zt&-zt:Cd.transition!==null?(zs===0&&(zs=ll()),zs):(e=it,e!==0||(e=window.event,e=e===void 0?16:yl(e.type)),e)}function dr(e,t,r,n){if(50<bn)throw bn=0,va=null,Error(s(185));Xi(e,r,n),((Je&2)===0||e!==bt)&&(e===bt&&((Je&2)===0&&(Rs|=r),Pt===4&&qr(e,zt)),Ht(e,n),r===1&&Je===0&&(t.mode&1)===0&&(Gi=pt()+500,ns&&Ur()))}function Ht(e,t){var r=e.callbackNode;Cf(e,t);var n=Un(e,e===bt?zt:0);if(n===0)r!==null&&sl(r),e.callbackNode=null,e.callbackPriority=0;else if(t=n&-n,e.callbackPriority!==t){if(r!=null&&sl(r),t===1)e.tag===0?kd(yc.bind(null,e)):ru(yc.bind(null,e)),Bd(function(){(Je&6)===0&&Ur()}),r=null;else{switch(ul(n)){case 1:r=Ks;break;case 4:r=ol;break;case 16:r=Dn;break;case 536870912:r=al;break;default:r=Dn}r=Rc(r,gc.bind(null,e))}e.callbackPriority=t,e.callbackNode=r}}function gc(e,t){if(Ts=-1,zs=0,(Je&6)!==0)throw Error(s(327));var r=e.callbackNode;if(Li()&&e.callbackNode!==r)return null;var n=Un(e,e===bt?zt:0);if(n===0)return null;if((n&30)!==0||(n&e.expiredLanes)!==0||t)t=Fs(e,n);else{t=n;var a=Je;Je|=2;var u=xc();(bt!==e||zt!==t)&&(Rr=null,Gi=pt()+500,li(e,t));do try{Yd();break}catch(E){vc(e,E)}while(!0);Io(),Ps.current=u,Je=a,wt!==null?t=0:(bt=null,zt=0,t=Pt)}if(t!==0){if(t===2&&(a=Qs(e),a!==0&&(n=a,t=xa(e,a))),t===1)throw r=Pn,li(e,0),qr(e,n),Ht(e,pt()),r;if(t===6)qr(e,n);else{if(a=e.current.alternate,(n&30)===0&&!qd(a)&&(t=Fs(e,n),t===2&&(u=Qs(e),u!==0&&(n=u,t=xa(e,u))),t===1))throw r=Pn,li(e,0),qr(e,n),Ht(e,pt()),r;switch(e.finishedWork=a,e.finishedLanes=n,t){case 0:case 1:throw Error(s(345));case 2:ui(e,Vt,Rr);break;case 3:if(qr(e,n),(n&130023424)===n&&(t=ga+500-pt(),10<t)){if(Un(e,0)!==0)break;if(a=e.suspendedLanes,(a&n)!==n){Lt(),e.pingedLanes|=e.suspendedLanes&a;break}e.timeoutHandle=Ro(ui.bind(null,e,Vt,Rr),t);break}ui(e,Vt,Rr);break;case 4:if(qr(e,n),(n&4194240)===n)break;for(t=e.eventTimes,a=-1;0<n;){var x=31-or(n);u=1<<x,x=t[x],x>a&&(a=x),n&=~u}if(n=a,n=pt()-n,n=(120>n?120:480>n?480:1080>n?1080:1920>n?1920:3e3>n?3e3:4320>n?4320:1960*Wd(n/1960))-n,10<n){e.timeoutHandle=Ro(ui.bind(null,e,Vt,Rr),n);break}ui(e,Vt,Rr);break;case 5:ui(e,Vt,Rr);break;default:throw Error(s(329))}}}return Ht(e,pt()),e.callbackNode===r?gc.bind(null,e):null}function xa(e,t){var r=Rn;return e.current.memoizedState.isDehydrated&&(li(e,t).flags|=256),e=Fs(e,t),e!==2&&(t=Vt,Vt=r,t!==null&&Sa(t)),e}function Sa(e){Vt===null?Vt=e:Vt.push.apply(Vt,e)}function qd(e){for(var t=e;;){if(t.flags&16384){var r=t.updateQueue;if(r!==null&&(r=r.stores,r!==null))for(var n=0;n<r.length;n++){var a=r[n],u=a.getSnapshot;a=a.value;try{if(!ar(u(),a))return!1}catch{return!1}}}if(r=t.child,t.subtreeFlags&16384&&r!==null)r.return=t,t=r;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function qr(e,t){for(t&=~ma,t&=~Rs,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var r=31-or(t),n=1<<r;e[r]=-1,t&=~n}}function yc(e){if((Je&6)!==0)throw Error(s(327));Li();var t=Un(e,0);if((t&1)===0)return Ht(e,pt()),null;var r=Fs(e,t);if(e.tag!==0&&r===2){var n=Qs(e);n!==0&&(t=n,r=xa(e,n))}if(r===1)throw r=Pn,li(e,0),qr(e,t),Ht(e,pt()),r;if(r===6)throw Error(s(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,ui(e,Vt,Rr),Ht(e,pt()),null}function wa(e,t){var r=Je;Je|=1;try{return e(t)}finally{Je=r,Je===0&&(Gi=pt()+500,ns&&Ur())}}function ai(e){Hr!==null&&Hr.tag===0&&(Je&6)===0&&Li();var t=Je;Je|=1;var r=ir.transition,n=it;try{if(ir.transition=null,it=1,e)return e()}finally{it=n,ir.transition=r,Je=t,(Je&6)===0&&Ur()}}function Ma(){Qt=Ii.current,ot(Ii)}function li(e,t){e.finishedWork=null,e.finishedLanes=0;var r=e.timeoutHandle;if(r!==-1&&(e.timeoutHandle=-1,Md(r)),wt!==null)for(r=wt.return;r!==null;){var n=r;switch(Fo(n),n.tag){case 1:n=n.type.childContextTypes,n!=null&&rs();break;case 3:Ei(),ot(jt),ot(At),Ho();break;case 5:No(n);break;case 4:Ei();break;case 13:ot(ut);break;case 19:ot(ut);break;case 10:Go(n.type._context);break;case 22:case 23:Ma()}r=r.return}if(bt=e,wt=e=$r(e.current,null),zt=Qt=t,Pt=0,Pn=null,ma=Rs=oi=0,Vt=Rn=null,ii!==null){for(t=0;t<ii.length;t++)if(r=ii[t],n=r.interleaved,n!==null){r.interleaved=null;var a=n.next,u=r.pending;if(u!==null){var x=u.next;u.next=a,n.next=x}r.pending=n}ii=null}return e}function vc(e,t){do{var r=wt;try{if(Io(),ps.current=vs,ms){for(var n=ct.memoizedState;n!==null;){var a=n.queue;a!==null&&(a.pending=null),n=n.next}ms=!1}if(si=0,Rt=Bt=ct=null,vn=!1,xn=0,pa.current=null,r===null||r.return===null){Pt=1,Pn=t,wt=null;break}e:{var u=e,x=r.return,E=r,O=t;if(t=zt,E.flags|=32768,O!==null&&typeof O=="object"&&typeof O.then=="function"){var re=O,fe=E,de=fe.tag;if((fe.mode&1)===0&&(de===0||de===11||de===15)){var ce=fe.alternate;ce?(fe.updateQueue=ce.updateQueue,fe.memoizedState=ce.memoizedState,fe.lanes=ce.lanes):(fe.updateQueue=null,fe.memoizedState=null)}var Re=Vu(x);if(Re!==null){Re.flags&=-257,Hu(Re,x,E,u,t),Re.mode&1&&Nu(u,re,t),t=Re,O=re;var ze=t.updateQueue;if(ze===null){var Ae=new Set;Ae.add(O),t.updateQueue=Ae}else ze.add(O);break e}else{if((t&1)===0){Nu(u,re,t),Ba();break e}O=Error(s(426))}}else if(at&&E.mode&1){var mt=Vu(x);if(mt!==null){(mt.flags&65536)===0&&(mt.flags|=256),Hu(mt,x,E,u,t),_o(_i(O,E));break e}}u=O=_i(O,E),Pt!==4&&(Pt=2),Rn===null?Rn=[u]:Rn.push(u),u=x;do{switch(u.tag){case 3:u.flags|=65536,t&=-t,u.lanes|=t;var Z=ju(u,O,t);hu(u,Z);break e;case 1:E=O;var $=u.type,ee=u.stateNode;if((u.flags&128)===0&&(typeof $.getDerivedStateFromError=="function"||ee!==null&&typeof ee.componentDidCatch=="function"&&(Vr===null||!Vr.has(ee)))){u.flags|=65536,t&=-t,u.lanes|=t;var ge=Ou(u,E,t);hu(u,ge);break e}}u=u.return}while(u!==null)}wc(r)}catch(Ee){t=Ee,wt===r&&r!==null&&(wt=r=r.return);continue}break}while(!0)}function xc(){var e=Ps.current;return Ps.current=vs,e===null?vs:e}function Ba(){(Pt===0||Pt===3||Pt===2)&&(Pt=4),bt===null||(oi&268435455)===0&&(Rs&268435455)===0||qr(bt,zt)}function Fs(e,t){var r=Je;Je|=2;var n=xc();(bt!==e||zt!==t)&&(Rr=null,li(e,t));do try{$d();break}catch(a){vc(e,a)}while(!0);if(Io(),Je=r,Ps.current=n,wt!==null)throw Error(s(261));return bt=null,zt=0,Pt}function $d(){for(;wt!==null;)Sc(wt)}function Yd(){for(;wt!==null&&!xf();)Sc(wt)}function Sc(e){var t=Pc(e.alternate,e,Qt);e.memoizedProps=e.pendingProps,t===null?wc(e):wt=t,pa.current=null}function wc(e){var t=e;do{var r=t.alternate;if(e=t.return,(t.flags&32768)===0){if(r=jd(r,t,Qt),r!==null){wt=r;return}}else{if(r=Od(r,t),r!==null){r.flags&=32767,wt=r;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{Pt=6,wt=null;return}}if(t=t.sibling,t!==null){wt=t;return}wt=t=e}while(t!==null);Pt===0&&(Pt=5)}function ui(e,t,r){var n=it,a=ir.transition;try{ir.transition=null,it=1,Xd(e,t,r,n)}finally{ir.transition=a,it=n}return null}function Xd(e,t,r,n){do Li();while(Hr!==null);if((Je&6)!==0)throw Error(s(327));r=e.finishedWork;var a=e.finishedLanes;if(r===null)return null;if(e.finishedWork=null,e.finishedLanes=0,r===e.current)throw Error(s(177));e.callbackNode=null,e.callbackPriority=0;var u=r.lanes|r.childLanes;if(Tf(e,u),e===bt&&(wt=bt=null,zt=0),(r.subtreeFlags&2064)===0&&(r.flags&2064)===0||ks||(ks=!0,Rc(Dn,function(){return Li(),null})),u=(r.flags&15990)!==0,(r.subtreeFlags&15990)!==0||u){u=ir.transition,ir.transition=null;var x=it;it=1;var E=Je;Je|=4,pa.current=null,Vd(e,r),fc(r,e),md(Bo),Nn=!!Mo,Bo=Mo=null,e.current=r,Hd(r),Sf(),Je=E,it=x,ir.transition=u}else e.current=r;if(ks&&(ks=!1,Hr=e,Cs=a),u=e.pendingLanes,u===0&&(Vr=null),Bf(r.stateNode),Ht(e,pt()),t!==null)for(n=e.onRecoverableError,r=0;r<t.length;r++)a=t[r],n(a.value,{componentStack:a.stack,digest:a.digest});if(bs)throw bs=!1,e=ya,ya=null,e;return(Cs&1)!==0&&e.tag!==0&&Li(),u=e.pendingLanes,(u&1)!==0?e===va?bn++:(bn=0,va=e):bn=0,Ur(),null}function Li(){if(Hr!==null){var e=ul(Cs),t=ir.transition,r=it;try{if(ir.transition=null,it=16>e?16:e,Hr===null)var n=!1;else{if(e=Hr,Hr=null,Cs=0,(Je&6)!==0)throw Error(s(331));var a=Je;for(Je|=4,Te=e.current;Te!==null;){var u=Te,x=u.child;if((Te.flags&16)!==0){var E=u.deletions;if(E!==null){for(var O=0;O<E.length;O++){var re=E[O];for(Te=re;Te!==null;){var fe=Te;switch(fe.tag){case 0:case 11:case 15:Bn(8,fe,u)}var de=fe.child;if(de!==null)de.return=fe,Te=de;else for(;Te!==null;){fe=Te;var ce=fe.sibling,Re=fe.return;if(oc(fe),fe===re){Te=null;break}if(ce!==null){ce.return=Re,Te=ce;break}Te=Re}}}var ze=u.alternate;if(ze!==null){var Ae=ze.child;if(Ae!==null){ze.child=null;do{var mt=Ae.sibling;Ae.sibling=null,Ae=mt}while(Ae!==null)}}Te=u}}if((u.subtreeFlags&2064)!==0&&x!==null)x.return=u,Te=x;else e:for(;Te!==null;){if(u=Te,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:Bn(9,u,u.return)}var Z=u.sibling;if(Z!==null){Z.return=u.return,Te=Z;break e}Te=u.return}}var $=e.current;for(Te=$;Te!==null;){x=Te;var ee=x.child;if((x.subtreeFlags&2064)!==0&&ee!==null)ee.return=x,Te=ee;else e:for(x=$;Te!==null;){if(E=Te,(E.flags&2048)!==0)try{switch(E.tag){case 0:case 11:case 15:Bs(9,E)}}catch(Ee){ft(E,E.return,Ee)}if(E===x){Te=null;break e}var ge=E.sibling;if(ge!==null){ge.return=E.return,Te=ge;break e}Te=E.return}}if(Je=a,Ur(),hr&&typeof hr.onPostCommitFiberRoot=="function")try{hr.onPostCommitFiberRoot(In,e)}catch{}n=!0}return n}finally{it=r,ir.transition=t}}return!1}function Mc(e,t,r){t=_i(r,t),t=ju(e,t,1),e=Or(e,t,1),t=Lt(),e!==null&&(Xi(e,1,t),Ht(e,t))}function ft(e,t,r){if(e.tag===3)Mc(e,e,r);else for(;t!==null;){if(t.tag===3){Mc(t,e,r);break}else if(t.tag===1){var n=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof n.componentDidCatch=="function"&&(Vr===null||!Vr.has(n))){e=_i(r,e),e=Ou(t,e,1),t=Or(t,e,1),e=Lt(),t!==null&&(Xi(t,1,e),Ht(t,e));break}}t=t.return}}function Kd(e,t,r){var n=e.pingCache;n!==null&&n.delete(t),t=Lt(),e.pingedLanes|=e.suspendedLanes&r,bt===e&&(zt&r)===r&&(Pt===4||Pt===3&&(zt&130023424)===zt&&500>pt()-ga?li(e,0):ma|=r),Ht(e,t)}function Bc(e,t){t===0&&((e.mode&1)===0?t=1:(t=Ln,Ln<<=1,(Ln&130023424)===0&&(Ln=4194304)));var r=Lt();e=Mr(e,t),e!==null&&(Xi(e,t,r),Ht(e,r))}function Qd(e){var t=e.memoizedState,r=0;t!==null&&(r=t.retryLane),Bc(e,r)}function Zd(e,t){var r=0;switch(e.tag){case 13:var n=e.stateNode,a=e.memoizedState;a!==null&&(r=a.retryLane);break;case 19:n=e.stateNode;break;default:throw Error(s(314))}n!==null&&n.delete(t),Bc(e,r)}var Pc;Pc=function(e,t,r){if(e!==null)if(e.memoizedProps!==t.pendingProps||jt.current)Nt=!0;else{if((e.lanes&r)===0&&(t.flags&128)===0)return Nt=!1,Ud(e,t,r);Nt=(e.flags&131072)!==0}else Nt=!1,at&&(t.flags&1048576)!==0&&iu(t,os,t.index);switch(t.lanes=0,t.tag){case 2:var n=t.type;ws(e,t),e=t.pendingProps;var a=bi(t,At.current);Ai(t,r),a=$o(null,t,n,e,a,r);var u=Yo();return t.flags|=1,typeof a=="object"&&a!==null&&typeof a.render=="function"&&a.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Ot(n)?(u=!0,is(t)):u=!1,t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,jo(t),a.updater=xs,t.stateNode=a,a._reactInternals=t,ea(t,n,e,r),t=na(null,t,n,!0,u,r)):(t.tag=0,at&&u&&zo(t),Gt(null,t,a,r),t=t.child),t;case 16:n=t.elementType;e:{switch(ws(e,t),e=t.pendingProps,a=n._init,n=a(n._payload),t.type=n,a=t.tag=eh(n),e=ur(n,e),a){case 0:t=ia(null,t,n,e,r);break e;case 1:t=Ku(null,t,n,e,r);break e;case 11:t=Wu(null,t,n,e,r);break e;case 14:t=qu(null,t,n,ur(n.type,e),r);break e}throw Error(s(306,n,""))}return t;case 0:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:ur(n,a),ia(e,t,n,a,r);case 1:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:ur(n,a),Ku(e,t,n,a,r);case 3:e:{if(Qu(t),e===null)throw Error(s(387));n=t.pendingProps,u=t.memoizedState,a=u.element,du(e,t),ds(t,n,null,r);var x=t.memoizedState;if(n=x.element,u.isDehydrated)if(u={element:n,isDehydrated:!1,cache:x.cache,pendingSuspenseBoundaries:x.pendingSuspenseBoundaries,transitions:x.transitions},t.updateQueue.baseState=u,t.memoizedState=u,t.flags&256){a=_i(Error(s(423)),t),t=Zu(e,t,n,r,a);break e}else if(n!==a){a=_i(Error(s(424)),t),t=Zu(e,t,n,r,a);break e}else for(Kt=Ir(t.stateNode.containerInfo.firstChild),Xt=t,at=!0,lr=null,r=cu(t,null,n,r),t.child=r;r;)r.flags=r.flags&-3|4096,r=r.sibling;else{if(Ti(),n===a){t=Pr(e,t,r);break e}Gt(e,t,n,r)}t=t.child}return t;case 5:return mu(t),e===null&&Eo(t),n=t.type,a=t.pendingProps,u=e!==null?e.memoizedProps:null,x=a.children,Po(n,a)?x=null:u!==null&&Po(n,u)&&(t.flags|=32),Xu(e,t),Gt(e,t,x,r),t.child;case 6:return e===null&&Eo(t),null;case 13:return Ju(e,t,r);case 4:return Oo(t,t.stateNode.containerInfo),n=t.pendingProps,e===null?t.child=zi(t,null,n,r):Gt(e,t,n,r),t.child;case 11:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:ur(n,a),Wu(e,t,n,a,r);case 7:return Gt(e,t,t.pendingProps,r),t.child;case 8:return Gt(e,t,t.pendingProps.children,r),t.child;case 12:return Gt(e,t,t.pendingProps.children,r),t.child;case 10:e:{if(n=t.type._context,a=t.pendingProps,u=t.memoizedProps,x=a.value,nt(us,n._currentValue),n._currentValue=x,u!==null)if(ar(u.value,x)){if(u.children===a.children&&!jt.current){t=Pr(e,t,r);break e}}else for(u=t.child,u!==null&&(u.return=t);u!==null;){var E=u.dependencies;if(E!==null){x=u.child;for(var O=E.firstContext;O!==null;){if(O.context===n){if(u.tag===1){O=Br(-1,r&-r),O.tag=2;var re=u.updateQueue;if(re!==null){re=re.shared;var fe=re.pending;fe===null?O.next=O:(O.next=fe.next,fe.next=O),re.pending=O}}u.lanes|=r,O=u.alternate,O!==null&&(O.lanes|=r),Lo(u.return,r,t),E.lanes|=r;break}O=O.next}}else if(u.tag===10)x=u.type===t.type?null:u.child;else if(u.tag===18){if(x=u.return,x===null)throw Error(s(341));x.lanes|=r,E=x.alternate,E!==null&&(E.lanes|=r),Lo(x,r,t),x=u.sibling}else x=u.child;if(x!==null)x.return=u;else for(x=u;x!==null;){if(x===t){x=null;break}if(u=x.sibling,u!==null){u.return=x.return,x=u;break}x=x.return}u=x}Gt(e,t,a.children,r),t=t.child}return t;case 9:return a=t.type,n=t.pendingProps.children,Ai(t,r),a=tr(a),n=n(a),t.flags|=1,Gt(e,t,n,r),t.child;case 14:return n=t.type,a=ur(n,t.pendingProps),a=ur(n.type,a),qu(e,t,n,a,r);case 15:return $u(e,t,t.type,t.pendingProps,r);case 17:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:ur(n,a),ws(e,t),t.tag=1,Ot(n)?(e=!0,is(t)):e=!1,Ai(t,r),Lu(t,n,a),ea(t,n,a,r),na(null,t,n,!0,e,r);case 19:return tc(e,t,r);case 22:return Yu(e,t,r)}throw Error(s(156,t.tag))};function Rc(e,t){return nl(e,t)}function Jd(e,t,r,n){this.tag=e,this.key=r,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=n,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function nr(e,t,r,n){return new Jd(e,t,r,n)}function Pa(e){return e=e.prototype,!(!e||!e.isReactComponent)}function eh(e){if(typeof e=="function")return Pa(e)?1:0;if(e!=null){if(e=e.$$typeof,e===W)return 11;if(e===H)return 14}return 2}function $r(e,t){var r=e.alternate;return r===null?(r=nr(e.tag,t,e.key,e.mode),r.elementType=e.elementType,r.type=e.type,r.stateNode=e.stateNode,r.alternate=e,e.alternate=r):(r.pendingProps=t,r.type=e.type,r.flags=0,r.subtreeFlags=0,r.deletions=null),r.flags=e.flags&14680064,r.childLanes=e.childLanes,r.lanes=e.lanes,r.child=e.child,r.memoizedProps=e.memoizedProps,r.memoizedState=e.memoizedState,r.updateQueue=e.updateQueue,t=e.dependencies,r.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},r.sibling=e.sibling,r.index=e.index,r.ref=e.ref,r}function As(e,t,r,n,a,u){var x=2;if(n=e,typeof e=="function")Pa(e)&&(x=1);else if(typeof e=="string")x=5;else e:switch(e){case I:return ci(r.children,a,u,t);case z:x=8,a|=8;break;case N:return e=nr(12,r,t,a|2),e.elementType=N,e.lanes=u,e;case X:return e=nr(13,r,t,a),e.elementType=X,e.lanes=u,e;case q:return e=nr(19,r,t,a),e.elementType=q,e.lanes=u,e;case V:return Es(r,a,u,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case Y:x=10;break e;case K:x=9;break e;case W:x=11;break e;case H:x=14;break e;case D:x=16,n=null;break e}throw Error(s(130,e==null?e:typeof e,""))}return t=nr(x,r,t,a),t.elementType=e,t.type=n,t.lanes=u,t}function ci(e,t,r,n){return e=nr(7,e,n,t),e.lanes=r,e}function Es(e,t,r,n){return e=nr(22,e,n,t),e.elementType=V,e.lanes=r,e.stateNode={isHidden:!1},e}function Ra(e,t,r){return e=nr(6,e,null,t),e.lanes=r,e}function ba(e,t,r){return t=nr(4,e.children!==null?e.children:[],e.key,t),t.lanes=r,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function th(e,t,r,n,a){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Zs(0),this.expirationTimes=Zs(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Zs(0),this.identifierPrefix=n,this.onRecoverableError=a,this.mutableSourceEagerHydrationData=null}function ka(e,t,r,n,a,u,x,E,O){return e=new th(e,t,r,E,O),t===1?(t=1,u===!0&&(t|=8)):t=0,u=nr(3,null,null,t),e.current=u,u.stateNode=e,u.memoizedState={element:n,isDehydrated:r,cache:null,transitions:null,pendingSuspenseBoundaries:null},jo(u),e}function rh(e,t,r){var n=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:F,key:n==null?null:""+n,children:e,containerInfo:t,implementation:r}}function bc(e){if(!e)return Lr;e=e._reactInternals;e:{if(Zr(e)!==e||e.tag!==1)throw Error(s(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(Ot(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(s(171))}if(e.tag===1){var r=e.type;if(Ot(r))return eu(e,r,t)}return t}function kc(e,t,r,n,a,u,x,E,O){return e=ka(r,n,!0,e,a,u,x,E,O),e.context=bc(null),r=e.current,n=Lt(),a=Wr(r),u=Br(n,a),u.callback=t??null,Or(r,u,a),e.current.lanes=a,Xi(e,a,n),Ht(e,n),e}function _s(e,t,r,n){var a=t.current,u=Lt(),x=Wr(a);return r=bc(r),t.context===null?t.context=r:t.pendingContext=r,t=Br(u,x),t.payload={element:e},n=n===void 0?null:n,n!==null&&(t.callback=n),e=Or(a,t,x),e!==null&&(dr(e,a,x,u),fs(e,a,x)),x}function Ds(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Cc(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var r=e.retryLane;e.retryLane=r!==0&&r<t?r:t}}function Ca(e,t){Cc(e,t),(e=e.alternate)&&Cc(e,t)}function ih(){return null}var Tc=typeof reportError=="function"?reportError:function(e){console.error(e)};function Ta(e){this._internalRoot=e}Is.prototype.render=Ta.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));_s(e,t,null,null)},Is.prototype.unmount=Ta.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;ai(function(){_s(null,e,null,null)}),t[vr]=null}};function Is(e){this._internalRoot=e}Is.prototype.unstable_scheduleHydration=function(e){if(e){var t=dl();e={blockedOn:null,target:e,priority:t};for(var r=0;r<Er.length&&t!==0&&t<Er[r].priority;r++);Er.splice(r,0,e),r===0&&ml(e)}};function za(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Gs(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function zc(){}function nh(e,t,r,n,a){if(a){if(typeof n=="function"){var u=n;n=function(){var re=Ds(x);u.call(re)}}var x=kc(t,n,e,0,null,!1,!1,"",zc);return e._reactRootContainer=x,e[vr]=x.current,cn(e.nodeType===8?e.parentNode:e),ai(),x}for(;a=e.lastChild;)e.removeChild(a);if(typeof n=="function"){var E=n;n=function(){var re=Ds(O);E.call(re)}}var O=ka(e,0,!1,null,null,!1,!1,"",zc);return e._reactRootContainer=O,e[vr]=O.current,cn(e.nodeType===8?e.parentNode:e),ai(function(){_s(t,O,r,n)}),O}function Ls(e,t,r,n,a){var u=r._reactRootContainer;if(u){var x=u;if(typeof a=="function"){var E=a;a=function(){var O=Ds(x);E.call(O)}}_s(t,x,e,a)}else x=nh(r,t,e,a,n);return Ds(x)}cl=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var r=Yi(t.pendingLanes);r!==0&&(Js(t,r|1),Ht(t,pt()),(Je&6)===0&&(Gi=pt()+500,Ur()))}break;case 13:ai(function(){var n=Mr(e,1);if(n!==null){var a=Lt();dr(n,e,1,a)}}),Ca(e,1)}},eo=function(e){if(e.tag===13){var t=Mr(e,134217728);if(t!==null){var r=Lt();dr(t,e,134217728,r)}Ca(e,134217728)}},fl=function(e){if(e.tag===13){var t=Wr(e),r=Mr(e,t);if(r!==null){var n=Lt();dr(r,e,t,n)}Ca(e,t)}},dl=function(){return it},hl=function(e,t){var r=it;try{return it=e,t()}finally{it=r}},_e=function(e,t,r){switch(t){case"input":if(ke(e,r),t=r.name,r.type==="radio"&&t!=null){for(r=e;r.parentNode;)r=r.parentNode;for(r=r.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<r.length;t++){var n=r[t];if(n!==e&&n.form===e.form){var a=ts(n);if(!a)throw Error(s(90));ue(n),ke(n,a)}}}break;case"textarea":Me(e,r);break;case"select":t=r.value,t!=null&&se(e,!!r.multiple,t,!1)}},qt=wa,Mt=ai;var sh={usingClientEntryPoint:!1,Events:[hn,Pi,ts,xt,St,wa]},kn={findFiberByHostInstance:Jr,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},oh={bundleType:kn.bundleType,version:kn.version,rendererPackageName:kn.rendererPackageName,rendererConfig:kn.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:y.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=rl(e),e===null?null:e.stateNode},findFiberByHostInstance:kn.findFiberByHostInstance||ih,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Us=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Us.isDisabled&&Us.supportsFiber)try{In=Us.inject(oh),hr=Us}catch{}}return Wt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=sh,Wt.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!za(t))throw Error(s(200));return rh(e,t,null,r)},Wt.createRoot=function(e,t){if(!za(e))throw Error(s(299));var r=!1,n="",a=Tc;return t!=null&&(t.unstable_strictMode===!0&&(r=!0),t.identifierPrefix!==void 0&&(n=t.identifierPrefix),t.onRecoverableError!==void 0&&(a=t.onRecoverableError)),t=ka(e,1,!1,null,null,r,!1,n,a),e[vr]=t.current,cn(e.nodeType===8?e.parentNode:e),new Ta(t)},Wt.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(s(188)):(e=Object.keys(e).join(","),Error(s(268,e)));return e=rl(t),e=e===null?null:e.stateNode,e},Wt.flushSync=function(e){return ai(e)},Wt.hydrate=function(e,t,r){if(!Gs(t))throw Error(s(200));return Ls(null,e,t,!0,r)},Wt.hydrateRoot=function(e,t,r){if(!za(e))throw Error(s(405));var n=r!=null&&r.hydratedSources||null,a=!1,u="",x=Tc;if(r!=null&&(r.unstable_strictMode===!0&&(a=!0),r.identifierPrefix!==void 0&&(u=r.identifierPrefix),r.onRecoverableError!==void 0&&(x=r.onRecoverableError)),t=kc(t,null,e,1,r??null,a,!1,u,x),e[vr]=t.current,cn(e),n)for(e=0;e<n.length;e++)r=n[e],a=r._getVersion,a=a(r._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[r,a]:t.mutableSourceEagerHydrationData.push(r,a);return new Is(t)},Wt.render=function(e,t,r){if(!Gs(t))throw Error(s(200));return Ls(null,e,t,!1,r)},Wt.unmountComponentAtNode=function(e){if(!Gs(e))throw Error(s(40));return e._reactRootContainer?(ai(function(){Ls(null,null,e,!1,function(){e._reactRootContainer=null,e[vr]=null})}),!0):!1},Wt.unstable_batchedUpdates=wa,Wt.unstable_renderSubtreeIntoContainer=function(e,t,r,n){if(!Gs(r))throw Error(s(200));if(e==null||e._reactInternals===void 0)throw Error(s(38));return Ls(e,t,r,!1,n)},Wt.version="18.3.1-next-f1338f8080-20240426",Wt}var Lc;function gh(){if(Lc)return Ea.exports;Lc=1;function h(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(h)}catch(i){console.error(i)}}return h(),Ea.exports=mh(),Ea.exports}var Uc;function yh(){if(Uc)return js;Uc=1;var h=gh();return js.createRoot=h.createRoot,js.hydrateRoot=h.hydrateRoot,js}var vh=yh();/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xh=h=>h.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Yc=(...h)=>h.filter((i,s,o)=>!!i&&i.trim()!==""&&o.indexOf(i)===s).join(" ").trim();/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Sh={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wh=Oe.forwardRef(({color:h="currentColor",size:i=24,strokeWidth:s=2,absoluteStrokeWidth:o,className:l="",children:d,iconNode:p,...M},m)=>Oe.createElement("svg",{ref:m,...Sh,width:i,height:i,stroke:h,strokeWidth:o?Number(s)*24/Number(i):s,className:Yc("lucide",l),...M},[...p.map(([f,c])=>Oe.createElement(f,c)),...Array.isArray(d)?d:[d]]));/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ft=(h,i)=>{const s=Oe.forwardRef(({className:o,...l},d)=>Oe.createElement(wh,{ref:d,iconNode:i,className:Yc(`lucide-${xh(h)}`,o),...l}));return s.displayName=`${h}`,s};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xc=Ft("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mh=Ft("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bh=Ft("ChevronUp",[["path",{d:"m18 15-6-6-6 6",key:"153udz"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ph=Ft("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rh=Ft("Compass",[["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z",key:"9ktpf1"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bh=Ft("Crosshair",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12",key:"l9bcsi"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12",key:"13hhkx"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2",key:"10w3f3"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18",key:"15g9kq"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kh=Ft("EyeOff",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ch=Ft("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Th=Ft("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zh=Ft("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fh=Ft("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ah=Ft("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eh=Ft("RotateCw",[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",key:"1p45f6"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _h=Ft("SkipForward",[["polygon",{points:"5 4 15 12 5 20 5 4",key:"16p6eg"}],["line",{x1:"19",x2:"19",y1:"5",y2:"19",key:"futhcm"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dh=Ft("SlidersVertical",[["line",{x1:"4",x2:"4",y1:"21",y2:"14",key:"1p332r"}],["line",{x1:"4",x2:"4",y1:"10",y2:"3",key:"gb41h5"}],["line",{x1:"12",x2:"12",y1:"21",y2:"12",key:"hf2csr"}],["line",{x1:"12",x2:"12",y1:"8",y2:"3",key:"1kfi7u"}],["line",{x1:"20",x2:"20",y1:"21",y2:"16",key:"1lhrwl"}],["line",{x1:"20",x2:"20",y1:"12",y2:"3",key:"16vvfq"}],["line",{x1:"2",x2:"6",y1:"14",y2:"14",key:"1uebub"}],["line",{x1:"10",x2:"14",y1:"8",y2:"8",key:"1yglbp"}],["line",{x1:"18",x2:"22",y1:"16",y2:"16",key:"1jxqpz"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kc=Ft("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jc=Ft("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),Ih=648e3/Math.PI,Wa=Ih*1e3,Tr=1/Wa,Vi=8,Ws=Math.log10(Tr),Qc=Math.log10(Vi);function Zc(h,i){const s=Math.max(Tr,Math.min(Vi,h));return i==="AU"?s*Wa:i==="pc"?s*1e3:s}function Gh(h){const i=Math.max(Tr,Math.min(Vi,h));return Math.round((Math.log10(i)-Ws)/(Qc-Ws)*1e3)}function Lh(h){const i=Math.max(0,Math.min(1,h/1e3));if(i<=0)return Tr;if(i>=1)return Vi;const s=Math.pow(10,Ws+i*(Qc-Ws));return Math.max(Tr,Math.min(Vi,s))}function Uh(h){const i=Math.max(Tr,Math.min(Vi,h));if(i>=.1)return`${i.toFixed(2)} kpc`;const s=i*1e3;if(s>=.01)return s<1?`${s.toFixed(2)} pc`:`${s.toFixed(1)} pc`;const o=i*Wa;return o<10?`${o.toFixed(o<1.05?0:2)} AU`:o<100?`${o.toFixed(1)} AU`:`${Math.round(o).toLocaleString()} AU`}class jh{constructor(){v(this,"parent",new Int32Array(0));v(this,"rootBH",new Uint8Array(0));v(this,"rootAbsorbed",new Uint8Array(0));v(this,"rootMass",new Float64Array(0));v(this,"rootPx",new Float64Array(0));v(this,"rootPy",new Float64Array(0));v(this,"rootPz",new Float64Array(0));v(this,"rootVx",new Float64Array(0));v(this,"rootVy",new Float64Array(0));v(this,"rootVz",new Float64Array(0));v(this,"oldToNew",new Int32Array(0));v(this,"head",new Int32Array(4096*32));v(this,"next",new Int32Array(0));v(this,"cellX",new Int16Array(0));v(this,"cellY",new Int16Array(0));v(this,"cellZ",new Int16Array(0))}ensureScratch(i){this.parent.length>=i||(this.parent=new Int32Array(i),this.rootBH=new Uint8Array(i),this.rootAbsorbed=new Uint8Array(i),this.rootMass=new Float64Array(i),this.rootPx=new Float64Array(i),this.rootPy=new Float64Array(i),this.rootPz=new Float64Array(i),this.rootVx=new Float64Array(i),this.rootVy=new Float64Array(i),this.rootVz=new Float64Array(i),this.oldToNew=new Int32Array(i),this.next=new Int32Array(i),this.cellX=new Int16Array(i),this.cellY=new Int16Array(i),this.cellZ=new Int16Array(i))}find(i){let s=i;for(;this.parent[s]!==s;)s=this.parent[s];let o=i;for(;o!==s;){const l=this.parent[o];this.parent[o]=s,o=l}return s}union(i,s,o,l){const d=this.find(i),p=this.find(s);if(d===p)return!1;const M=l[d]===3,m=l[p]===3;let f=d,c=p;return(m&&!M||M===m&&(o[p]>o[d]||o[p]===o[d]&&p<d))&&(f=p,c=d),this.parent[c]=f,!0}resolve(i,s,o,l,d,p,M,m,f,c,S,g,w,R=0){if(c<2||g<=0)return null;this.ensureScratch(c);for(let y=0;y<c;y++)this.parent[y]=y;const B=g*g;let P=0;if(c<=1024)for(let y=0;y<c;y++){const T=y*3,F=i[T],I=i[T+1],z=i[T+2],N=s[T],Y=s[T+1],K=s[T+2];for(let W=y+1;W<c;W++){const X=W*3,q=i[X]-F,H=i[X+1]-I,D=i[X+2]-z;let V=q*q+H*H+D*D<=B;if(!V&&R>0){const _=s[X]-N,j=s[X+1]-Y,G=s[X+2]-K,k=q*_+H*j+D*G;if(k>0){const U=_*_+j*j+G*G;if(U>1e-24){const Q=Math.min(R,k/U);V=q*q+H*H+D*D-2*Q*k+Q*Q*U<=B}}}V&&this.union(y,W,l,p)&&P++}}else{const y=2.4*S,T=2.4*S,F=1.6*S,I=Math.min(64,Math.max(4,Math.floor(2*y/g))),z=Math.min(64,Math.max(4,Math.floor(2*T/g))),N=Math.min(32,Math.max(4,Math.floor(2*F/g))),Y=I*z*N,K=I/(2*y),W=z/(2*T),X=N/(2*F),q=z*N;this.head.fill(-1,0,Y);const H=this.head,D=this.next,V=this.cellX,_=this.cellY,j=this.cellZ;for(let G=0;G<c;G++){const k=G*3,U=(i[k]+y)*K|0,Q=(i[k+1]+T)*W|0,te=(i[k+2]+F)*X|0;if(U<0||U>=I||Q<0||Q>=z||te<0||te>=N){D[G]=-1,V[G]=-1;continue}V[G]=U,_[G]=Q,j[G]=te;const J=(U*z+Q)*N+te;D[G]=H[J],H[J]=G}for(let G=0;G<c;G++){const k=V[G];if(k<0)continue;const U=_[G],Q=j[G],te=(k*z+U)*N+Q,J=G*3,ne=i[J],oe=i[J+1],le=i[J+2],pe=s[J],me=s[J+1],ae=s[J+2],ue=k>0?k-1:0,Se=k<I-1?k+1:I-1,be=U>0?U-1:0,Ce=U<z-1?U+1:z-1,Fe=Q>0?Q-1:0,ke=Q<N-1?Q+1:N-1;for(let Ie=ue;Ie<=Se;Ie++){const Ve=Ie*q;for(let ie=be;ie<=Ce;ie++){const se=Ve+ie*N;for(let ye=Fe;ye<=ke;ye++){const Pe=se+ye;if(Pe<te)continue;let Me=H[Pe];if(Me<0)continue;let xe=0;if(Pe===te)for(;Me>G&&xe<16;){const he=Me*3,we=i[he]-ne,Le=i[he+1]-oe,Ne=i[he+2]-le,rt=we*we+Le*Le+Ne*Ne;let Ze=rt<=B;if(!Ze&&R>0){const vt=s[he]-pe,De=s[he+1]-me,Be=s[he+2]-ae,tt=we*vt+Le*De+Ne*Be;if(tt>0){const Xe=vt*vt+De*De+Be*Be;if(Xe>1e-24){const ve=Math.min(R,tt/Xe);Ze=rt-2*ve*tt+ve*ve*Xe<=B}}}Ze&&this.union(G,Me,l,p)&&P++,Me=D[Me],xe++}else for(;Me>=0&&xe<16;){const he=Me*3,we=i[he]-ne,Le=i[he+1]-oe,Ne=i[he+2]-le,rt=we*we+Le*Le+Ne*Ne;let Ze=rt<=B;if(!Ze&&R>0){const vt=s[he]-pe,De=s[he+1]-me,Be=s[he+2]-ae,tt=we*vt+Le*De+Ne*Be;if(tt>0){const Xe=vt*vt+De*De+Be*Be;if(Xe>1e-24){const ve=Math.min(R,tt/Xe);Ze=rt-2*ve*tt+ve*ve*Xe<=B}}}Ze&&this.union(G,Me,l,p)&&P++,Me=D[Me],xe++}}}}}}if(P===0)return null;for(let y=0;y<c;y++)this.rootMass[y]=0,this.rootPx[y]=0,this.rootPy[y]=0,this.rootPz[y]=0,this.rootVx[y]=0,this.rootVy[y]=0,this.rootVz[y]=0,this.rootBH[y]=0,this.rootAbsorbed[y]=0;for(let y=0;y<c;y++){const T=this.find(y),F=y*3,I=l[y];this.rootMass[T]+=I,this.rootPx[T]+=I*i[F],this.rootPy[T]+=I*i[F+1],this.rootPz[T]+=I*i[F+2],this.rootVx[T]+=I*s[F],this.rootVy[T]+=I*s[F+1],this.rootVz[T]+=I*s[F+2],T!==y&&(this.rootAbsorbed[T]=1),p[y]===3&&(this.rootBH[T]=1)}const b=w/Math.max(1,c-P),A=[];let C=0;for(let y=0;y<c;y++){if(this.find(y)!==y)continue;const F=Math.max(1e-18,this.rootMass[y]),I=this.rootAbsorbed[y]===1,z=y*3,N=C*3;i[N]=this.rootPx[y]/F,i[N+1]=this.rootPy[y]/F,i[N+2]=this.rootPz[y]/F,s[N]=this.rootVx[y]/F,s[N+1]=this.rootVy[y]/F,s[N+2]=this.rootVz[y]/F,o[N]=o[z],o[N+1]=o[z+1],o[N+2]=o[z+2],l[C]=F,d[C]=d[y];const Y=this.rootBH[y]===1||p[y]===3;if(p[C]=Y?3:I&&F>b*4?1:p[y],M[C]=I?1:M[y],m[C]=I?1:m[y],I){const K=Math.pow(F/Math.max(1e-18,b),.32);f[C]=Y?Math.min(6.4,Math.max(4.6,2.4*K)):Math.min(4.2,Math.max(f[y],1.45*K)),A.length<48&&A.push({x:i[N],y:i[N+1],z:i[N+2],isBH:Y,scale:Math.min(2.8,Math.max(.9,Math.pow(F/Math.max(1e-18,b),.25)))})}else f[C]=f[y];this.oldToNew[y]=C,C++}for(let y=0;y<c;y++){const T=this.find(y);this.oldToNew[y]=this.oldToNew[T]}return{newCount:C,mergedPairs:c-C,oldToNew:this.oldToNew,flashes:A}}}const Ut={starCount:2e11,particleCount:5e4,cloudRadius:32,initialSpin:1.02,turbulence:.14,clumpiness:.35,darkMatterRatio:1.5,gasCooling:.72,cloudFlattening:.16,massDistribution:"salpeter",massRatioMax:12,imfSlope:2.35,seed:42},Oh={exposure:.4,starSize:1.25,bloomStrength:.78,colorMode:"physical",showReferenceGrid:!1,showTrails:!0,trailDurationFrac:.035,adaptiveTimestep:!0,shortRangeP3M:!0,relativisticGR:!0,corotatingFrame:!1,mergersEnabled:!1,mergeRadiusKpc:Tr,autoOrbit:!0,hdrDisplay:!0},Oa=[{id:"milky-way",name:"Milky Way (200B Stars)",description:"200B-star barred spiral collapsing from a rotating gas cloud",config:{starCount:2e11,particleCount:5e4,cloudRadius:32,initialSpin:1.02,turbulence:.14,clumpiness:.35,darkMatterRatio:1.5,gasCooling:.72,cloudFlattening:.16,massDistribution:"salpeter",massRatioMax:12,imfSlope:2.35,seed:42}},{id:"andromeda",name:"Andromeda (400B Stars)",description:"400B-star massive spiral with a deep dark-matter halo",config:{starCount:4e11,particleCount:65e3,cloudRadius:42,initialSpin:1.05,turbulence:.14,clumpiness:.3,darkMatterRatio:2,gasCooling:.74,cloudFlattening:.18,massDistribution:"salpeter",massRatioMax:14,imfSlope:2.35,seed:108}},{id:"galaxy-merger",name:"Milky Way + Andromeda (Merger)",description:"Two mature spiral galaxies on a tilted grazing collision course producing tidal tails and core coalescence",config:{starCount:4e11,particleCount:6e4,cloudRadius:50,initialSpin:1,turbulence:.14,clumpiness:.25,darkMatterRatio:1.4,gasCooling:.1,cloudFlattening:.22,massDistribution:"salpeter",massRatioMax:12,imfSlope:2.35,morphology:"galaxy-merger",seed:2026}},{id:"cartwheel-ring",name:"Cartwheel Ring Galaxy (180B Stars)",description:"Compact intruder plunging nearly head-on through a spinning disk to drive an expanding starburst ring",config:{starCount:18e10,particleCount:6e4,cloudRadius:36,initialSpin:1,turbulence:.1,clumpiness:.28,darkMatterRatio:1.2,gasCooling:.15,cloudFlattening:.14,massDistribution:"salpeter",massRatioMax:12,imfSlope:2.35,morphology:"cartwheel-ring",seed:4096}},{id:"polar-tidal-stream",name:"Polar Tidal Stream (240B Stars)",description:"Satellite dwarf on a tight polar orbit shredded into sweeping stellar tidal streams around a host spiral",config:{starCount:24e10,particleCount:6e4,cloudRadius:38,initialSpin:1,turbulence:.12,clumpiness:.22,darkMatterRatio:1.6,gasCooling:.08,cloudFlattening:.2,massDistribution:"salpeter",massRatioMax:12,imfSlope:2.35,morphology:"polar-tidal-stream",seed:8192}},{id:"elliptical",name:"Elliptical Collapse (250B Stars)",description:"Low-spin turbulent cloud merging into a hot spheroid",config:{starCount:25e10,particleCount:5e4,cloudRadius:30,initialSpin:.1,turbulence:.55,clumpiness:.4,darkMatterRatio:3.5,gasCooling:.08,cloudFlattening:.05,massDistribution:"lognormal",massRatioMax:8,seed:7}},{id:"starburst",name:"Clumpy Starburst (150B Stars)",description:"Fragmented Jeans clumps coalescing with intense starbursts",config:{starCount:15e10,particleCount:55e3,cloudRadius:36,initialSpin:.8,turbulence:.3,clumpiness:.85,darkMatterRatio:4,gasCooling:.72,cloudFlattening:.12,massDistribution:"salpeter",massRatioMax:25,imfSlope:1.95,seed:314}},{id:"ring",name:"High-Spin Ring (60B Stars)",description:"Rapid angular momentum forms a luminous outer ring disk",config:{starCount:6e10,particleCount:45e3,cloudRadius:34,initialSpin:1.45,turbulence:.15,clumpiness:.25,darkMatterRatio:3,gasCooling:.65,cloudFlattening:.2,massDistribution:"lognormal",massRatioMax:6,seed:99}},{id:"open-cluster",name:"Open Star Cluster (500 Stars)",description:"Exact 1:1 direct N-body collapse of 500 young stars with Salpeter IMF",config:{starCount:500,particleCount:5e4,cloudRadius:24,initialSpin:.72,turbulence:.22,clumpiness:.55,darkMatterRatio:0,gasCooling:0,cloudFlattening:.1,massDistribution:"salpeter",massRatioMax:25,imfSlope:2.35,seed:21}},{id:"smbh-slingshot",name:"SMBH Tidal Slingshot (600 Stars)",description:"Plunging star cluster torn apart by a supermassive black hole into bound rosettes and hypervelocity ejecta",config:{starCount:600,particleCount:5e4,cloudRadius:30,initialSpin:.78,turbulence:.14,clumpiness:.35,darkMatterRatio:0,gasCooling:0,cloudFlattening:.25,massDistribution:"central-dominant",massRatioMax:100,morphology:"smbh-slingshot",seed:777}},{id:"central-star",name:"Solar System / Central Core (12 Bodies)",description:"Dominant central star orbited by 11 lighter bodies with glowing trails",config:{starCount:12,particleCount:5e4,cloudRadius:28,initialSpin:.96,turbulence:.06,clumpiness:0,darkMatterRatio:0,gasCooling:0,cloudFlattening:.65,massDistribution:"central-dominant",massRatioMax:85,seed:12}},{id:"three-body",name:"Three-Body Dance (3 Stars)",description:"Chaotic mutual Newtonian 3-body gravitational choreography",config:{starCount:3,particleCount:5e4,cloudRadius:26,initialSpin:.82,turbulence:.25,clumpiness:0,darkMatterRatio:0,gasCooling:0,cloudFlattening:.2,massDistribution:"salpeter",massRatioMax:4,imfSlope:2.35,seed:17}},{id:"figure-eight",name:"Figure-Eight 3-Body Orbit (3 Stars)",description:"Exact Chenciner-Montgomery periodic 3-body choreography tracing a closed infinity loop",config:{starCount:3,particleCount:5e4,cloudRadius:24,initialSpin:1,turbulence:.05,clumpiness:0,darkMatterRatio:0,gasCooling:0,cloudFlattening:0,massDistribution:"uniform",massRatioMax:1,morphology:"figure-eight",seed:8}},{id:"trojan-lagrange",name:"Trojan & Horseshoe Lagrange (5 Bodies)",description:"Star + massive gas giant with L4/L5 Trojan asteroids and a co-orbital horseshoe body",config:{starCount:5,particleCount:5e4,cloudRadius:26,initialSpin:1,turbulence:.05,clumpiness:0,darkMatterRatio:0,gasCooling:0,cloudFlattening:.7,massDistribution:"central-dominant",massRatioMax:85,morphology:"trojan-lagrange",seed:60}},{id:"binary-star",name:"Binary Star System (2 Stars)",description:"Exact 2-body Keplerian binary stars orbiting a shared barycenter",config:{starCount:2,particleCount:5e4,cloudRadius:24,initialSpin:.85,turbulence:.05,clumpiness:0,darkMatterRatio:0,gasCooling:0,cloudFlattening:0,massDistribution:"bimodal",massRatioMax:1.5,seed:42}}];function Nh(h){let i=h();i<1e-7&&(i=1e-7);const s=h();return Math.sqrt(-2*Math.log(i))*Math.cos(2*Math.PI*s)}function Jc(h){const i=h/(h+10);return Math.min(.96,Math.max(.15,i))}function ef(h,i,s,o){const l=new Float32Array(h);if(h<=0)return l;const d=Math.max(1,s.massRatioMax),p=s.massDistribution;if(p==="uniform")return l.fill(i/h),l;if(p==="central-dominant"){if(h===1)return l[0]=i,l;const w=Jc(d);l[0]=i*w;const R=i*(1-w);let B=0;for(let b=1;b<h;b++){const A=.65+.7*o();l[b]=A,B+=A}const P=R/B;for(let b=1;b<h;b++)l[b]*=P;return l}if(p==="bimodal"){if(h===2){const B=d+1;return l[0]=i*d/B,l[1]=i/B,l}if(h===3){const B=d,P=1,b=.85,A=B+P+b;return l[0]=i*B/A,l[1]=i*P/A,l[2]=i*b/A,l}let w=0;for(let B=0;B<h;B++){const b=B===0||o()<.15?d*(.9+.2*o()):1*(.85+.3*o());l[B]=b,w+=b}const R=i/w;for(let B=0;B<h;B++)l[B]*=R;return l}if(p==="lognormal"){const w=Math.max(1.01,d);if(h===2){const C=Math.pow(w,.35),y=C+1;return l[0]=i*C/y,l[1]=i/y,l}const R=Math.log(w)/3.2,B=1/Math.sqrt(w),P=Math.sqrt(w);let b=0;for(let C=0;C<h;C++){const y=Nh(o),T=Math.exp(R*y),F=T<B?B:T>P?P:T;l[C]=F,b+=F}const A=i/b;for(let C=0;C<h;C++)l[C]*=A;return l}const M=Math.max(1.01,d);if(h===2){const w=Math.sqrt(M),R=w+1;return l[0]=i*w/R,l[1]=i/R,l}const f=1-s.imfSlope,c=Math.pow(M,f)-1;let S=0;for(let w=0;w<h;w++){const R=o(),B=Math.abs(f)<1e-4?Math.pow(M,R):Math.pow(1+R*c,1/f);l[w]=B,S+=B}const g=i/S;for(let w=0;w<h;w++)l[w]*=g;return l}function di(h){const i=h.length,s=16,o=new Array(s).fill(0);if(i===0)return{min:0,max:0,median:0,ratio:1,histogram:o};let l=1/0,d=-1/0;for(let R=0;R<i;R++){const B=h[R];B<l&&(l=B),B>d&&(d=B)}const p=d/Math.max(1e-18,l),M=Math.max(1,i/1024|0),m=[];for(let R=0;R<i;R+=M)m.push(h[R]);m.sort((R,B)=>R-B);const f=m[m.length>>1]??l;if(p<1.05)return o[8]=1,{min:l,max:d,median:f,ratio:p,histogram:o};const c=Math.log10(Math.max(1e-18,l)),S=Math.log10(Math.max(1e-18,d)),g=1/Math.max(1e-9,S-c);for(let R=0;R<i;R++){const B=Math.log10(Math.max(1e-18,h[R])),P=Math.min(s-1,Math.max(0,Math.floor((B-c)*g*s)));o[P]++}let w=0;for(let R=0;R<s;R++)o[R]>w&&(w=o[R]);if(w>0)for(let R=0;R<s;R++)o[R]/=w;return{min:l,max:d,median:f,ratio:p,histogram:o}}function Hi(h){let i=h>>>0;return()=>{i=i+1831565813>>>0;let s=Math.imul(i^i>>>15,1|i);return s=s+Math.imul(s^s>>>7,61|s)^s,((s^s>>>14)>>>0)/4294967296}}function Qe(h){let i=h();i<1e-7&&(i=1e-7);const s=h();return Math.sqrt(-2*Math.log(i))*Math.cos(2*Math.PI*s)}function tf(h,i,s){return h<i?i:h>s?s:h}function Qr(h,i,s,o){let l=0,d=0,p=0,M=0,m=0,f=0,c=0;for(let S=0;S<o;S++){const g=s[S],w=S*3;l+=h[w]*g,d+=h[w+1]*g,p+=h[w+2]*g,M+=i[w]*g,m+=i[w+1]*g,f+=i[w+2]*g,c+=g}l/=c,d/=c,p/=c,M/=c,m/=c,f/=c;for(let S=0;S<o;S++){const g=S*3;h[g]-=l,h[g+1]-=d,h[g+2]-=p,i[g]-=M,i[g+1]-=m,i[g+2]-=f}}function Fn(h,i,s,o,l){const d=i.length;for(let p=0;p<d;p++)if(o&&p===0)h[0]=l?3.2:2.8;else{const M=i[p]/Math.max(1e-18,s),m=tf(Math.pow(M,.32),.68,2.8);h[p]*=m}}function Oc(h,i,s,o,l){const d=Math.cos(o),p=Math.sin(o),M=Math.cos(l),m=Math.sin(l),f=i*d-s*p,c=i*p+s*d,S=h*M+c*m,g=-h*m+c*M;return[S,f,g]}function qa(h,i,s,o,l){const d=s.effectiveBodies,p=new Float32Array(d*3),M=new Float32Array(d*3),m=new Uint8Array(d),f=new Float32Array(d),c=new Float32Array(d),S=new Float32Array(d),g=s.radiusPhys,w=s.G,R=s.baryonMass,B=R/d,P=1-Math.min(.85,Math.max(0,i.cloudFlattening)),b=i.massDistribution==="central-dominant";for(const T of h){const F=T.galRad,I=.32*F,z=.14*F,N=1+s.dmWeight*i.darkMatterRatio*.25;for(let Y=T.start;Y<T.end;Y++){const K=Y*3,W=l();let X=0;W>.88?X=2:W>.62&&(X=1),m[Y]=X,S[Y]=.72+.9*Math.pow(l(),1.3);let q=0,H=0,D=0,V=0,_=0,j=0;if(X===1){const ne=Math.min(.94,l()),oe=Math.min(.45*F,z*Math.sqrt(ne/(1-ne))),le=l()*Math.PI*2,pe=2*l()-1,me=Math.sqrt(Math.max(0,1-pe*pe));q=oe*me*Math.cos(le),H=oe*me*Math.sin(le),D=oe*pe*.72,f[Y]=.88+.12*l(),c[Y]=.05,S[Y]*=1.1;const ae=T.galMass*N*(.28*Math.pow(oe/(oe+z),2)+.72*Math.pow(Math.min(1,oe/F),1.5)),ue=Math.sqrt(w*ae/(oe+.08*F)),Se=Math.hypot(q,H);if(Se>1e-4){const Ce=T.spinSign*.45*i.initialSpin*ue;V+=-H/Se*Ce,_+=q/Se*Ce}const be=(.35+i.turbulence*.8)*ue;V+=Qe(l)*be,_+=Qe(l)*be,j+=Qe(l)*be}else if(X===0){const ne=Math.pow(l(),.72),oe=F*(.04+.96*ne);let le=l()*Math.PI*2;const pe=2*(le-2.4*Math.log(Math.max(.15,oe/I)));le-=.28*Math.sin(pe);const me=.5+.5*Math.cos(pe);q=oe*Math.cos(le),H=oe*Math.sin(le),D=Qe(l)*F*(.032+.045*P)*(.6+.4*(oe/F)),f[Y]=.68+.32*me,c[Y]=(.12+.42*me)*(.4+.6*i.clumpiness);const ae=Math.min(1,oe/F),ue=T.galMass*N*(.26*Math.pow(oe/(oe+z),2)+.74*(1-(1+oe/I)*Math.exp(-oe/I))*(.75+.25*ae)),Se=Math.sqrt(w*ue/(oe+.07*F)),be=T.spinSign*(.85+.2*i.initialSpin)*Se;V=-Math.sin(le)*be,_=Math.cos(le)*be;const Ce=(.06+i.turbulence*.42)*Se;V+=Qe(l)*Ce,_+=Qe(l)*Ce,j+=Qe(l)*Ce*.55}else{const ne=F*(.28+.88*Math.pow(l(),.7)),oe=l()*Math.PI*2,le=2*l()-1,pe=Math.sqrt(Math.max(0,1-le*le));q=ne*pe*Math.cos(oe),H=ne*pe*Math.sin(oe),D=ne*le,f[Y]=.62+.28*l(),c[Y]=0;const me=T.galMass*N*Math.min(1,ne/F),ae=Math.sqrt(w*me/(ne+.1*F)),ue=Math.hypot(q,H);if(ue>1e-4){const be=T.spinSign*.25*i.initialSpin*ae;V+=-H/ue*be,_+=q/ue*be}const Se=(.45+i.turbulence*.7)*ae;V+=Qe(l)*Se,_+=Qe(l)*Se,j+=Qe(l)*Se}const[G,k,U]=Oc(q,H,D,T.tiltX,T.tiltY),[Q,te,J]=Oc(V,_,j,T.tiltX,T.tiltY);p[K]=T.center[0]+G,p[K+1]=T.center[1]+k,p[K+2]=T.center[2]+U,M[K]=T.velCenter[0]+Q,M[K+1]=T.velCenter[1]+te,M[K+2]=T.velCenter[2]+J}}Fn(S,o,B,b,!1),Qr(p,M,o,d);const A=[];if(s.dmWeight>0||s.coreAnchorWeight>0){let T=0;for(const I of h)T+=I.galMass;const F=1/Math.max(1e-12,T);for(const I of h){let z=0,N=0,Y=0,K=0,W=0,X=0,q=0;for(let D=I.start;D<I.end;D++){const V=o[D],_=D*3;z+=p[_]*V,N+=p[_+1]*V,Y+=p[_+2]*V,K+=M[_]*V,W+=M[_+1]*V,X+=M[_+2]*V,q+=V}const H=1/Math.max(1e-12,q);A.push({x:z*H,y:N*H,z:Y*H,vx:K*H,vy:W*H,vz:X*H,massFrac:I.galMass*F,scaleRadius:.72*Math.max(I.galRad*1.35,.45*g)})}}const C=4/3*Math.PI*g*g*g*.4,y=R/Math.max(1,C);return{pos:p,vel:M,mass:o,type:m,ignition:f,starburst:c,sizeFactor:S,totalBaryonMass:R,refRho:y,halos:A.length>0?A:void 0}}function $a(h,i){let s=0,o=0;for(let l=0;l<h.length;l++)l<i?s+=h[l]:o+=h[l];return[s,o]}function Vh(h,i,s,o){const l=i.effectiveBodies,d=i.radiusPhys,p=i.G,M=Math.max(1,Math.round(l*.58)),[m,f]=$a(s,M),c=Math.max(1e-12,m+f),S=1.08*d,g=[1,.22,.14],w=Math.hypot(g[0],g[1],g[2]),R=g[0]/w,B=g[1]/w,P=g[2]/w,b=[-B,R,.24],A=Math.hypot(b[0],b[1],b[2])||1,C=b[0]/A,y=b[1]/A,T=b[2]/A,F=[-(f/c)*S*R,-(f/c)*S*B,-(f/c)*S*P],I=[m/c*S*R,m/c*S*B,m/c*S*P],z=i.dmWeight*h.darkMatterRatio*.35*c,N=Math.sqrt(p*(c+z)/Math.max(1,S)),Y=.56*N,K=.42*N*(.4+.6*h.initialSpin),W=[f/c*(Y*R-K*C),f/c*(Y*B-K*y),f/c*(Y*P-K*T)],X=[-(m/c)*(Y*R-K*C),-(m/c)*(Y*B-K*y),-(m/c)*(Y*P-K*T)];return qa([{start:0,end:M,galMass:m,galRad:.44*d,center:F,velCenter:W,tiltX:.55,tiltY:-.32,spinSign:1},{start:M,end:l,galMass:f,galRad:.36*d,center:I,velCenter:X,tiltX:-.44,tiltY:.42,spinSign:1}],h,i,s,o)}function Hh(h,i,s,o){const l=i.effectiveBodies,d=i.radiusPhys,p=i.G,M=Math.max(1,Math.round(l*.8)),[m,f]=$a(s,M),c=Math.max(1e-12,m+f),S=[.05*d,-.03*d,.72*d],g=Math.hypot(S[0],S[1],S[2]),w=S[0]/g,R=S[1]/g,B=S[2]/g,P=i.dmWeight*h.darkMatterRatio*.35*c,b=1.36*Math.sqrt(p*(c+P)/Math.max(1,g))*(.5+.5*h.initialSpin),A=[-.07,.04,-1],C=Math.hypot(A[0],A[1],A[2]),y=A[0]/C*b,T=A[1]/C*b,F=A[2]/C*b;return qa([{start:0,end:M,galMass:m,galRad:.6*d,center:[-(f/c)*g*w,-(f/c)*g*R,-(f/c)*g*B],velCenter:[-(f/c)*y,-(f/c)*T,-(f/c)*F],tiltX:.14,tiltY:-.08,spinSign:1},{start:M,end:l,galMass:f,galRad:.17*d,center:[m/c*g*w,m/c*g*R,m/c*g*B],velCenter:[m/c*y,m/c*T,m/c*F],tiltX:.55,tiltY:.28,spinSign:-1}],h,i,s,o)}function Wh(h,i,s,o){const l=i.effectiveBodies,d=i.radiusPhys,p=i.G,M=Math.max(1,Math.round(l*.84)),[m,f]=$a(s,M),c=Math.max(1e-12,m+f),S=.66*d,g=[.16,0,.987],w=Math.hypot(g[0],g[1],g[2]),R=g[0]/w,B=g[1]/w,P=g[2]/w,b=i.dmWeight*h.darkMatterRatio*.35*c,C=.76*Math.sqrt(p*(c+b)/Math.max(1,S))*(.45+.55*h.initialSpin),y=[-.987,.18,.16],T=Math.hypot(y[0],y[1],y[2]),F=y[0]/T*C,I=y[1]/T*C,z=y[2]/T*C;return qa([{start:0,end:M,galMass:m,galRad:.5*d,center:[-(f/c)*S*R,-(f/c)*S*B,-(f/c)*S*P],velCenter:[-(f/c)*F,-(f/c)*I,-(f/c)*z],tiltX:.22,tiltY:-.15,spinSign:1},{start:M,end:l,galMass:f,galRad:.14*d,center:[m/c*S*R,m/c*S*B,m/c*S*P],velCenter:[m/c*F,m/c*I,m/c*z],tiltX:1.05,tiltY:.35,spinSign:1}],h,i,s,o)}function qh(h,i,s,o){const l=i.effectiveBodies,d=new Float32Array(l*3),p=new Float32Array(l*3),M=new Uint8Array(l),m=new Float32Array(l),f=new Float32Array(l),c=new Float32Array(l),S=i.radiusPhys,g=i.G,w=i.baryonMass,R=w*.86,B=w-R;let P=0;for(let _=1;_<l;_++)P+=s[_];const b=P>0?B/P:0;s[0]=R;for(let _=1;_<l;_++)s[_]=P>0?s[_]*b:B/Math.max(1,l-1);d[0]=0,d[1]=0,d[2]=0,p[0]=0,p[1]=0,p[2]=0,M[0]=3,m[0]=1,f[0]=.3,c[0]=4.6;const A=-.6*S,C=.24*S,y=.05*S,T=Math.hypot(A,C,y),F=.16*S,I=[.64,-.36,-.04],z=Math.hypot(I[0],I[1],I[2]),N=.94*Math.sqrt(g*w/Math.max(1e-6,T))*(.4+.6*h.initialSpin),Y=I[0]/z*N,K=I[1]/z*N,W=I[2]/z*N,X=Math.sqrt(g*B/Math.max(1e-6,.55*F))*(.65+.7*h.turbulence),q=1-Math.min(.85,Math.max(0,h.cloudFlattening)),H=B/Math.max(1,l-1);for(let _=1;_<l;_++){const j=_*3,G=Math.pow(o(),.65),k=F*(.08+.92*G),U=o()*Math.PI*2,Q=2*o()-1,te=Math.sqrt(Math.max(0,1-Q*Q)),J=k*te*Math.cos(U),ne=k*te*Math.sin(U),oe=k*Q*(.7+.3*q);d[j]=A+J,d[j+1]=C+ne,d[j+2]=y+oe;const le=Math.pow(Math.max(.2,s[_]/Math.max(1e-12,H)),.25);M[_]=_%5===0?1:_%3===0?2:0,m[_]=.85+.15*o(),f[_]=.35,c[_]=tf(1.15*le,.7,2.2);const pe=.45*X*(k/Math.max(1e-6,F)),me=Math.hypot(J,ne),ae=me>1e-6?-ne/me*pe:0,ue=me>1e-6?J/me*pe:0;p[j]=Y+ae+Qe(o)*X,p[j+1]=K+ue+Qe(o)*X,p[j+2]=W+Qe(o)*X}Qr(d,p,s,l);const D=4/3*Math.PI*S*S*S*.25,V=w/Math.max(1,D);return{pos:d,vel:p,mass:s,type:M,ignition:m,starburst:f,sizeFactor:c,totalBaryonMass:w,refRho:V}}function rf(h,i){const s=i.effectiveBodies,o=new Float32Array(s*3),l=new Float32Array(s*3),d=new Uint8Array(s),p=new Float32Array(s),M=new Float32Array(s),m=new Float32Array(s),f=Hi(h.seed),c=i.radiusPhys,S=i.G,g=i.baryonMass,w=g/s,R=1-Math.min(.85,Math.max(0,h.cloudFlattening)),B=h.massDistribution==="central-dominant",P=ef(s,g,h,f);if(s>25){if(h.morphology==="galaxy-merger")return Vh(h,i,P,f);if(h.morphology==="cartwheel-ring")return Hh(h,i,P,f);if(h.morphology==="polar-tidal-stream")return Wh(h,i,P,f);if(h.morphology==="smbh-slingshot")return qh(h,i,P,f)}if(s===2){const q=P[0],H=P[1],D=q+H,V=.9*c;d[0]=0,d[1]=1,p[0]=1,p[1]=1,m[0]=2.4,m[1]=2.4,Fn(m,P,w,B,!0),o[0]=-(H/D)*V,o[1]=0,o[2]=0,o[3]=q/D*V,o[4]=0,o[5]=0;const _=Math.sqrt(S*D/V),j=h.initialSpin*_,G=(h.turbulence-.05)*.25*_;l[0]=0,l[1]=-(H/D)*j,l[2]=-(H/D)*G,l[3]=0,l[4]=q/D*j,l[5]=q/D*G;const k=g/Math.max(1,4/3*Math.PI*c*c*c);return{pos:o,vel:l,mass:P,type:d,ignition:p,starburst:M,sizeFactor:m,totalBaryonMass:g,refRho:k}}if(s===3){if(h.morphology==="figure-eight"){const H=g/3;P[0]=H,P[1]=H,P[2]=H;const D=.55*c,V=.97000436*D,_=.24308753*D,j=Math.sqrt(S*H/Math.max(1e-6,D))*h.initialSpin,G=-.93240737*j,k=-.86473146*j;o[0]=-V,o[1]=_,o[2]=0,l[0]=-.5*G,l[1]=-.5*k,l[2]=0,o[3]=V,o[4]=-_,o[5]=0,l[3]=-.5*G,l[4]=-.5*k,l[5]=0,o[6]=0,o[7]=0,o[8]=0,l[6]=G,l[7]=k,l[8]=0;for(let Q=0;Q<3;Q++)d[Q]=Q,p[Q]=1,m[Q]=2.4;Qr(o,l,P,3);const U=g/Math.max(1,4/3*Math.PI*c*c*c);return{pos:o,vel:l,mass:P,type:d,ignition:p,starburst:M,sizeFactor:m,totalBaryonMass:g,refRho:U}}if(B){o[0]=0,o[1]=0,o[2]=0,l[0]=0,l[1]=0,l[2]=0,d[0]=1,p[0]=1,m[0]=2.6;for(let H=1;H<3;H++){const D=H*3,V=c*(.38+.38*(H-1)),_=(H-1)*Math.PI+(f()-.5)*.4;o[D]=V*Math.cos(_),o[D+1]=V*Math.sin(_),o[D+2]=(f()-.5)*.1*c*R,d[H]=0,p[H]=1,m[H]=2.1;const j=Math.sqrt(S*(P[0]+P[H])/V),G=h.initialSpin*j;l[D]=-Math.sin(_)*G+Qe(f)*h.turbulence*.15*j,l[D+1]=Math.cos(_)*G+Qe(f)*h.turbulence*.15*j,l[D+2]=Qe(f)*h.turbulence*.12*j}}else{const H=.55*c,D=Math.sqrt(S*g/(.9*c));for(let V=0;V<3;V++){const _=V*3,j=V*2*Math.PI/3+(f()-.5)*.35,G=H*(.85+.3*f());o[_]=G*Math.cos(j),o[_+1]=G*Math.sin(j),o[_+2]=(f()-.5)*.22*c*R,d[V]=V%3,p[V]=1,m[V]=2.3;const k=h.initialSpin*.85*D;l[_]=-Math.sin(j)*k+Qe(f)*h.turbulence*.32*D,l[_+1]=Math.cos(j)*k+Qe(f)*h.turbulence*.32*D,l[_+2]=Qe(f)*h.turbulence*.28*D}}Fn(m,P,w,B,!0),Qr(o,l,P,3);const q=g/Math.max(1,4/3*Math.PI*c*c*c);return{pos:o,vel:l,mass:P,type:d,ignition:p,starburst:M,sizeFactor:m,totalBaryonMass:g,refRho:q}}if(s<=25){if(h.morphology==="trojan-lagrange"&&s>=3){const H=g*.975,D=g*.0245,V=(g-H-D)/(s-2);P[0]=H,P[1]=D;for(let Q=2;Q<s;Q++)P[Q]=V;const _=H+D,j=D/_,G=.56*c,k=Math.sqrt(S*_/Math.max(1e-6,G*G*G))*h.initialSpin;o[0]=-j*G,o[1]=0,o[2]=0,l[0]=0,l[1]=-j*G*k,l[2]=0,d[0]=1,p[0]=1,m[0]=3,o[3]=(1-j)*G,o[4]=0,o[5]=0,l[3]=0,l[4]=(1-j)*G*k,l[5]=0,d[1]=2,p[1]=1,m[1]=2.2;for(let Q=2;Q<s;Q++){const te=Q*3;if(d[Q]=0,p[Q]=1,m[Q]=1.55,Q===2){const J=Math.PI/3+.11,ne=(-j+Math.cos(J))*G,oe=Math.sin(J)*G;o[te]=ne,o[te+1]=oe,o[te+2]=0,l[te]=-k*oe,l[te+1]=k*ne,l[te+2]=0}else if(Q===3){const J=-Math.PI/3-.12,ne=.985*G,oe=-j*G+ne*Math.cos(J),le=ne*Math.sin(J);o[te]=oe,o[te+1]=le,o[te+2]=0,l[te]=-k*le,l[te+1]=k*oe,l[te+2]=0}else{const J=Math.PI-.18+(Q-4)*.45,ne=.955*G,oe=-j*G+ne*Math.cos(J),le=ne*Math.sin(J),pe=Math.hypot(oe,le),me=Math.sqrt(S*_/Math.max(1e-6,pe))*h.initialSpin;o[te]=oe,o[te+1]=le,o[te+2]=0,l[te]=-le/Math.max(1e-6,pe)*me,l[te+1]=oe/Math.max(1e-6,pe)*me,l[te+2]=0}}Qr(o,l,P,s);const U=g/Math.max(1,4/3*Math.PI*c*c*c);return{pos:o,vel:l,mass:P,type:d,ignition:p,starburst:M,sizeFactor:m,totalBaryonMass:g,refRho:U}}if(B){o[0]=0,o[1]=0,o[2]=0,l[0]=0,l[1]=0,l[2]=0,d[0]=1,p[0]=1,m[0]=2.8;const H=g-P[0];for(let D=1;D<s;D++){const V=D*3,_=(D-.5)/(s-1),j=c*(.18+.77*_),G=f()*Math.PI*2,k=Qe(f)*.08*j*R;o[V]=j*Math.cos(G),o[V+1]=j*Math.sin(G),o[V+2]=k,d[D]=0,p[D]=1,m[D]=1.85;const U=P[0]+H*Math.pow(_,1.4),Q=Math.sqrt(S*U/Math.max(.05*c,j)),te=h.initialSpin*Q;l[V]=-Math.sin(G)*te+Qe(f)*h.turbulence*.14*Q,l[V+1]=Math.cos(G)*te+Qe(f)*h.turbulence*.14*Q,l[V+2]=Qe(f)*h.turbulence*.12*Q*R}}else{const H=Math.sqrt(S*g/(.75*c));for(let D=0;D<s;D++){const V=D*3,_=c*(.2+.75*Math.pow(f(),.6)),j=f()*Math.PI*2,G=2*f()-1,k=Math.sqrt(Math.max(0,1-G*G)),U=_*k*Math.cos(j),Q=_*k*Math.sin(j),te=_*G*R;o[V]=U,o[V+1]=Q,o[V+2]=te,d[D]=D%3,p[D]=1,m[D]=1.85;const J=Math.hypot(U,Q),ne=h.initialSpin*.72*H*(J/(J+.15*c)),oe=J>1e-4?1/J:0;l[V]=-Q*oe*ne+Qe(f)*h.turbulence*.35*H,l[V+1]=U*oe*ne+Qe(f)*h.turbulence*.35*H,l[V+2]=Qe(f)*h.turbulence*.3*H}}Fn(m,P,w,B,!0),Qr(o,l,P,s);const q=g/Math.max(1,4/3*Math.PI*c*c*c);return{pos:o,vel:l,mass:P,type:d,ignition:p,starburst:M,sizeFactor:m,totalBaryonMass:g,refRho:q}}const b=i.dmWeight*h.darkMatterRatio*g,A=.72*c,C=12,y=new Float32Array(C*3),T=new Float32Array(C*3),F=new Float32Array(C);for(let q=0;q<C;q++){const H=c*(.22+.65*Math.pow(f(),.65)),D=q%2*Math.PI+(f()-.5)*1.4,V=2*f()-1,_=Math.sqrt(Math.max(0,1-V*V));y[q*3]=H*_*Math.cos(D),y[q*3+1]=H*_*Math.sin(D),y[q*3+2]=H*V*R,F[q]=c*(.08+.08*f()),T[q*3]=Qe(f)*.025,T[q*3+1]=Qe(f)*.025,T[q*3+2]=Qe(f)*.015}const I=Math.min(.65,Math.max(0,h.clumpiness*.55)),z=i.kind==="galaxy"||i.kind==="dwarf"?.22:.06;for(let q=0;q<s;q++){if(B&&q===0){d[0]=1,p[0]=1,m[0]=2.8,o[0]=0,o[1]=0,o[2]=0;continue}const H=f();let D=0;H>.95?D=2:H>.83&&(D=1),d[q]=D,m[q]=.7+.9*Math.pow(f(),1.3);const V=q*3;let _=0,j=0,G=0;if(D===0)if(p[q]=i.kind==="cluster"?.85:.02*f(),f()<I){const k=f()*C|0,U=F[k];_=y[k*3]+Qe(f)*U,j=y[k*3+1]+Qe(f)*U,G=y[k*3+2]+Qe(f)*U*R}else{const k=B?.08*c:0,U=k+(c-k)*Math.pow(f(),.58);let Q=f()*Math.PI*2;B||(Q-=z*Math.sin(2*Q));const te=2*f()-1,J=Math.sqrt(Math.max(0,1-te*te)),ne=B?1:1+.14*Math.cos(2*Q);_=U*J*Math.cos(Q)*ne,j=U*J*Math.sin(Q)*ne,G=U*te*R}else if(D===1){p[q]=.8+.2*f();const U=(B?.06*c:0)+.36*c*Math.pow(f(),.78),Q=f()*Math.PI*2,te=2*f()-1,J=Math.sqrt(Math.max(0,1-te*te));_=U*J*Math.cos(Q),j=U*J*Math.sin(Q),G=U*te*(.65+.35*R)}else{p[q]=.55+.3*f();const k=c*(.25+.9*Math.pow(f(),.65)),U=f()*Math.PI*2,Q=2*f()-1,te=Math.sqrt(Math.max(0,1-Q*Q));_=k*te*Math.cos(U),j=k*te*Math.sin(U),G=k*Q}o[V]=_,o[V+1]=j,o[V+2]=G}Fn(m,P,w,B,!1),Qr(o,l,P,s);const N=i.coreAnchorWeight*.025*g,Y=B?P[0]:0,K=g-Y;for(let q=0;q<s;q++){if(B&&q===0){l[0]=0,l[1]=0,l[2]=0;continue}const H=q*3,D=o[H],V=o[H+1],_=o[H+2],j=Math.sqrt(D*D+V*V),G=Math.sqrt(D*D+V*V+_*_),k=Math.min(1,G/c),U=Y+K*Math.pow(k,1.65),Q=b*Math.pow(G/(G+A),2),te=N+U+Q,J=(B?.08:.09)*c,ne=Math.sqrt(S*te/Math.sqrt(G*G+J*J)),oe=j>1e-4?Math.sqrt(j/(j+.06*c)):0,le=d[q],pe=le===0?1:le===1?.58:.4,me=B?.92:.86,ae=h.initialSpin*me*ne*oe*pe;let ue=0,Se=0,be=0;if(j>1e-4){const ke=1/j;ue+=-V*ke*ae,Se+=D*ke*ae}if(G>1e-4&&!B){const ke=-.025*ne,Ie=1/G;ue+=D*Ie*ke,Se+=V*Ie*ke,be+=_*Ie*ke}const Ce=le===2?.65:le===1?.45:.22,Fe=h.turbulence*Ce*ne;if(ue+=Qe(f)*Fe,Se+=Qe(f)*Fe,be+=Qe(f)*Fe,le===0&&h.clumpiness>.05){const ke=q%C;ue+=T[ke*3]*ne*.7,Se+=T[ke*3+1]*ne*.7,be+=T[ke*3+2]*ne*.7}l[H]=ue,l[H+1]=Se,l[H+2]=be}Qr(o,l,P,s);const W=4/3*Math.PI*c*c*c*R,X=g/Math.max(1,W);return{pos:o,vel:l,mass:P,type:d,ignition:p,starburst:M,sizeFactor:m,totalBaryonMass:g,refRho:X}}function gi(h){const i=Math.max(2,Math.round(h.starCount)),s=Math.max(100,Math.round(h.particleCount)),o=Math.max(2,Math.min(i,s)),l=o<=1e3?"direct":"pm";let d,p,M,m,f,c,S,g,w,R,B;if(i<=25)d="stellar",p="AU",M="yr",m=39.4784176,f=h.cloudRadius,c=i*1,S=0,g=0,w=0,R=4.74047,B=!0;else if(i<=1e5)d="cluster",p="pc",M="Myr",m=.0044985,f=h.cloudRadius*.5,c=i*.6,S=0,g=0,w=i>1e3?.15:0,R=.9777922,B=!0;else if(i<=1e8){d="dwarf",p="kpc",M="Myr",m=.044985,f=h.cloudRadius*.08,c=i*.5/1e10;const I=Math.min(1,Math.max(0,(Math.log10(i)-5)/3));S=I,g=I,w=.25+.75*I,R=977.7922,B=!0}else d="galaxy",p="kpc",M="Myr",m=.044985,f=h.cloudRadius,c=i/2e11*10,S=1,g=1,w=1,R=977.7922,B=!0;const P=c*(1+S*h.darkMatterRatio),b=Math.sqrt(f*f*f/(m*Math.max(1e-12,P)));let A,C,y;if(d==="galaxy"){const I=b/115;A=Math.max(.25,Math.min(4,1.5*I)),C=Math.max(4,Math.min(80,25*I)),y=Math.max(400,1500*I)}else d==="stellar"?(A=b*.012,C=b*.42,y=12*b):d==="cluster"?(A=b*.014,C=b*.42,y=18*b):(A=b*.014,C=b*.42,y=22*b);const T=d==="stellar"?y*12:y*6,F=i<=50?T*10:T;return{kind:d,solverMode:l,effectiveBodies:o,lengthUnit:p,timeUnit:M,G:m,radiusPhys:f,baryonMass:c,dmWeight:S,coreAnchorWeight:g,coolingWeight:w,velToKmS:R,trailsEnabled:B,tDyn:b,dtPhys:A,baseRatePerSec:C,epochDuration:y,maxTrailDuration:F}}function Ia(h,i,s,o){const l=Math.max(5e-5,s);if(o){const M=h==="direct"?32:24;if(l>=1)return M;const m=h==="direct"?i<=64?512:128:96;return Math.min(m,Math.max(M,Math.round(M/l)))}const d=h==="direct"?16:6;if(l>=1)return d;const p=h==="direct"?i<=64?4096:128:32;return Math.min(p,Math.max(d,Math.round(d/l)))}const qs=Math.log10(2),nf=Math.log10(4e11);function $h(h){const i=Math.max(2,Math.min(4e11,h));return Math.round((Math.log10(i)-qs)/(nf-qs)*1e3)}function Yh(h){const i=Math.max(0,Math.min(1,h/1e3)),s=Math.pow(10,qs+i*(nf-qs));if(s<25)return Math.max(2,Math.round(s));const l=Math.pow(10,Math.floor(Math.log10(s)))/10;return Math.max(2,Math.min(4e11,Math.round(s/l)*l))}const sf=5e-4,of=1,$s=Math.log10(sf),af=Math.log10(of),ji=1e4,Nc=1e6,Vc=5e6;function Xh(h,i){const s=Math.log10(ji),o=Math.log10(Math.max(ji*2,i)),l=Math.max(ji,Math.min(i,h));return Math.round((Math.log10(l)-s)/(o-s)*1e3)}function Kh(h,i){const s=Math.log10(ji),o=Math.log10(Math.max(ji*2,i)),l=Math.max(0,Math.min(1,h/1e3)),d=Math.pow(10,s+l*(o-s)),p=d<1e5?5e3:d<1e6?25e3:1e5;return Math.max(ji,Math.min(i,Math.round(d/p)*p))}function Qh(h){if(h>=1e6){const i=h/1e6;return`${i%1===0?i.toFixed(1):i.toFixed(2)}M cap`}return`${(h/1e3).toFixed(0)}k cap`}function Zh(h){const i=Math.max(sf,Math.min(of,h));return Math.round((Math.log10(i)-$s)/(af-$s)*1e3)}function Jh(h){const i=Math.max(0,Math.min(1,h/1e3));return Math.pow(10,$s+i*(af-$s))}function ep(h,i){return i==="Myr"&&h>=2e3?`${(h/1e3).toFixed(h>=1e4?1:2)} Gyr`:h<10?`${h.toFixed(1)} ${i}`:`${Math.round(h).toLocaleString()} ${i}`}function tp(h){if(h>=1e9){const i=h/1e9;return`${i>=100||i>=10?i.toFixed(0):i.toFixed(1)}B stars`}if(h>=1e6){const i=h/1e6;return`${i>=100||i>=10?i.toFixed(0):i.toFixed(1)}M stars`}if(h>=1e3){const i=h/1e3;return`${i>=100||i>=10?i.toFixed(0):i.toFixed(1)}k stars`}return`${h} ${h===1?"star":"stars"}`}const rp=[{label:"2",count:2},{label:"3",count:3},{label:"10",count:10},{label:"500",count:500},{label:"10k",count:1e4},{label:"1M",count:1e6},{label:"200B",count:2e11}];function It({label:h,valueDisplay:i,tooltip:s,min:o,max:l,step:d,value:p,dimmed:M,onChange:m,onRelease:f}){return L.jsxs("div",{title:s,style:{display:"flex",flexDirection:"column",gap:4,opacity:M?.55:1},children:[L.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:12},children:[L.jsx("span",{style:{color:"#cbd5e1"},children:h}),L.jsx("span",{className:"font-mono-num",style:{color:"#7dd3fc",fontSize:11.5,fontWeight:600},children:i})]}),L.jsx("input",{type:"range",className:"starfield-slider",min:o,max:l,step:d,value:p,onChange:c=>m(parseFloat(c.target.value)),onMouseUp:f,onTouchEnd:f})]})}const ip=[{id:"physical",label:"Physical"},{id:"doppler",label:"Doppler"},{id:"density",label:"Density"},{id:"mass",label:"Mass"},{id:"population",label:"Populations"}],np=[{id:"salpeter",label:"Power-Law IMF (Salpeter)"},{id:"uniform",label:"Equal Mass (Uniform)"},{id:"lognormal",label:"Log-Normal (Chabrier)"},{id:"bimodal",label:"Bimodal (Heavy & Light)"},{id:"central-dominant",label:"Central Massive Core"}];function sp({draftConfig:h,activePresetId:i,autoApplyOnRelease:s,visualConfig:o,maxTrailDuration:l,timeUnit:d,activeBodies:p,backend:M,hdrActive:m,onUpdateDraft:f,onReleaseSlider:c,onQuickSetStarCount:S,onSelectPreset:g,onToggleAutoApply:w,onUpdateVisual:R}){const B=Oa.find(z=>z.id===i),P=gi(h),b=h.starCount<=1e3,A=P.solverMode==="direct"?`Exact 1:1 Direct (${P.effectiveBodies} bodies)`:h.starCount<=h.particleCount?`Exact 1:1 PM (${P.effectiveBodies.toLocaleString()} bodies)`:`Super-Particle PM (${P.effectiveBodies.toLocaleString()} cap)`,C=P.radiusPhys>=10?`${P.radiusPhys.toFixed(0)} ${P.lengthUnit}`:`${P.radiusPhys.toFixed(1)} ${P.lengthUnit}`,y=Oe.useMemo(()=>{const z=Math.max(2,Math.min(h.starCount,400)),N=Hi(h.seed),Y=ef(z,z,h,N);return di(Y)},[h.starCount,h.massDistribution,h.massRatioMax,h.imfSlope,h.seed]),T=h.massDistribution==="central-dominant"?"Core Dominance":h.massDistribution==="bimodal"?"Heavy : Light Ratio":"Mass Spread (Max:Min)",F=h.massDistribution==="uniform"?"1:1":h.massDistribution==="central-dominant"?`${Math.round(Jc(h.massRatioMax)*100)}% core`:`${h.massRatioMax.toFixed(h.massRatioMax<5?1:0)}×`,I=h.massDistribution==="uniform"?"Equal 1:1":`max/min ${y.ratio>=10?y.ratio.toFixed(0):y.ratio.toFixed(1)}×`;return L.jsxs("aside",{className:"hud-glass hud-scroll",style:{position:"fixed",top:62,right:16,bottom:112,width:316,maxWidth:"calc(100vw - 32px)",borderRadius:14,padding:14,overflowY:"auto",display:"flex",flexDirection:"column",gap:14,zIndex:20},children:[L.jsxs("section",{style:{display:"flex",flexDirection:"column",gap:7},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:6,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8"},children:[L.jsx(Kc,{size:12,color:"#38bdf8"}),L.jsx("span",{children:"System Presets"})]}),L.jsxs("select",{value:i??"custom",onChange:z=>{z.target.value!=="custom"&&g(z.target.value)},style:{width:"100%",padding:"7px 10px",borderRadius:8,background:"rgba(15, 23, 42, 0.85)",border:"1px solid rgba(148, 163, 184, 0.25)",color:"#f1f5f9",fontSize:12.5,outline:"none",cursor:"pointer"},children:[Oa.map(z=>L.jsx("option",{value:z.id,children:z.name},z.id)),!i&&L.jsx("option",{value:"custom",children:"Custom Initial Conditions"})]}),B&&L.jsx("div",{style:{fontSize:11,color:"#94a3b8",lineHeight:1.4},children:B.description})]}),L.jsx("div",{style:{height:1,background:"rgba(148, 163, 184, 0.14)"}}),L.jsxs("section",{style:{display:"flex",flexDirection:"column",gap:10},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between"},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:6,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8"},children:[L.jsx(Dh,{size:12,color:"#38bdf8"}),L.jsx("span",{children:"Initial Conditions"})]}),L.jsxs("label",{style:{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,color:"#94a3b8",cursor:"pointer"},title:"Automatically restart simulation when releasing a slider",children:[L.jsx("input",{type:"checkbox",checked:s,onChange:z=>w(z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}}),"Auto-apply"]})]}),L.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:5},children:[L.jsx(It,{label:"Number of Stars (Bodies)",valueDisplay:tp(h.starCount),tooltip:"Logarithmic scale from 2 stars (exact 2-body) up to 400 billion stars",min:0,max:1e3,step:1,value:$h(h.starCount),onChange:z=>f("starCount",Yh(z)),onRelease:c}),L.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(7, minmax(0, 1fr))",gap:3},children:rp.map(z=>{const N=h.starCount===z.count;return L.jsx("button",{type:"button",className:`hud-btn ${N?"hud-btn-active":""}`,onClick:()=>S(z.count),style:{padding:"3px 0",fontSize:10.5,borderRadius:6},children:z.label},z.label)})}),L.jsx("div",{style:{fontSize:10.5,color:"#7dd3fc"},children:A})]}),L.jsx(It,{label:"Max Simulated Bodies",valueDisplay:Qh(h.particleCount),tooltip:"Maximum N-body super-particles used when star count exceeds this cap (logarithmic scale)",min:0,max:1e3,step:1,value:Xh(h.particleCount,M==="webgpu"?Vc:Nc),dimmed:h.starCount<=h.particleCount,onChange:z=>f("particleCount",Kh(z,M==="webgpu"?Vc:Nc)),onRelease:c}),L.jsx(It,{label:"Initial System Radius",valueDisplay:C,tooltip:"Initial separation / cloud radius scaled to the active physical regime",min:15,max:60,step:1,value:h.cloudRadius,onChange:z=>f("cloudRadius",z),onRelease:c}),L.jsx(It,{label:"Initial Spin",valueDisplay:h.initialSpin.toFixed(2),tooltip:"Initial angular momentum / orbital velocity factor (1.0 = circular for binary)",min:0,max:1.8,step:.02,value:h.initialSpin,onChange:z=>f("initialSpin",z),onRelease:c}),L.jsx(It,{label:"Velocity Dispersion",valueDisplay:h.turbulence.toFixed(2),tooltip:"Random 3D velocity perturbation / turbulence in the initial state",min:.05,max:1,step:.01,value:h.turbulence,onChange:z=>f("turbulence",z),onRelease:c}),L.jsx(It,{label:"Cloud Clumpiness",valueDisplay:h.clumpiness.toFixed(2),tooltip:"Fraction of protogalactic gas seeded into Jeans sub-clumps (N > 25)",min:0,max:1,step:.02,value:h.clumpiness,dimmed:h.starCount<=25,onChange:z=>f("clumpiness",z),onRelease:c}),L.jsx(It,{label:b?"Dark Matter Halo (Galaxy)":"Dark Matter Halo Ratio",valueDisplay:`${h.darkMatterRatio.toFixed(1)}×`,tooltip:"Dark matter halo mass relative to baryonic mass (active at galactic scales)",min:0,max:10,step:.2,value:h.darkMatterRatio,dimmed:P.dmWeight===0,onChange:z=>f("darkMatterRatio",z),onRelease:c}),L.jsx(It,{label:b?"Gas Cooling (Galaxy)":"Gas Cooling",valueDisplay:h.gasCooling.toFixed(2),tooltip:"Radiative dissipation settling collapsing gas into a thin disk",min:0,max:1,step:.02,value:h.gasCooling,dimmed:P.coolingWeight===0,onChange:z=>f("gasCooling",z),onRelease:c}),L.jsx(It,{label:"Cloud Flattening",valueDisplay:h.cloudFlattening.toFixed(2),tooltip:"Initial oblate flattening along the Z-axis",min:0,max:.7,step:.02,value:h.cloudFlattening,onChange:z=>f("cloudFlattening",z),onRelease:c}),L.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:8,padding:"9px 10px",borderRadius:10,background:"rgba(15, 23, 42, 0.52)",border:"1px solid rgba(148, 163, 184, 0.14)"},children:[L.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:11.5},children:[L.jsx("span",{style:{color:"#e2e8f0",fontWeight:600},children:"Body Mass Distribution"}),L.jsx("span",{className:"font-mono-num",style:{color:"#fbbf24",fontSize:10.5},children:I})]}),L.jsx("select",{"aria-label":"Body Mass Distribution",value:h.massDistribution,onChange:z=>f("massDistribution",z.target.value),onBlur:c,style:{width:"100%",padding:"6px 8px",borderRadius:7,background:"rgba(15, 23, 42, 0.9)",border:"1px solid rgba(148, 163, 184, 0.25)",color:"#f1f5f9",fontSize:12,outline:"none",cursor:"pointer"},children:np.map(z=>L.jsx("option",{value:z.id,children:z.label},z.id))}),L.jsx("svg",{viewBox:"0 0 160 32",preserveAspectRatio:"none",style:{width:"100%",height:30,display:"block",borderRadius:5,background:"rgba(4, 6, 13, 0.65)",padding:"3px 4px"},children:y.histogram.map((z,N)=>{const Y=Math.max(1.5,z*24),K=N*10+1,W=27-Y,X=N/15,q=X<.45?"#60a5fa":X<.78?"#38bdf8":"#fbbf24";return L.jsx("rect",{x:K,y:W,width:7.5,height:Y,rx:1.2,fill:q,opacity:z>0?.9:.16},N)})}),L.jsx(It,{label:T,valueDisplay:F,tooltip:"Ratio between heaviest and lightest bodies (or central core fraction)",min:1,max:100,step:1,value:h.massRatioMax,dimmed:h.massDistribution==="uniform",onChange:z=>f("massRatioMax",z),onRelease:c}),h.massDistribution==="salpeter"&&L.jsx(It,{label:"IMF Slope (α)",valueDisplay:`α = ${h.imfSlope.toFixed(2)}`,tooltip:"Salpeter power-law exponent (2.35 = standard Milky Way IMF)",min:1.1,max:3.2,step:.05,value:h.imfSlope,onChange:z=>f("imfSlope",z),onRelease:c})]})]}),L.jsx("div",{style:{height:1,background:"rgba(148, 163, 184, 0.14)"}}),L.jsxs("section",{style:{display:"flex",flexDirection:"column",gap:10},children:[L.jsx("div",{style:{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8"},children:"Display & Optics"}),L.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(3, minmax(0, 1fr))",gap:5},children:ip.map(z=>L.jsx("button",{type:"button",className:`hud-btn ${o.colorMode===z.id?"hud-btn-active":""}`,onClick:()=>R("colorMode",z.id),style:{padding:"6px 4px",fontSize:11},children:z.label},z.id))}),L.jsx(It,{label:"Exposure",valueDisplay:o.exposure.toFixed(2),tooltip:"HDR camera exposure",min:.1,max:2.5,step:.05,value:o.exposure,onChange:z=>R("exposure",z)}),L.jsx(It,{label:"Star Size",valueDisplay:o.starSize.toFixed(1),tooltip:"Apparent point size of stars and super-particles (up to 10.0)",min:.2,max:10,step:.1,value:o.starSize,onChange:z=>R("starSize",z)}),L.jsx(It,{label:"Bloom Glow",valueDisplay:o.bloomStrength.toFixed(2),tooltip:"Optical HDR bloom intensity",min:0,max:1.5,step:.05,value:o.bloomStrength,onChange:z=>R("bloomStrength",z)}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},title:"Unlock >1.0 peak brightness for Mac XDR / HDR displays",children:[L.jsxs("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:["HDR Display (EDR)",L.jsx("span",{style:{fontSize:9.5,fontWeight:600,padding:"1px 6px",borderRadius:999,background:m?"rgba(56, 189, 248, 0.16)":"rgba(148, 163, 184, 0.14)",color:m?"#7dd3fc":"#94a3b8"},children:m?"EDR Active":"SDR"})]}),L.jsx("input",{type:"checkbox","aria-label":"HDR Display (Mac EDR)",checked:o.hdrDisplay,onChange:z=>R("hdrDisplay",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},children:[L.jsxs("span",{children:["Star Trails"," ",L.jsxs("span",{style:{fontSize:10.5,color:"#64748b"},children:["(",p<=160?`all ${p}`:"160 tracers",")"]})]}),L.jsx("input",{type:"checkbox","aria-label":"Show star trails",checked:o.showTrails,onChange:z=>R("showTrails",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]}),L.jsx(It,{label:"Trail Duration",valueDisplay:ep(o.trailDurationFrac*l,d),tooltip:"How long star trails remain visible in simulation time (logarithmic scale)",min:0,max:1e3,step:1,value:Zh(o.trailDurationFrac),dimmed:!o.showTrails,onChange:z=>R("trailDurationFrac",Jh(z))}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},title:"Automatically subdivide steps for fast-curving bodies when direction changes sharply",children:[L.jsx("span",{children:"Adaptive Substeps"}),L.jsx("input",{type:"checkbox","aria-label":"Adaptive substeps",checked:o.adaptiveTimestep,onChange:z=>R("adaptiveTimestep",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},title:"Resolve close sub-grid binary encounters and cluster core collapse in 1k–25k PM runs",children:[L.jsx("span",{children:"Close-Encounter P³M"}),L.jsx("input",{type:"checkbox","aria-label":"Short-range P3M gravity",checked:o.shortRangeP3M,onChange:z=>R("shortRangeP3M",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},title:"1st-order Post-Newtonian General Relativity (perihelion precession for Black Holes and close few-body orbits)",children:[L.jsx("span",{children:"Relativistic GR (1PN)"}),L.jsx("input",{type:"checkbox","aria-label":"Relativistic GR 1PN correction",checked:o.relativisticGR,onChange:z=>R("relativisticGR",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},title:"Combine stars & black holes within Merge Radius, summing mass and conserving momentum",children:[L.jsx("span",{children:"Body Mergers (Stars & BH)"}),L.jsx("input",{type:"checkbox","aria-label":"Enable body mergers",checked:o.mergersEnabled,onChange:z=>R("mergersEnabled",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]}),L.jsx(It,{label:"Merge Radius",valueDisplay:Uh(o.mergeRadiusKpc),tooltip:"Capture radius from 1 AU up to 8 kpc within which stars & black holes combine (logarithmic scale)",min:0,max:1e3,step:1,value:Gh(o.mergeRadiusKpc),dimmed:!o.mergersEnabled,onChange:z=>{o.mergersEnabled||R("mergersEnabled",!0),R("mergeRadiusKpc",Lh(z))}}),L.jsxs("label",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,color:"#cbd5e1",cursor:"pointer"},children:[L.jsx("span",{children:"Reference Plane Grid"}),L.jsx("input",{type:"checkbox",checked:o.showReferenceGrid,onChange:z=>R("showReferenceGrid",z.target.checked),style:{accentColor:"#38bdf8",cursor:"pointer"}})]})]})]})}function op({stats:h,hudVisible:i}){const[s,o]=Oe.useState(!0);if(!i)return null;const l=h.rotationCurve,d=h.rotationCurveKeplerian,p=Math.max(2,l.length),M=220,m=68,f=6,c=6;let S=1;for(let A=0;A<l.length;A++)l[A]>S&&(S=l[A]);for(let A=0;A<d.length;A++)d[A]>S&&(S=d[A]);const g=A=>A.map((C,y)=>{const T=f+y/(p-1)*(M-f*2),F=m-c-Math.min(S,Math.max(0,C))/S*(m-c*2);return`${T.toFixed(1)},${F.toFixed(1)}`}).join(" "),w=g(l),R=g(d),B=h.virialRatio>=.75&&h.virialRatio<=1.35?"#4ade80":h.virialRatio<.75?"#38bdf8":"#fbbf24",P=Math.abs(h.energyDriftPct),b=P<.001?"<0.001%":`${h.energyDriftPct>=0?"+":""}${h.energyDriftPct.toFixed(P<.1?3:2)}%`;return L.jsxs("div",{className:"hud-glass","data-testid":"telemetry-panel",style:{position:"fixed",top:174,left:16,width:248,borderRadius:12,padding:s?"8px 12px 10px":"7px 12px",zIndex:18,pointerEvents:"auto"},children:[L.jsxs("button",{type:"button",onClick:()=>o(A=>!A),style:{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",background:"none",border:"none",padding:0,cursor:"pointer",color:"#cbd5e1"},title:"Toggle Rotation Curve v(r) & Virial Telemetry",children:[L.jsxs("span",{style:{display:"inline-flex",alignItems:"center",gap:6,fontSize:10.5,fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",color:"#94a3b8"},children:[L.jsx(Xc,{size:12,color:"#38bdf8"}),"Telemetry · 2K/|U| ",h.virialRatio.toFixed(2)]}),s?L.jsx(Bh,{size:13,color:"#64748b"}):L.jsx(Mh,{size:13,color:"#64748b"})]}),s&&L.jsxs("div",{style:{marginTop:8,display:"flex",flexDirection:"column",gap:6},children:[L.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:10.5,color:"#94a3b8"},children:[L.jsx("span",{children:"Rotation Curve v(r)"}),L.jsxs("span",{className:"font-mono-num",style:{color:"#cbd5e1"},children:[S<10?S.toFixed(1):Math.round(S)," km/s"]})]}),L.jsxs("svg",{width:M,height:m,viewBox:`0 0 ${M} ${m}`,style:{width:"100%",height:68,borderRadius:8,background:"rgba(15, 23, 42, 0.55)",border:"1px solid rgba(148, 163, 184, 0.14)"},children:[L.jsx("line",{x1:f,y1:m/2,x2:M-f,y2:m/2,stroke:"rgba(148, 163, 184, 0.16)",strokeDasharray:"2 3"}),d.length>1&&L.jsx("polyline",{fill:"none",stroke:"#f59e0b",strokeWidth:1.3,strokeDasharray:"3 3",opacity:.75,points:R}),l.length>1&&L.jsx("polyline",{fill:"none",stroke:"#38bdf8",strokeWidth:1.8,strokeLinejoin:"round",strokeLinecap:"round",points:w})]}),L.jsxs("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:10,color:"#64748b"},children:[L.jsxs("span",{children:[L.jsx("span",{style:{color:"#38bdf8"},children:"━"})," Obs ·"," ",L.jsx("span",{style:{color:"#f59e0b"},children:"┄"})," Baryon"]}),L.jsxs("span",{className:"font-mono-num",children:["0 → ",(h.halfMassRadius*2).toFixed(0)," ",h.lengthUnit]})]}),L.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,paddingTop:4,borderTop:"1px solid rgba(148, 163, 184, 0.12)",fontSize:10.5},children:[L.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:1},children:[L.jsx("span",{style:{color:"#64748b",fontSize:9.5},children:"Virial 2K/|U|"}),L.jsxs("span",{className:"font-mono-num",style:{color:B,fontWeight:600},children:[h.virialRatio.toFixed(2)," ",L.jsx("span",{style:{fontWeight:400,fontSize:9.5,color:"#94a3b8"},children:h.virialRatio<.75?"Infall":h.virialRatio<=1.35?"Bound":"Hot"})]})]}),L.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:1,textAlign:"right"},children:[L.jsx("span",{style:{color:"#64748b",fontSize:9.5},children:"Energy ΔE/E₀"}),L.jsx("span",{className:"font-mono-num",style:{color:"#e2e8f0",fontWeight:600},children:b})]})]})]})]})}const Ya=5e-5,Xa=25,Ys=Math.log10(Ya),lf=Math.log10(Xa);function ap(h){const i=Math.max(Ya,Math.min(Xa,h));return Math.round((Math.log10(i)-Ys)/(lf-Ys)*1e3)}function lp(h){const i=Math.max(0,Math.min(1,h/1e3)),s=Math.pow(10,Ys+i*(lf-Ys));return Math.abs(s-1)<.02?1:Math.max(Ya,Math.min(Xa,Number(s.toPrecision(2))))}function up(h,i){if(i==="yr"){const s=h*8766;return s<1?`${(h*525960).toFixed(1)} min`:h<.00274?`${s.toFixed(1)} hr`:h<.1?`${(h*365.25).toFixed(1)} d`:h<10?`${h.toFixed(2)} yr`:`${h.toFixed(1)} yr`}return h<.001?`${Math.round(h*1e6)} yr`:h<.05?`${(h*1e3).toFixed(1)} kyr`:h<10?`${h.toFixed(2)} Myr`:`${h.toFixed(1)} Myr`}function cp({playing:h,timeValue:i,timeUnit:s,baseDt:o,epochDuration:l,regimeKind:d,timeStepScale:p,autoOrbit:M,hasPendingChanges:m=!1,onTogglePlay:f,onStepOnce:c,onReset:S,onChangeTimeStepScale:g,onSelectCameraPreset:w,onToggleAutoOrbit:R}){const B=Math.max(1,l),P=Math.min(100,i/B*100),b=o*p,A=up(b,s),C=d==="stellar"?[`0 ${s} · Start`,`${Math.round(B*.25)} ${s}`,`${Math.round(B*.5)} ${s} · Orbits`,`${Math.round(B)}+ ${s}`]:d==="cluster"?[`0 ${s} · Cloud`,`${Math.round(B*.2)} ${s} · Collapse`,`${Math.round(B*.5)} ${s} · Virialize`,`${Math.round(B)}+ ${s}`]:[`0 ${s} · Cloud`,`${Math.round(B*.14)} ${s} · Collapse`,`${Math.round(B*.34)} ${s} · Disk`,`${Math.round(B)}+ ${s} · Spiral`];return L.jsxs("div",{className:"hud-glass",style:{position:"fixed",bottom:16,left:"50%",transform:"translateX(-50%)",borderRadius:14,padding:"10px 14px",display:"flex",flexDirection:"column",gap:9,width:"min(800px, calc(100vw - 32px))",zIndex:20},children:[L.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:4},children:[L.jsx("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10,color:"#94a3b8",letterSpacing:"0.04em"},children:C.map((y,T)=>L.jsx("span",{children:y},T))}),L.jsxs("div",{style:{position:"relative",height:6,borderRadius:999,background:"rgba(148, 163, 184, 0.16)",overflow:"hidden"},children:[L.jsx("div",{style:{position:"absolute",left:"14%",top:0,bottom:0,width:1,background:"rgba(255,255,255,0.2)"}}),L.jsx("div",{style:{position:"absolute",left:"34%",top:0,bottom:0,width:1,background:"rgba(255,255,255,0.2)"}}),L.jsx("div",{style:{width:`${P}%`,height:"100%",background:"linear-gradient(90deg, #818cf8 0%, #38bdf8 55%, #fbbf24 100%)",borderRadius:999,transition:"width 120ms linear"}})]})]}),L.jsxs("div",{style:{display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:10},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:6},children:[L.jsxs("button",{type:"button",className:"hud-btn hud-btn-primary",onClick:f,title:"Play / Pause (Space)",style:{minWidth:80},children:[h?L.jsx(Th,{size:14}):L.jsx(zh,{size:14}),L.jsx("span",{children:h?"Pause":"Play"})]}),L.jsxs("button",{type:"button",className:"hud-btn",onClick:c,title:`Advance 1 step (Δt = ${A})`,children:[L.jsx(_h,{size:14}),L.jsx("span",{children:"Step"})]}),L.jsxs("button",{type:"button",className:`hud-btn ${m?"hud-btn-primary":""}`,onClick:S,title:m?"Apply pending initial conditions & reset simulation (R)":"Reset initial state (R)",children:[L.jsx(Ah,{size:14}),L.jsx("span",{children:"Reset"})]})]}),L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:210,flex:"1 1 220px",maxWidth:310},title:"Integration step size Δt (0.00005× ultra-fine to 25× coarse; simulation runs as fast as hardware permits)",children:[L.jsx("button",{type:"button",onClick:()=>g(1),title:"Simulation step size (click to reset to 1.0×)",style:{background:"none",border:"none",padding:0,fontSize:11,fontWeight:600,color:p===1?"#94a3b8":"#7dd3fc",cursor:"pointer",whiteSpace:"nowrap"},children:"Time Step Δt"}),L.jsx("input",{type:"range","aria-label":"Simulation step size",className:"starfield-slider",min:0,max:1e3,step:1,value:ap(p),onChange:y=>g(lp(parseFloat(y.target.value)))}),L.jsx("span",{className:"font-mono-num",style:{fontSize:11,color:"#7dd3fc",minWidth:66,textAlign:"right",whiteSpace:"nowrap"},children:A})]}),L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:5},children:[L.jsx("button",{type:"button",className:"hud-btn",onClick:()=>w("oblique"),title:"Oblique 3D perspective",children:"3D"}),L.jsx("button",{type:"button",className:"hud-btn",onClick:()=>w("top"),title:"Face-on top view",children:"Top"}),L.jsx("button",{type:"button",className:"hud-btn",onClick:()=>w("edge"),title:"Edge-on thickness view",children:"Edge"}),L.jsxs("button",{type:"button",className:`hud-btn ${M?"hud-btn-active":""}`,onClick:R,title:"Toggle camera auto-orbit",children:[L.jsx(Rh,{size:13}),L.jsx("span",{children:"Orbit"})]})]})]})]})}const fp={"Binary Orbit":{bg:"rgba(56, 189, 248, 0.2)",text:"#7dd3fc",dot:"#38bdf8"},"Few-Body System":{bg:"rgba(167, 139, 250, 0.2)",text:"#ddd6fe",dot:"#a78bfa"},"Cluster Collapse":{bg:"rgba(244, 114, 182, 0.18)",text:"#fbcfe8",dot:"#f472b6"},"Virialized Cluster":{bg:"rgba(251, 191, 36, 0.18)",text:"#fde68a",dot:"#fbbf24"},"Protogalactic Cloud":{bg:"rgba(139, 92, 246, 0.18)",text:"#c4b5fd",dot:"#a78bfa"},"Gravitational Collapse":{bg:"rgba(236, 72, 153, 0.18)",text:"#f9a8d4",dot:"#f472b6"},"Disk Settling":{bg:"rgba(56, 189, 248, 0.18)",text:"#7dd3fc",dot:"#38bdf8"},"Spiral Structure":{bg:"rgba(34, 211, 238, 0.18)",text:"#67e8f9",dot:"#22d3ee"},"Mature Galaxy":{bg:"rgba(251, 191, 36, 0.18)",text:"#fde68a",dot:"#fbbf24"}};function dp(h){if(h>=1e9){const i=h/1e9;return`${i>=100?i.toFixed(0):i.toFixed(1)} Billion Stars`}if(h>=1e6){const i=h/1e6;return`${i>=100?i.toFixed(0):i.toFixed(1)} Million Stars`}return h>=1e4?`${(h/1e3).toFixed(1)}k Stars`:`${h.toLocaleString()} ${h===1?"Star":"Stars"}`}function hp(h){const i=h.solverMode==="direct"?"Direct":"PM";return h.starsPerBody<=1.05?`Exact 1:1 ${i} · ${h.particleCount.toLocaleString()} ${h.particleCount===1?"body":"bodies"}`:h.starsPerBody>=1e6?`${h.particleCount.toLocaleString()} ${i} bodies · ${(h.starsPerBody/1e6).toFixed(2)}M stars/body`:h.starsPerBody>=1e3?`${h.particleCount.toLocaleString()} ${i} bodies · ${(h.starsPerBody/1e3).toFixed(1)}k stars/body`:`${h.particleCount.toLocaleString()} ${i} bodies · ${Math.round(h.starsPerBody)} stars/body`}function pp(h,i,s){const o=s==="yr"?i<.01?4:i<.1?2:h<100?1:0:i<.02?4:i<.5?2:0;return o===0?`${Math.round(h).toLocaleString()} ${s}`:`${h.toLocaleString(void 0,{minimumFractionDigits:o,maximumFractionDigits:o})} ${s}`}function mp({stats:h,effectiveDt:i,hudVisible:s,onToggleHud:o}){const l=fp[h.phase],d=pp(h.timeValue,i,h.timeUnit),p=i<.02?4:i<.5?3:2,M=h.timeUnit==="yr"?`R½ ${h.halfMassRadius.toFixed(1)} ${h.lengthUnit}`:`${(h.timeValue/1e3).toFixed(p)} Gyr · R½ ${h.halfMassRadius.toFixed(1)} ${h.lengthUnit}`;return L.jsxs(L.Fragment,{children:[s&&L.jsxs("div",{style:{position:"fixed",top:16,left:16,right:348,display:"flex",flexWrap:"wrap",alignItems:"stretch",gap:8,pointerEvents:"none",zIndex:20},children:[L.jsxs("div",{className:"hud-glass",style:{borderRadius:12,padding:"8px 12px",display:"flex",flexDirection:"column",justifyContent:"center",gap:5,pointerEvents:"auto"},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8},children:[L.jsx(Kc,{size:15,color:"#38bdf8"}),L.jsx("span",{style:{fontSize:14,fontWeight:700,letterSpacing:"0.02em",color:"#f8fafc"},children:"STARFIELD"}),L.jsx("span",{style:{fontSize:11,color:"#94a3b8",borderLeft:"1px solid rgba(148,163,184,0.25)",paddingLeft:8},children:"3D N-Body"}),L.jsx("span",{style:{fontSize:10,fontWeight:700,letterSpacing:"0.04em",padding:"2px 6px",borderRadius:6,background:h.backend==="webgpu"?"rgba(16, 185, 129, 0.2)":"rgba(148, 163, 184, 0.16)",color:h.backend==="webgpu"?"#6ee7b7":"#cbd5e1",border:h.backend==="webgpu"?"1px solid rgba(16, 185, 129, 0.4)":"1px solid rgba(148, 163, 184, 0.25)"},children:h.backend==="webgpu"?"WebGPU":"WebGL2"})]}),L.jsxs("div",{style:{display:"inline-flex",alignItems:"center",gap:6,padding:"3px 9px",borderRadius:999,background:l.bg,color:l.text,fontSize:11,fontWeight:600,width:"fit-content"},children:[L.jsx("span",{style:{width:6,height:6,borderRadius:"50%",background:l.dot,boxShadow:`0 0 8px ${l.dot}`}}),h.phase]})]}),L.jsxs("div",{className:"hud-glass",style:{borderRadius:12,padding:"8px 12px",minWidth:185,pointerEvents:"auto"},children:[L.jsx("div",{style:{fontSize:10,textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:2},children:"Simulated Scale"}),L.jsx("div",{className:"font-mono-num",style:{fontSize:17,fontWeight:700,color:"#f8fafc"},children:dp(h.starCount)}),L.jsx("div",{className:"font-mono-num",style:{fontSize:11,color:"#7dd3fc",marginTop:2},children:hp(h)})]}),L.jsxs("div",{className:"hud-glass",style:{borderRadius:12,padding:"8px 12px",minWidth:140,pointerEvents:"auto"},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:5,fontSize:10,textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:2},children:[L.jsx(Ph,{size:11}),"Simulation Time"]}),L.jsx("div",{className:"font-mono-num",style:{fontSize:17,fontWeight:700,color:"#f8fafc"},children:d}),L.jsx("div",{className:"font-mono-num",style:{fontSize:11,color:"#94a3b8",marginTop:2},children:M})]}),L.jsxs("div",{className:"hud-glass",style:{borderRadius:12,padding:"8px 12px",minWidth:160,pointerEvents:"auto"},children:[L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:5,fontSize:10,textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:2},children:[L.jsx(Xc,{size:11}),"Kinematics"]}),L.jsxs("div",{className:"font-mono-num",style:{fontSize:15,fontWeight:600,color:"#e2e8f0"},children:["v",L.jsx("sub",{children:"max"})," ",h.peakRotationKmS.toFixed(h.peakRotationKmS<20?1:0)," km/s"]}),L.jsxs("div",{className:"font-mono-num",style:{fontSize:11,color:"#94a3b8",marginTop:3},children:["Flatness h/R ",h.diskFlatness.toFixed(2)," ·"," ",L.jsxs("span",{title:"Display render frame rate (requestAnimationFrame)",children:[Math.round(h.fps)," FPS"]}),h.simFps!==void 0&&L.jsxs("span",{style:{color:"#cbd5e1"},title:"Completed physics simulation updates per second on the background worker",children:[" ","·"," ",h.simFps>=10?Math.round(h.simFps):h.simFps.toFixed(1)," ","sim/s"]}),h.adaptiveFactor>1&&L.jsxs("span",{style:{color:"#7dd3fc"},children:[" ","· Adapt ",h.adaptiveFactor,"×"]}),h.mergedCount>0&&L.jsxs("span",{style:{color:"#fbbf24"},children:[" ","· ",h.mergedCount.toLocaleString()," merged"]})]})]})]}),L.jsxs("button",{type:"button",className:"hud-btn hud-glass",onClick:o,title:"Toggle HUD Panels (H)",style:{position:"fixed",top:16,right:16,padding:"8px 12px",zIndex:25},children:[s?L.jsx(kh,{size:15}):L.jsx(Ch,{size:15}),L.jsx("span",{children:s?"Hide HUD":"Show HUD"})]})]})}const Ui=32,Kr=32,Cr=16,uf=Ui*Kr*Cr;function gp(h,i,s){if(h>=s)return 0;const o=h/Math.max(1e-9,Math.SQRT2*i),l=1/(1+.3275911*o),d=l*(.254829592+l*(-.284496736+l*(1.421413741+l*(-1.453152027+l*1.061405429)))),p=Math.exp(-o*o),M=(d+1.128379167*o)*p,m=h/s,f=(1-m*m)*(1-m*m);return Math.max(0,M*f)}class yp{constructor(){v(this,"head",new Int32Array(uf));v(this,"next",new Int32Array(0))}applyCorrection(i,s,o,l,d,p,M=!1){this.next.length<l&&(this.next=new Int32Array(l));const m=2.4*d,f=2.4*d,c=1.6*d,S=2*m/64,g=.65*S,w=2*S,R=w*w,B=.08*S,P=B*B,b=Ui/(2*m),A=Kr/(2*f),C=Cr/(2*c);this.head.fill(-1);const y=this.head,T=this.next;for(let z=M?1:0;z<l;z++){const N=z*3,Y=Math.floor((i[N]+m)*b),K=Math.floor((i[N+1]+f)*A),W=Math.floor((i[N+2]+c)*C);if(Y<0||Y>=Ui||K<0||K>=Kr||W<0||W>=Cr){T[z]=-1;continue}const X=(Y*Kr+K)*Cr+W;T[z]=y[X],y[X]=z}const F=Kr*Cr,I=48;for(let z=M?1:0;z<l;z++){const N=z*3,Y=i[N],K=i[N+1],W=i[N+2],X=Math.floor((Y+m)*b),q=Math.floor((K+f)*A),H=Math.floor((W+c)*C);if(X<0||X>=Ui||q<0||q>=Kr||H<0||H>=Cr)continue;const D=X>0?X-1:0,V=X<Ui-1?X+1:Ui-1,_=q>0?q-1:0,j=q<Kr-1?q+1:Kr-1,G=H>0?H-1:0,k=H<Cr-1?H+1:Cr-1;let U=0,Q=0,te=0;for(let J=D;J<=V;J++){const ne=J*F;for(let oe=_;oe<=j;oe++){const le=ne+oe*Cr;for(let pe=G;pe<=k;pe++){let me=y[le+pe],ae=0;for(;me>=0&&ae<I;){if(me!==z){const ue=me*3,Se=i[ue]-Y,be=i[ue+1]-K,Ce=i[ue+2]-W,Fe=Se*Se+be*be+Ce*Ce;if(Fe<R&&Fe>1e-18){const ke=Math.sqrt(Fe),Ie=gp(ke,g,w);if(Ie>0){const Ve=Fe+P,ie=p*s[me]*Ie/(Ve*Math.sqrt(Ve));U+=Se*ie,Q+=be*ie,te+=Ce*ie}}}me=T[me],ae++}}}}o[N]+=U,o[N+1]+=Q,o[N+2]+=te}}}function vp(h){return h>0&&(h&h-1)===0}function Ga(h){if(!vp(h))throw new Error(`FFT3D dimension must be power of 2, got ${h}`);const i=Math.round(Math.log2(h)),s=[];for(let f=0;f<h;f++){let c=f,S=0;for(let g=0;g<i;g++)S=S<<1|c&1,c>>=1;f<S&&s.push(f,S)}const o=new Uint32Array(s),l=h>>1,d=new Float32Array(l),p=new Float32Array(l),M=new Float32Array(l),m=new Float32Array(l);for(let f=0;f<l;f++){const c=-2*Math.PI*f/h;d[f]=Math.cos(c),p[f]=Math.sin(c),M[f]=d[f],m[f]=-p[f]}return{n:h,swapPairs:o,cosFwd:d,sinFwd:p,cosInv:M,sinInv:m}}class cf{constructor(i,s,o){v(this,"nx");v(this,"ny");v(this,"nz");v(this,"size");v(this,"planX");v(this,"planY");v(this,"planZ");this.nx=i,this.ny=s,this.nz=o,this.size=i*s*o,this.planX=Ga(i),this.planY=Ga(s),this.planZ=Ga(o)}transformZAll(i,s,o){const{n:l,swapPairs:d}=this.planZ,p=o?this.planZ.cosInv:this.planZ.cosFwd,M=o?this.planZ.sinInv:this.planZ.sinFwd,m=this.nx*this.ny,f=d.length;for(let c=0;c<m;c++){const S=c*l;for(let g=0;g<f;g+=2){const w=S+d[g],R=S+d[g+1],B=i[w],P=s[w];i[w]=i[R],s[w]=s[R],i[R]=B,s[R]=P}if(l>=2){const g=S+l;for(let w=S;w<g;w+=2){const R=w+1,B=i[R],P=s[R],b=i[w],A=s[w];i[w]=b+B,s[w]=A+P,i[R]=b-B,s[R]=A-P}}for(let g=4;g<=l;g<<=1){const w=g>>1,R=l/g|0;for(let B=0;B<l;B+=g){let P=0;const b=S+B;for(let A=0;A<w;A++){const C=p[P],y=M[P];P+=R;const T=b+A,F=T+w,I=i[F],z=s[F],N=C*I-y*z,Y=C*z+y*I,K=i[T],W=s[T];i[T]=K+N,s[T]=W+Y,i[F]=K-N,s[F]=W-Y}}}}}transformYAll(i,s,o){const{nx:l,ny:d,nz:p}=this,{swapPairs:M}=this.planY,m=o?this.planY.cosInv:this.planY.cosFwd,f=o?this.planY.sinInv:this.planY.sinFwd,c=d*p,S=M.length;for(let g=0;g<l;g++){const w=g*c;for(let R=0;R<S;R+=2){const B=w+M[R]*p,P=w+M[R+1]*p;for(let b=0;b<p;b++){const A=B+b,C=P+b,y=i[A],T=s[A];i[A]=i[C],s[A]=s[C],i[C]=y,s[C]=T}}if(d>=2)for(let R=0;R<d;R+=2){const B=w+R*p,P=B+p;for(let b=0;b<p;b++){const A=B+b,C=P+b,y=i[C],T=s[C],F=i[A],I=s[A];i[A]=F+y,s[A]=I+T,i[C]=F-y,s[C]=I-T}}for(let R=4;R<=d;R<<=1){const B=R>>1,P=d/R|0,b=B*p;for(let A=0;A<d;A+=R){let C=0;const y=w+A*p;for(let T=0;T<B;T++){const F=m[C],I=f[C];C+=P;const z=y+T*p,N=z+b;for(let Y=0;Y<p;Y++){const K=z+Y,W=N+Y,X=i[W],q=s[W],H=F*X-I*q,D=F*q+I*X,V=i[K],_=s[K];i[K]=V+H,s[K]=_+D,i[W]=V-H,s[W]=_-D}}}}}}transformXAll(i,s,o){const{nx:l,ny:d,nz:p}=this,{swapPairs:M}=this.planX,m=o?this.planX.cosInv:this.planX.cosFwd,f=o?this.planX.sinInv:this.planX.sinFwd,c=d*p,S=M.length;for(let g=0;g<S;g+=2){const w=M[g]*c,R=M[g+1]*c;for(let B=0;B<c;B++){const P=w+B,b=R+B,A=i[P],C=s[P];i[P]=i[b],s[P]=s[b],i[b]=A,s[b]=C}}if(l>=2)for(let g=0;g<l;g+=2){const w=g*c,R=w+c;for(let B=0;B<c;B++){const P=w+B,b=R+B,A=i[b],C=s[b],y=i[P],T=s[P];i[P]=y+A,s[P]=T+C,i[b]=y-A,s[b]=T-C}}for(let g=4;g<=l;g<<=1){const w=g>>1,R=l/g|0,B=w*c;for(let P=0;P<l;P+=g){let b=0;const A=P*c;for(let C=0;C<w;C++){const y=m[b],T=f[b];b+=R;const F=A+C*c,I=F+B;for(let z=0;z<c;z++){const N=F+z,Y=I+z,K=i[Y],W=s[Y],X=y*K-T*W,q=y*W+T*K,H=i[N],D=s[N];i[N]=H+X,s[N]=D+q,i[Y]=H-X,s[Y]=D-q}}}}}run(i,s,o){this.transformZAll(i,s,o),this.transformYAll(i,s,o),this.transformXAll(i,s,o)}forward(i,s){this.run(i,s,!1)}inverse(i,s){this.run(i,s,!0);const o=1/this.size;for(let l=0;l<this.size;l++)i[l]*=o,s[l]*=o}}const Vs=.044985;function xp(h){const i=Math.abs(h),s=1/(1+.3275911*i),l=1-s*(.254829592+s*(-.284496736+s*(1.421413741+s*(-1.453152027+s*1.061405429))))*Math.exp(-i*i);return h<0?-l:l}function ff(h,i,s,o,l=Vs,d,p){const M=2.4*o,m=2.4*o,f=1.6*o,c=2*M/h,S=2*m/i,g=2*f/s,w=.65*c,R=1/Math.max(1e-9,Math.SQRT2*w),B=-l*Math.sqrt(2/Math.PI)/Math.max(1e-9,w),P=h*i*s,b=p??new Float32Array(P),A=new Float32Array(P);for(let y=0;y<h;y++){const F=(y<=h>>1?y:y-h)*c,I=F*F;for(let z=0;z<i;z++){const Y=(z<=i>>1?z:z-i)*S,K=I+Y*Y,W=(y*i+z)*s;for(let X=0;X<s;X++){const H=(X<=s>>1?X:X-s)*g,D=K+H*H;if(D===0)b[W+X]=B;else{const V=Math.sqrt(D);b[W+X]=-(l/V)*xp(V*R)}}}}return(d??new cf(h,i,s)).forward(b,A),b[0]=0,b}class Sp{constructor(i=64,s=64,o=32,l=32,d=Vs){v(this,"nx");v(this,"ny");v(this,"nz");v(this,"size");v(this,"fft");v(this,"re");v(this,"im");v(this,"fieldGrid");v(this,"greenK");v(this,"halfX",1);v(this,"halfY",1);v(this,"halfZ",1);v(this,"dx",1);v(this,"dy",1);v(this,"dz",1);v(this,"gConst",Vs);this.nx=i,this.ny=s,this.nz=o,this.size=i*s*o,this.fft=new cf(i,s,o),this.re=new Float32Array(this.size),this.im=new Float32Array(this.size),this.fieldGrid=new Float32Array(this.size*4),this.greenK=new Float32Array(this.size),this.configureBox(l,d)}configureBox(i,s=Vs){this.gConst=s,this.halfX=2.4*i,this.halfY=2.4*i,this.halfZ=1.6*i;const o=2*this.halfX,l=2*this.halfY,d=2*this.halfZ;this.dx=o/this.nx,this.dy=l/this.ny,this.dz=d/this.nz,ff(this.nx,this.ny,this.nz,i,this.gConst,this.fft,this.greenK)}computeAccelerations(i,s,o,l,d,p){const{nx:M,ny:m,nz:f,re:c,im:S,fieldGrid:g,greenK:w,halfX:R,halfY:B,halfZ:P,dx:b,dy:A,dz:C}=this;c.fill(0),S.fill(0);const y=1/b,T=1/A,F=1/C,I=m*f;for(let j=0;j<o;j++){const G=j*3,k=i[G],U=i[G+1],Q=i[G+2],te=(k+R)*y,J=(U+B)*T,ne=(Q+P)*F;if(te<0||te>=M-1||J<0||J>=m-1||ne<0||ne>=f-1)continue;const oe=te|0,le=J|0,pe=ne|0,me=te-oe,ae=J-le,ue=ne-pe,Se=1-me,be=1-ae,Ce=1-ue,Fe=s[j],ke=(oe*m+le)*f+pe;c[ke]+=Fe*Se*be*Ce,c[ke+1]+=Fe*Se*be*ue,c[ke+f]+=Fe*Se*ae*Ce,c[ke+f+1]+=Fe*Se*ae*ue,c[ke+I]+=Fe*me*be*Ce,c[ke+I+1]+=Fe*me*be*ue,c[ke+I+f]+=Fe*me*ae*Ce,c[ke+I+f+1]+=Fe*me*ae*ue}const z=y*T*F;for(let j=0;j<this.size;j++)g[j*4+3]=c[j]*z;this.fft.forward(c,S);for(let j=0;j<this.size;j++){const G=w[j];c[j]*=G,S[j]*=G}this.fft.inverse(c,S);const N=-y/12,Y=-T/12,K=-F/12,W=M-1,X=m-1,q=f-1;for(let j=0;j<M;j++){const G=(j-2&W)*I,k=(j-1&W)*I,U=(j+1&W)*I,Q=(j+2&W)*I,te=j*I;for(let J=0;J<m;J++){const ne=(J-2&X)*f,oe=(J-1&X)*f,le=(J+1&X)*f,pe=(J+2&X)*f,me=J*f,ae=te+me;for(let ue=0;ue<f;ue++){const Se=ue-2&q,be=ue-1&q,Ce=ue+1&q,Fe=ue+2&q,ke=ae+ue<<2;g[ke]=(-c[Q+me+ue]+8*c[U+me+ue]-8*c[k+me+ue]+c[G+me+ue])*N,g[ke+1]=(-c[te+pe+ue]+8*c[te+le+ue]-8*c[te+oe+ue]+c[te+ne+ue])*Y,g[ke+2]=(-c[ae+Fe]+8*c[ae+Ce]-8*c[ae+be]+c[ae+Se])*K}}}const H=(.15*R)**2,D=this.gConst*p,V=I<<2,_=f<<2;for(let j=0;j<o;j++){const G=j*3,k=i[G],U=i[G+1],Q=i[G+2],te=(k+R)*y,J=(U+B)*T,ne=(Q+P)*F;if(te<0||te>=M-1||J<0||J>=m-1||ne<0||ne>=f-1){const vt=k*k+U*U+Q*Q+H,De=-D/(vt*Math.sqrt(vt));l[G]=k*De,l[G+1]=U*De,l[G+2]=Q*De,d[j]=0;continue}const oe=te|0,le=J|0,pe=ne|0,me=te-oe,ae=J-le,ue=ne-pe,Se=1-me,be=1-ae,Ce=1-ue,Fe=Se*be*Ce,ke=Se*be*ue,Ie=Se*ae*Ce,Ve=Se*ae*ue,ie=me*be*Ce,se=me*be*ue,ye=me*ae*Ce,Pe=me*ae*ue,Me=(oe*m+le)*f+pe<<2,xe=Me+4,he=Me+_,we=he+4,Le=Me+V,Ne=Le+4,rt=Le+_,Ze=rt+4;l[G]=g[Me]*Fe+g[xe]*ke+g[he]*Ie+g[we]*Ve+g[Le]*ie+g[Ne]*se+g[rt]*ye+g[Ze]*Pe,l[G+1]=g[Me+1]*Fe+g[xe+1]*ke+g[he+1]*Ie+g[we+1]*Ve+g[Le+1]*ie+g[Ne+1]*se+g[rt+1]*ye+g[Ze+1]*Pe,l[G+2]=g[Me+2]*Fe+g[xe+2]*ke+g[he+2]*Ie+g[we+2]*Ve+g[Le+2]*ie+g[Ne+2]*se+g[rt+2]*ye+g[Ze+2]*Pe,d[j]=g[Me+3]*Fe+g[xe+3]*ke+g[he+3]*Ie+g[we+3]*Ve+g[Le+3]*ie+g[Ne+3]*se+g[rt+3]*ye+g[Ze+3]*Pe}}sampleForceAt(i,s,o,l,d){const{nx:p,ny:M,nz:m,fieldGrid:f,halfX:c,halfY:S,halfZ:g,dx:w,dy:R,dz:B}=this,P=1/w,b=1/R,A=1/B,C=(i+c)*P,y=(s+S)*b,T=(o+g)*A;if(C<0||C>=p-1||y<0||y>=M-1||T<0||T>=m-1){const Se=(.15*c)**2,be=i*i+s*s+o*o+Se,Ce=-this.gConst*d/(be*Math.sqrt(be));return l[0]=i*Ce,l[1]=s*Ce,l[2]=o*Ce,0}const F=C|0,I=y|0,z=T|0,N=C-F,Y=y-I,K=T-z,W=1-N,X=1-Y,q=1-K,H=W*X*q,D=W*X*K,V=W*Y*q,_=W*Y*K,j=N*X*q,G=N*X*K,k=N*Y*q,U=N*Y*K,Q=M*m<<2,te=m<<2,J=(F*M+I)*m+z<<2,ne=J+4,oe=J+te,le=oe+4,pe=J+Q,me=pe+4,ae=pe+te,ue=ae+4;return l[0]=f[J]*H+f[ne]*D+f[oe]*V+f[le]*_+f[pe]*j+f[me]*G+f[ae]*k+f[ue]*U,l[1]=f[J+1]*H+f[ne+1]*D+f[oe+1]*V+f[le+1]*_+f[pe+1]*j+f[me+1]*G+f[ae+1]*k+f[ue+1]*U,l[2]=f[J+2]*H+f[ne+2]*D+f[oe+2]*V+f[le+2]*_+f[pe+2]*j+f[me+2]*G+f[ae+2]*k+f[ue+2]*U,f[J+3]*H+f[ne+3]*D+f[oe+3]*V+f[le+3]*_+f[pe+3]*j+f[me+3]*G+f[ae+3]*k+f[ue+3]*U}}function df(h,i,s,o,l,d,p=0){const M=h.length,m=new Array(M),f=new Array(M);let c=p;for(let S=0;S<M;S++){c+=s[S];const g=(S+.5)/M*o;m[S]=i[S]>=1?h[S]/i[S]*d:0,f[S]=c>0?Math.sqrt(l*c/Math.max(1e-6,g))*d:0}return{rotationCurve:m,rotationCurveKeplerian:f}}function Ka(h,i,s,o,l){const d=new Float32Array(l*3);let p=h[0],M=h[1],m=h[2],f=i[0],c=i[1],S=i[2];const g=.5*o;let[w,R,B]=s(p,M,m);for(let P=0;P<l;P++){f+=g*w,c+=g*R,S+=g*B,p+=o*f,M+=o*c,m+=o*S,[w,R,B]=s(p,M,m),f+=g*w,c+=g*R,S+=g*B;const b=P*3;d[b]=p,d[b+1]=M,d[b+2]=m}return d}class Hs{constructor(i=60){v(this,"count",0);v(this,"windowStart",0);v(this,"rate");this.rate=i}tick(i,s=400){if(this.windowStart===0)return this.windowStart=i,this.count=0,this.rate;this.count++;const o=i-this.windowStart;return o>=s&&(this.rate=this.count*1e3/o,this.count=0,this.windowStart=i),this.rate}peek(i,s=800){if(this.windowStart===0)return this.rate;const o=i-this.windowStart;return o>s?Math.min(this.rate,(this.count+1)*1e3/o):this.rate}reset(i=0,s=0){this.windowStart=i,this.count=0,this.rate=s}get value(){return this.rate}}function lt(h,i,s){return h<i?i:h>s?s:h}const Na=Math.cbrt(2),Qa=1/(2-Na),hf=-Na/(2-Na),wp=.5*Qa,Mp=.5*(Qa+hf),Bp=299792.458,gt=160,Oi=6144,An=gt*Oi,Pp=3276800,pf=327680,Va=12e4;function Ni(h,i=1){const s=Math.max(1,Math.min(gt,h)),o=1+9*lt((i-.04)/.56,0,1),l=Math.min(32768,Math.max(Oi,Math.floor(An/s))),d=Math.round(l*o),p=Math.max(Oi,Math.floor(Pp/s));return Math.min(pf,p,Math.max(Oi,d))}const Os=[[.68,.86,1.38],[1.32,.96,.56],[1.26,.62,.42],[.74,1.08,1.32],[1.18,.82,1.24]];class Rp{constructor(i){v(this,"config");v(this,"regime");v(this,"count");v(this,"timeValue",0);v(this,"adaptiveTimestep",!0);v(this,"shortRangeP3M",!0);v(this,"relativisticGR",!0);v(this,"corotatingFrame",!1);v(this,"mergersEnabled",!1);v(this,"mergeRadiusKpc",Tr);v(this,"mergedCount",0);v(this,"halos",[]);v(this,"lastAdaptiveFactor",1);v(this,"stepCounter",0);v(this,"lastStepDt",0);v(this,"initialEnergy",0);v(this,"subAccScratch",new Float32Array(3));v(this,"p3m",new yp);v(this,"mergerSolver",new jh);v(this,"pendingFlashes",[]);v(this,"massSampleScratch",new Float32Array(1024));v(this,"mergerStatsTick",0);v(this,"directMassiveIndices",[]);v(this,"savedMassiveMass",[]);v(this,"pos64",new Float64Array(384));v(this,"vel64",new Float64Array(384));v(this,"acc64",new Float64Array(384));v(this,"mass64",new Float64Array(128));v(this,"float64Count",0);v(this,"pos");v(this,"vel");v(this,"acc");v(this,"mass");v(this,"rho");v(this,"type");v(this,"ignition");v(this,"starburst");v(this,"sizeFactor");v(this,"massLumBoost");v(this,"massColorT");v(this,"totalBaryonMass",10);v(this,"refRho",1e-4);v(this,"massSummary",{min:1,max:1,median:1,ratio:1,histogram:new Array(16).fill(0)});v(this,"pm");v(this,"radiiScratch");v(this,"emitListScratch",new Int32Array(Va+512));v(this,"initialFlatness",.5);v(this,"trailPos",new Float32Array(An*3));v(this,"trailTimes",new Float64Array(32768));v(this,"trailIsBonus",new Uint8Array(32768));v(this,"trailIndices",new Uint32Array(gt));v(this,"trailBodySpawnTime",new Float64Array(gt));v(this,"trailTrackedCount",0);v(this,"trailRingLen",Oi);v(this,"customTrailCursor",0);v(this,"trailHead",0);v(this,"trailSamples",0);v(this,"lastTrailSampleTime",0);v(this,"trackedTurnAccum",0);v(this,"bonusSamplesInRing",0);v(this,"trailDurationFrac",.035);v(this,"trailDurationPhys",0);v(this,"selectedBodyIdx",null);v(this,"selectedTrailPos",new Float32Array(32768*3));v(this,"selectedFollowSince",-1e9);this.config={...i},this.regime=gi(this.config),this.count=this.regime.effectiveBodies,this.pm=new Sp(64,64,32,this.regime.radiusPhys,this.regime.G),this.pos=new Float32Array(this.count*3),this.vel=new Float32Array(this.count*3),this.acc=new Float32Array(this.count*3),this.mass=new Float32Array(this.count),this.rho=new Float32Array(this.count),this.type=new Uint8Array(this.count),this.ignition=new Float32Array(this.count),this.starburst=new Float32Array(this.count),this.sizeFactor=new Float32Array(this.count),this.massLumBoost=new Float32Array(this.count),this.massColorT=new Float32Array(this.count),this.radiiScratch=new Float32Array(this.count),this.reset(this.config)}getStepCounter(){return this.stepCounter}rebuildMassRenderCaches(){const i=this.count;if(i<=0)return;this.massLumBoost.length<i&&(this.massLumBoost=new Float32Array(this.mass.length),this.massColorT=new Float32Array(this.mass.length));const s=1/Math.max(1e-18,this.totalBaryonMass/i),o=Math.log(Math.max(1e-18,this.massSummary.min)),l=Math.log(Math.max(1e-18,this.massSummary.max)),d=l-o>1e-6?1/(l-o):0,p=this.mass,M=this.massLumBoost,m=this.massColorT;for(let f=0;f<i;f++){const c=p[f];M[f]=lt(Math.pow(c*s,.22),.78,1.65),m[f]=d>0?lt((Math.log(Math.max(1e-18,c))-o)*d,0,1):.5}}reset(i){i&&(this.config={...i}),this.regime=gi(this.config);const s=this.regime.effectiveBodies;s!==this.count&&(this.count=s,this.pos=new Float32Array(s*3),this.vel=new Float32Array(s*3),this.acc=new Float32Array(s*3),this.mass=new Float32Array(s),this.rho=new Float32Array(s),this.type=new Uint8Array(s),this.ignition=new Float32Array(s),this.starburst=new Float32Array(s),this.sizeFactor=new Float32Array(s),this.massLumBoost=new Float32Array(s),this.massColorT=new Float32Array(s),this.radiiScratch=new Float32Array(s)),this.timeValue=0,this.mergedCount=0,this.pendingFlashes=[],this.lastAdaptiveFactor=1,this.stepCounter=0,this.lastStepDt=0,this.float64Count=0,this.trailHead=0,this.trailSamples=0,this.lastTrailSampleTime=0,this.trackedTurnAccum=0,this.bonusSamplesInRing=0,this.customTrailCursor=0,this.trailBodySpawnTime.fill(-1e9),this.selectedBodyIdx=null,this.selectedFollowSince=-1e9;const o=Math.min(this.count,gt);this.trailTrackedCount=o;const l=Ni(o,this.trailDurationFrac);if(this.ensureTrailStorage(o,l),this.trailRingLen=l,this.trailDurationPhys=this.trailDurationFrac*this.regime.maxTrailDuration,this.count<=gt)for(let m=0;m<o;m++)this.trailIndices[m]=m;else for(let m=0;m<o;m++)this.trailIndices[m]=Math.min(this.count-1,Math.floor(m*this.count/o));this.pm.configureBox(this.regime.radiusPhys,this.regime.G);const d=rf(this.config,this.regime);this.pos.set(d.pos),this.vel.set(d.vel),this.mass.set(d.mass),this.type.set(d.type),this.ignition.set(d.ignition),this.starburst.set(d.starburst),this.sizeFactor.set(d.sizeFactor),this.totalBaryonMass=d.totalBaryonMass,this.refRho=d.refRho,this.initLiveHalos(d.halos),this.massSummary=di(this.mass.subarray(0,this.count)),this.rebuildMassRenderCaches(),this.regime.solverMode==="direct"&&this.count<=128?(this.resetFloat64FromCurrent(),this.computeDirectGravity64(),this.flushFromFloat64()):this.computeTotalAcceleration();const p=this.computeEnergyTelemetry();this.initialEnergy=p.totalEnergy;const M=this.getStats(60);this.initialFlatness=M.diskFlatness,this.recordTrailSample()}initLiveHalos(i){this.halos=[];const s=this.regime.dmWeight,o=this.regime.coreAnchorWeight;if(s<=0&&o<=0)return;const l=this.regime.radiusPhys,d=s*this.config.darkMatterRatio*this.totalBaryonMass,p=o*.025*this.totalBaryonMass;if(d<=0&&p<=0)return;const M=.25*(l/32),m=1.2*(l/32);if(i&&i.length>0)for(const f of i)this.halos.push({x:f.x,y:f.y,z:f.z,vx:f.vx,vy:f.vy,vz:f.vz,ax:0,ay:0,az:0,mass:d*f.massFrac,coreMass:p*f.massFrac,scaleRadius:f.scaleRadius,epsDm:M,epsCore:m});else this.halos.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,mass:d,coreMass:p,scaleRadius:.72*l,epsDm:M,epsCore:m})}resetFloat64FromCurrent(){const i=this.count;if(i>128){this.float64Count=0;return}for(let s=0;s<i*3;s++)this.pos64[s]=this.pos[s],this.vel64[s]=this.vel[s],this.acc64[s]=this.acc[s];for(let s=0;s<i;s++)this.mass64[s]=this.mass[s];this.float64Count=i}syncExternalEditsToFloat64(){const i=this.count;if(i>128){this.float64Count=0;return}if(this.float64Count!==i){this.resetFloat64FromCurrent(),this.computeDirectGravity64(),this.flushFromFloat64();return}let s=!1;for(let o=0;o<i*3;o++)Math.fround(this.pos64[o])!==this.pos[o]&&(this.pos64[o]=this.pos[o],s=!0),Math.fround(this.vel64[o])!==this.vel[o]&&(this.vel64[o]=this.vel[o],s=!0);for(let o=0;o<i;o++)Math.fround(this.mass64[o])!==this.mass[o]&&(this.mass64[o]=this.mass[o],s=!0);s&&(this.computeDirectGravity64(),this.flushFromFloat64())}flushFromFloat64(){const i=this.count;for(let s=0;s<i*3;s++)this.pos[s]=this.pos64[s],this.vel[s]=this.vel64[s],this.acc[s]=this.acc64[s]}ensureCapacity(i){if(i<=this.mass.length)return;const s=Math.max(i,this.mass.length+64),o=(d,p)=>{const M=new Float32Array(s*p);return M.set(d.subarray(0,this.count*p)),M},l=d=>{const p=new Uint8Array(s);return p.set(d.subarray(0,this.count)),p};this.pos=o(this.pos,3),this.vel=o(this.vel,3),this.acc=o(this.acc,3),this.mass=o(this.mass,1),this.rho=o(this.rho,1),this.type=l(this.type),this.ignition=o(this.ignition,1),this.starburst=o(this.starburst,1),this.sizeFactor=o(this.sizeFactor,1),this.massLumBoost=o(this.massLumBoost,1),this.massColorT=o(this.massColorT,1),this.radiiScratch=new Float32Array(s)}addStar(i,s,o,l,d,p,M=1,m){const f=Math.max(1,this.count),c=this.totalBaryonMass/f,S=Math.max(.01,M),g=c*S,w=!!(m!=null&&m.isBlackHole);this.ensureCapacity(this.count+1);const R=this.count,B=R*3;this.pos[B]=i,this.pos[B+1]=s,this.pos[B+2]=o,this.vel[B]=l,this.vel[B+1]=d,this.vel[B+2]=p,this.acc[B]=0,this.acc[B+1]=0,this.acc[B+2]=0,this.mass[R]=g,this.rho[R]=this.refRho,this.type[R]=w?3:S>=8?1:0,this.ignition[R]=1,this.starburst[R]=w?.35:.85;const P=Math.pow(S,.32);if(this.sizeFactor[R]=w?4.6:this.regime.kind==="stellar"?lt(2.1*P,1.5,3.6):lt(1.5*P,1.2,3.2),this.count+=1,this.totalBaryonMass+=g,this.regime.effectiveBodies=this.count,this.regime.baryonMass=this.totalBaryonMass,this.config.starCount<=f)this.config.starCount=this.count;else{const A=this.config.starCount/f;this.config.starCount+=Math.max(1,Math.round(A*S))}let b;if(this.trailTrackedCount<gt){b=this.trailTrackedCount++;const A=Ni(this.trailTrackedCount,this.trailDurationFrac);(A<this.trailRingLen||this.trailTrackedCount*this.trailRingLen*3>this.trailPos.length)&&this.compactTrailRingLen(A,this.trailTrackedCount-1)}else b=gt-32+this.customTrailCursor++%32;this.trailIndices[b]=R,this.trailBodySpawnTime[b]=this.timeValue,this.recordTrailSample(),this.lastTrailSampleTime=this.timeValue,this.trackedTurnAccum=0,this.float64Count=0,this.regime.solverMode==="direct"&&this.count<=128?(this.resetFloat64FromCurrent(),this.computeDirectGravity64(),this.flushFromFloat64()):this.computeTotalAcceleration(),this.massSummary=di(this.mass.subarray(0,this.count)),this.rebuildMassRenderCaches(),this.initialEnergy=this.computeEnergyTelemetry().totalEnergy}addStarCluster(i,s,o,l,d,p,M=120,m=60){const f=Math.max(4,Math.round(M)),c=Math.max(1,this.count),g=this.totalBaryonMass/c*Math.max(1,m),w=g/f,R=.08*this.regime.radiusPhys,B=Math.sqrt(this.regime.G*g/Math.max(1e-6,1.4*R)),P=Hi(this.stepCounter+c^2654435769);this.ensureCapacity(this.count+f);for(let C=0;C<f;C++){const y=this.count+C,T=y*3,F=Math.pow(P(),.7),I=R*(.08+.92*F),z=P()*Math.PI*2,N=2*P()-1,Y=Math.sqrt(Math.max(0,1-N*N)),K=I*Y*Math.cos(z),W=I*Y*Math.sin(z),X=I*N;this.pos[T]=i+K,this.pos[T+1]=s+W,this.pos[T+2]=o+X;const q=Math.hypot(K,W),H=.55*B*(I/Math.max(1e-6,R));this.vel[T]=l+(q>1e-6?-W/q*H:0)+(P()-.5)*B,this.vel[T+1]=d+(q>1e-6?K/q*H:0)+(P()-.5)*B,this.vel[T+2]=p+(P()-.5)*B,this.acc[T]=0,this.acc[T+1]=0,this.acc[T+2]=0,this.mass[y]=w,this.rho[y]=this.refRho,this.type[y]=C===0?1:C%4===0?2:0,this.ignition[y]=.95,this.starburst[y]=.75,this.sizeFactor[y]=C===0?2.1:1.15}const b=this.count;if(this.count+=f,this.totalBaryonMass+=g,this.regime.effectiveBodies=this.count,this.regime.baryonMass=this.totalBaryonMass,this.config.starCount<=c)this.config.starCount=this.count;else{const C=this.config.starCount/c;this.config.starCount+=Math.max(f,Math.round(C*m))}const A=this.trailTrackedCount<gt?this.trailTrackedCount++:gt-32+this.customTrailCursor++%32;this.trailIndices[A]=b,this.trailBodySpawnTime[A]=this.timeValue,this.recordTrailSample(),this.lastTrailSampleTime=this.timeValue,this.float64Count=0,this.regime.solverMode==="direct"&&this.count<=128?(this.resetFloat64FromCurrent(),this.computeDirectGravity64(),this.flushFromFloat64()):this.computeTotalAcceleration(),this.massSummary=di(this.mass.subarray(0,this.count)),this.rebuildMassRenderCaches(),this.initialEnergy=this.computeEnergyTelemetry().totalEnergy}predictTrajectory(i,s,o,l,d,p,M=32){const m=this.regime.G,f=this.config.massDistribution==="central-dominant",c=this.subAccScratch,S=this.totalBaryonMass,g=(R,B,P)=>{if(this.regime.solverMode==="direct"){const A=this.getDirectSofteningSq();let C=0,y=0,T=0;for(let F=0;F<this.count;F++){const I=F*3,z=this.pos[I]-R,N=this.pos[I+1]-B,Y=this.pos[I+2]-P,K=z*z+N*N+Y*Y+A,W=m*this.mass[F]/(K*Math.sqrt(K));C+=z*W,y+=N*W,T+=Y*W}return[C,y,T]}const b=f?Math.max(1e-12,S-this.mass[0]):S;return this.evalLocalPMForce(R,B,P,c,b,f),[c[0],c[1],c[2]]},w=this.regime.tDyn*.95/Math.max(1,M);return Ka([i,s,o],[l,d,p],g,w,M)}getDirectSofteningSq(){const s=(this.regime.effectiveBodies<=10?1e-5:this.regime.kind==="stellar"?.015:.035)*this.regime.radiusPhys;return s*s}getInvC2(){const i=Bp/Math.max(1e-9,this.regime.velToKmS);return 1/(i*i)}computeDirectGravity64(){const i=this.count,s=this.pos64,o=this.vel64,l=this.mass64,d=this.acc64,p=this.rho,M=this.type,m=this.regime.G,f=this.getDirectSofteningSq(),c=this.relativisticGR,S=c?this.getInvC2():0;for(let g=0;g<i*3;g++)d[g]=0;for(let g=0;g<i;g++)p[g]=0;for(let g=0;g<i;g++){const w=g*3,R=s[w],B=s[w+1],P=s[w+2],b=o[w],A=o[w+1],C=o[w+2],y=l[g],T=M[g]===3;for(let F=g+1;F<i;F++){const I=F*3,z=s[I]-R,N=s[I+1]-B,Y=s[I+2]-P,K=z*z+N*N+Y*Y+f,W=Math.sqrt(K),X=m/(K*W),q=l[F],H=z*X,D=N*X,V=Y*X;d[w]+=q*H,d[w+1]+=q*D,d[w+2]+=q*V,d[I]-=y*H,d[I+1]-=y*D,d[I+2]-=y*V;const _=1/K;if(p[g]+=q*_,p[F]+=y*_,c&&(i<=64||T||M[F]===3)){const j=o[I],G=o[I+1],k=o[I+2],U=b*b+A*A+C*C,Q=j*j+G*G+k*k,te=b*j+A*G+C*k,J=b-j,ne=A-G,oe=C-k,le=-z,pe=-N,me=-Y,ae=(le*j+pe*G+me*k)/W,ue=(4*m*q+5*m*y)/W-U-2*Q+4*te+1.5*ae*ae,Se=le*(4*b-3*j)+pe*(4*A-3*G)+me*(4*C-3*k),be=q*X*S;let Ce=be*(ue*le+Se*J),Fe=be*(ue*pe+Se*ne),ke=be*(ue*me+Se*oe);const Ie=Ce*Ce+Fe*Fe+ke*ke,Ve=.35*(m*q/K);if(Ie>Ve*Ve){const Ne=Ve/Math.sqrt(Ie);Ce*=Ne,Fe*=Ne,ke*=Ne}d[w]+=Ce,d[w+1]+=Fe,d[w+2]+=ke;const ie=(z*b+N*A+Y*C)/W,se=(4*m*y+5*m*q)/W-Q-2*U+4*te+1.5*ie*ie,ye=z*(4*j-3*b)+N*(4*G-3*A)+Y*(4*k-3*C),Pe=y*X*S;let Me=Pe*(se*z-ye*J),xe=Pe*(se*N-ye*ne),he=Pe*(se*Y-ye*oe);const we=Me*Me+xe*xe+he*he,Le=.35*(m*y/K);if(we>Le*Le){const Ne=Le/Math.sqrt(we);Me*=Ne,xe*=Ne,he*=Ne}d[I]+=Me,d[I+1]+=xe,d[I+2]+=he}}}this.applyHaloForces(s,l,d,i)}computeDirectGravity(){const i=this.count,s=this.pos,o=this.vel,l=this.mass,d=this.acc,p=this.rho,M=this.type,m=this.regime.G,f=this.getDirectSofteningSq(),c=this.relativisticGR,S=c?this.getInvC2():0;d.fill(0),p.fill(0);for(let g=0;g<i;g++){const w=g*3,R=s[w],B=s[w+1],P=s[w+2],b=l[g],A=M[g]===3;for(let C=g+1;C<i;C++){const y=C*3,T=s[y]-R,F=s[y+1]-B,I=s[y+2]-P,z=T*T+F*F+I*I+f,N=Math.sqrt(z),Y=m/(z*N),K=l[C],W=T*Y,X=F*Y,q=I*Y;d[w]+=K*W,d[w+1]+=K*X,d[w+2]+=K*q,d[y]-=b*W,d[y+1]-=b*X,d[y+2]-=b*q;const H=1/z;if(p[g]+=K*H,p[C]+=b*H,c&&(A||M[C]===3)){const D=o[w],V=o[w+1],_=o[w+2],j=o[y],G=o[y+1],k=o[y+2],U=D-j,Q=V-G,te=_-k,J=D*D+V*V+_*_,ne=j*j+G*G+k*k,oe=D*j+V*G+_*k,le=-T,pe=-F,me=-I,ae=(le*j+pe*G+me*k)/N,ue=(4*m*K+5*m*b)/N-J-2*ne+4*oe+1.5*ae*ae,Se=le*(4*D-3*j)+pe*(4*V-3*G)+me*(4*_-3*k),be=K*Y*S;let Ce=be*(ue*le+Se*U),Fe=be*(ue*pe+Se*Q),ke=be*(ue*me+Se*te);const Ie=Ce*Ce+Fe*Fe+ke*ke,Ve=.35*(m*K/z);if(Ie>Ve*Ve){const Ne=Ve/Math.sqrt(Ie);Ce*=Ne,Fe*=Ne,ke*=Ne}d[w]+=Ce,d[w+1]+=Fe,d[w+2]+=ke;const ie=(T*D+F*V+I*_)/N,se=(4*m*b+5*m*K)/N-ne-2*J+4*oe+1.5*ie*ie,ye=T*(4*j-3*D)+F*(4*G-3*V)+I*(4*k-3*_),Pe=b*Y*S;let Me=Pe*(se*T-ye*U),xe=Pe*(se*F-ye*Q),he=Pe*(se*I-ye*te);const we=Me*Me+xe*xe+he*he,Le=.35*(m*b/z);if(we>Le*Le){const Ne=Le/Math.sqrt(we);Me*=Ne,xe*=Ne,he*=Ne}d[y]+=Me,d[y+1]+=xe,d[y+2]+=he}}}}applyHaloForces(i,s,o,l){const d=this.halos,p=d.length;if(p===0)return;const M=this.regime.G;for(let m=0;m<p;m++)d[m].ax=0,d[m].ay=0,d[m].az=0;for(let m=0;m<p;m++){const f=d[m],c=f.mass+f.coreMass;for(let S=m+1;S<p;S++){const g=d[S],w=g.mass+g.coreMass,R=g.x-f.x,B=g.y-f.y,P=g.z-f.z,b=.45*(f.scaleRadius+g.scaleRadius),A=R*R+B*B+P*P+b*b,C=M/(A*Math.sqrt(A));f.ax+=w*R*C,f.ay+=w*B*C,f.az+=w*P*C,g.ax-=c*R*C,g.ay-=c*B*C,g.az-=c*P*C}}for(let m=0;m<p;m++){const f=d[m],c=f.x,S=f.y,g=f.z,w=M*f.mass,R=M*f.coreMass,B=f.scaleRadius,P=f.epsDm*f.epsDm,b=f.epsCore*f.epsCore,A=1/Math.max(1e-12,f.mass+f.coreMass);let C=0,y=0,T=0;for(let F=0;F<l;F++){const I=F*3,z=i[I]-c,N=i[I+1]-S,Y=i[I+2]-g,K=z*z+N*N+Y*Y;let W=0;if(w>0){const V=Math.sqrt(K+P),_=V+B;W+=-w/(_*_*V)}if(R>0){const V=K+b;W+=-R/(V*Math.sqrt(V))}const X=z*W,q=N*W,H=Y*W;o[I]+=X,o[I+1]+=q,o[I+2]+=H;const D=s[F];C-=D*X,y-=D*q,T-=D*H}f.ax+=C*A,f.ay+=y*A,f.az+=T*A}}collectDirectMassiveIndices(){const i=this.directMassiveIndices;i.length=0;const s=this.regime.solverMode==="pm"&&this.config.massDistribution==="central-dominant";s&&this.count>0&&i.push(0);const o=this.type;for(let l=0;l<this.count&&i.length<16;l++)o[l]===3&&!(s&&l===0)&&i.push(l)}computeTotalAcceleration(){const i=this.count;if(this.regime.solverMode==="direct"){this.computeDirectGravity(),this.applyHaloForces(this.pos,this.mass,this.acc,i);return}const s=this.config.massDistribution==="central-dominant";this.collectDirectMassiveIndices();const o=this.directMassiveIndices,l=this.savedMassiveMass;l.length=o.length;let d=0;for(let p=0;p<o.length;p++){const M=o[p],m=this.mass[M];l[p]=m,d+=m,this.mass[M]=0}this.pm.computeAccelerations(this.pos,this.mass,i,this.acc,this.rho,Math.max(1e-12,this.totalBaryonMass-d)),this.shortRangeP3M&&i>1e3&&i<=25e3&&this.p3m.applyCorrection(this.pos,this.mass,this.acc,i,this.regime.radiusPhys,this.regime.G,s);for(let p=0;p<o.length;p++)this.mass[o[p]]=l[p];if(o.length>0){const p=this.regime.G,M=this.regime.radiusPhys,m=this.pos,f=this.vel,c=this.acc,S=this.mass,g=this.type,w=this.relativisticGR,R=w?this.getInvC2():0;for(let B=0;B<o.length;B++){const b=o[B]*3;c[b]=0,c[b+1]=0,c[b+2]=0}for(let B=0;B<o.length;B++){const P=o[B],b=P*3,A=m[b],C=m[b+1],y=m[b+2],T=f[b],F=f[b+1],I=f[b+2],z=S[P],N=g[P]===3,Y=(N?.005:.03)*M,K=Y*Y;let W=0,X=0,q=0;for(let H=0;H<i;H++){if(H===P)continue;let D=!1;for(let J=0;J<B;J++)if(o[J]===H){D=!0;break}if(D)continue;const V=H*3,_=A-m[V],j=C-m[V+1],G=y-m[V+2],k=_*_+j*j+G*G+K,U=Math.sqrt(k),Q=p/(k*U),te=S[H];if(c[V]+=z*_*Q,c[V+1]+=z*j*Q,c[V+2]+=z*G*Q,W-=te*_*Q,X-=te*j*Q,q-=te*G*Q,w&&N){const J=f[V],ne=f[V+1],oe=f[V+2],le=-_,pe=-j,me=-G,ae=J-T,ue=ne-F,Se=oe-I,be=ae*ae+ue*ue+Se*Se,Ce=le*ae+pe*ue+me*Se,Fe=z*Q*R,ke=4*p*z/U-be;let Ie=Fe*(ke*le+4*Ce*ae),Ve=Fe*(ke*pe+4*Ce*ue),ie=Fe*(ke*me+4*Ce*Se);const se=Ie*Ie+Ve*Ve+ie*ie,ye=.35*(p*z/k);if(se>ye*ye){const Pe=ye/Math.sqrt(se);Ie*=Pe,Ve*=Pe,ie*=Pe}c[V]+=Ie,c[V+1]+=Ve,c[V+2]+=ie}}c[b]+=W,c[b+1]+=X,c[b+2]+=q}}this.applyHaloForces(this.pos,this.mass,this.acc,i)}setTrailDurationFrac(i){this.trailDurationFrac=lt(i,2e-4,1),this.trailDurationPhys=this.trailDurationFrac*this.regime.maxTrailDuration;const s=Ni(this.trailTrackedCount,this.trailDurationFrac);s!==this.trailRingLen&&this.compactTrailRingLen(s,this.trailTrackedCount)}ensureTrailStorage(i,s){const o=i*s*3;if(o>this.trailPos.length){const l=new Float32Array(o);l.set(this.trailPos),this.trailPos=l}if(s>this.trailTimes.length){const l=new Float64Array(s);l.set(this.trailTimes),this.trailTimes=l;const d=new Uint8Array(s);d.set(this.trailIsBonus),this.trailIsBonus=d;const p=new Float32Array(s*3);p.set(this.selectedTrailPos),this.selectedTrailPos=p}}compactTrailRingLen(i,s){const o=this.trailRingLen,l=Math.min(this.trailSamples,i),d=(this.trailHead-l+o)%o,p=Math.max(s,this.trailTrackedCount);this.ensureTrailStorage(p,i);const M=new Float64Array(l),m=new Uint8Array(l),f=new Float32Array(l*3),c=new Float32Array(l*3);let S=0;for(let g=0;g<l;g++){const w=(d+g)%o;M[g]=this.trailTimes[w];const R=this.trailIsBonus[w];m[g]=R,S+=R,f[g*3]=this.selectedTrailPos[w*3],f[g*3+1]=this.selectedTrailPos[w*3+1],f[g*3+2]=this.selectedTrailPos[w*3+2]}if(i>o)for(let g=s-1;g>=0;g--){const w=g*o*3;for(let R=0;R<l;R++){const B=w+(d+R)%o*3;c[R*3]=this.trailPos[B],c[R*3+1]=this.trailPos[B+1],c[R*3+2]=this.trailPos[B+2]}this.trailPos.set(c,g*i*3)}else for(let g=0;g<s;g++){const w=g*o*3;for(let R=0;R<l;R++){const B=w+(d+R)%o*3;c[R*3]=this.trailPos[B],c[R*3+1]=this.trailPos[B+1],c[R*3+2]=this.trailPos[B+2]}this.trailPos.set(c,g*i*3)}this.trailTimes.set(M,0),this.trailIsBonus.set(m,0),this.selectedTrailPos.set(f,0),this.trailRingLen=i,this.trailSamples=l,this.trailHead=l%i,this.bonusSamplesInRing=S}recordTrailSample(i=!1){const s=this.trailTrackedCount,o=this.trailRingLen,l=this.trailHead;this.trailSamples===o&&(this.bonusSamplesInRing-=this.trailIsBonus[l]);for(let p=0;p<s;p++){const M=this.trailIndices[p]*3,m=(p*o+l)*3;this.trailPos[m]=this.pos[M],this.trailPos[m+1]=this.pos[M+1],this.trailPos[m+2]=this.pos[M+2]}if(this.selectedBodyIdx!==null&&this.selectedBodyIdx>=0&&this.selectedBodyIdx<this.count){const p=this.selectedBodyIdx*3,M=l*3;this.selectedTrailPos[M]=this.pos[p],this.selectedTrailPos[M+1]=this.pos[p+1],this.selectedTrailPos[M+2]=this.pos[p+2]}this.trailTimes[l]=this.timeValue;const d=i?1:0;this.trailIsBonus[l]=d,this.bonusSamplesInRing+=d,this.trailHead=(l+1)%o,this.trailSamples<o&&this.trailSamples++}maybeRecordTrailSample(i,s){const o=this.trailRingLen,l=this.timeValue-this.lastTrailSampleTime;this.trackedTurnAccum+=i;const d=s>0?s/(o*.85):0,p=this.trailSamples===0||l>=d,M=Math.floor(o*.15),m=!p&&this.adaptiveTimestep&&this.trackedTurnAccum>=.06&&l>=d*.25&&this.bonusSamplesInRing<M;(p||m)&&(this.recordTrailSample(m),this.lastTrailSampleTime=this.timeValue,this.trackedTurnAccum=0)}selectBody(i){if(i===null||i<0||i>=this.count){this.selectedBodyIdx=null,this.selectedFollowSince=-1e9;return}this.selectedBodyIdx=i;let s=-1;for(let o=0;o<this.trailTrackedCount;o++)if(this.trailIndices[o]===i){s=o;break}if(s!==-1){const o=s*this.trailRingLen*3;this.selectedTrailPos.set(this.trailPos.subarray(o,o+this.trailRingLen*3),0),this.selectedFollowSince=this.trailBodySpawnTime[s]}else this.selectedFollowSince=this.timeValue,this.recordTrailSample(),this.lastTrailSampleTime=this.timeValue,this.trackedTurnAccum=0}getSelectedBodyInfo(){const i=this.selectedBodyIdx;if(i===null||i<0||i>=this.count)return null;const s=i*3,o=this.pos[s],l=this.pos[s+1],d=this.pos[s+2],p=this.vel[s],M=this.vel[s+1],m=this.vel[s+2];return{index:i,mass:this.mass[i],speedKmS:Math.hypot(p,M,m)*this.regime.velToKmS,distFromOrigin:Math.hypot(o,l,d),worldPos:[o,l,d],worldVel:[p,M,m]}}pickBodyAtScreen(i,s,o,l,d=22){const p=Math.max(1,o.width),M=Math.max(1,o.height),m=i-o.left,f=s-o.top;let c=-1,S=1/0;const g=this.pos,w=this.sizeFactor,R=this.count;for(let B=0;B<R;B++){const P=B*3,b=g[P],A=g[P+1],C=g[P+2],y=l[0]*b+l[4]*A+l[8]*C+l[12],T=l[1]*b+l[5]*A+l[9]*C+l[13],F=l[3]*b+l[7]*A+l[11]*C+l[15];if(F<=1e-5)continue;const I=(y/F*.5+.5)*p,z=(.5-T/F*.5)*M,N=Math.hypot(I-m,z-f);if(N>d)continue;const Y=N-Math.min(2.5,Math.max(0,w[B]-1)*1.2);Y<S&&(S=Y,c=B)}return c>=0?c:null}computeTurningParam(i,s,o,l,d,p,M,m){const c=i*i+s*s+o*o+m,S=s*p-o*d,g=o*l-i*p,w=i*d-s*l,R=Math.sqrt(S*S+g*g+w*w),B=Math.sqrt(l*l+d*d+p*p);return Math.max(R/c,.35*B/Math.sqrt(c))*M}evalLocalPMForce(i,s,o,l,d,p,M=-1){const m=this.pm.sampleForceAt(i,s,o,l,d),f=this.regime.G,c=this.regime.radiusPhys,S=this.directMassiveIndices;if(S.length>0)for(let w=0;w<S.length;w++){const R=S[w];if(R===M||R>=this.count)continue;const B=R*3,P=this.pos[B]-i,b=this.pos[B+1]-s,A=this.pos[B+2]-o,C=(this.type[R]===3?.005:.03)*c,y=P*P+b*b+A*A+C*C,T=f*this.mass[R]/(y*Math.sqrt(y));l[0]+=P*T,l[1]+=b*T,l[2]+=A*T}else if(p&&M!==0&&this.count>0){const w=this.pos[0]-i,R=this.pos[1]-s,B=this.pos[2]-o,P=.03*c,b=w*w+R*R+B*B+P*P,A=f*this.mass[0]/(b*Math.sqrt(b));l[0]+=w*A,l[1]+=R*A,l[2]+=B*A}const g=this.halos;for(let w=0;w<g.length;w++){const R=g[w],B=i-R.x,P=s-R.y,b=o-R.z,A=B*B+P*P+b*b;let C=0;if(R.mass>0){const y=Math.sqrt(A+R.epsDm*R.epsDm),T=y+R.scaleRadius;C+=-(f*R.mass)/(T*T*y)}if(R.coreMass>0){const y=A+R.epsCore*R.epsCore;C+=-(f*R.coreMass)/(y*Math.sqrt(y))}l[0]+=B*C,l[1]+=P*C,l[2]+=b*C}return m}kickHalos(i){const s=this.halos;for(let o=0;o<s.length;o++){const l=s[o];l.vx+=i*l.ax,l.vy+=i*l.ay,l.vz+=i*l.az}}driftHalos(i){const s=this.halos;for(let o=0;o<s.length;o++){const l=s[o];l.x+=i*l.vx,l.y+=i*l.vy,l.z+=i*l.vz}}applyCoolingAndStarburst(i){const s=this.count,o=this.regime.coolingWeight>0&&this.config.gasCooling>.001;if(!o&&this.regime.kind==="stellar")return;const l=this.pos,d=this.vel,p=1/Math.max(1e-12,this.refRho),M=this.rho,m=this.type,f=this.ignition,c=this.starburst,S=115/Math.max(1e-6,this.regime.tDyn),g=Math.exp(-(i*S)/42),w=this.config.massDistribution==="central-dominant",R=this.config.gasCooling*this.regime.coolingWeight,B=(1.2*(this.regime.radiusPhys/32))**2;for(let P=0;P<s;P++){if(w&&P===0)continue;const b=m[P],A=M[P]*p,C=lt(A,.2,3);if(o&&b<2){const y=P*3,T=l[y],F=l[y+1],I=l[y+2],z=b===0?1:.12,N=R*.0085*C*z*S;d[y+2]*=Math.exp(-N*1.9*i);const Y=T*T+F*F;if(Y>.04*(this.regime.radiusPhys/32)**2){const W=1/Y,X=d[y],q=d[y+1],H=T*X+F*q,D=1-Math.exp(-N*.75*i);d[y]=X-T*H*W*D,d[y+1]=q-F*H*W*D}if(Y+I*I<B){const W=Math.exp(-.015*S*i);d[y]*=W,d[y+1]*=W,d[y+2]*=W}}if(this.regime.kind==="galaxy"||this.regime.kind==="dwarf")if(b===0){const y=lt((A-1.15)*.32,0,1),T=y*(.4+.6*this.config.gasCooling);c[P]=Math.max(c[P]*g,T);const F=(55e-5+.0042*y)*S*i;f[P]=Math.min(1,f[P]+F)}else c[P]*=g}}step(i,s){const o=s??this.trailDurationPhys,l=this.count,d=this.pos,p=this.vel,M=this.acc,m=.08*(this.regime.radiusPhys/Math.max(1e-6,this.regime.tDyn)),f=m*m;if(this.lastStepDt=i,this.regime.solverMode==="direct"){if(l<=128){this.syncExternalEditsToFloat64();const A=this.pos64,C=this.vel64,y=this.acc64,T=l*3;let F=0;if(this.adaptiveTimestep)for(let q=0;q<l;q++){const H=q*3,D=this.computeTurningParam(C[H],C[H+1],C[H+2],y[H],y[H+1],y[H+2],i,f);D>F&&(F=D)}const I=l<=64?64:24,z=this.adaptiveTimestep?lt(Math.ceil(F/.045),1,I):1;this.lastAdaptiveFactor=z;const N=i/z,Y=wp*N,K=Qa*N,W=Mp*N,X=hf*N;for(let q=0;q<z;q++){for(let D=0;D<T;D++)C[D]+=Y*y[D],A[D]+=K*C[D];this.kickHalos(Y),this.driftHalos(K),this.computeDirectGravity64();for(let D=0;D<T;D++)C[D]+=W*y[D],A[D]+=X*C[D];this.kickHalos(W),this.driftHalos(X),this.computeDirectGravity64();for(let D=0;D<T;D++)C[D]+=W*y[D],A[D]+=K*C[D];this.kickHalos(W),this.driftHalos(K),this.computeDirectGravity64();for(let D=0;D<T;D++)C[D]+=Y*y[D];if(this.kickHalos(Y),this.flushFromFloat64(),this.regime.coolingWeight>0&&this.config.gasCooling>.001){this.applyCoolingAndStarburst(N);for(let D=0;D<T;D++)C[D]=p[D]}this.timeValue+=N,this.stepCounter++;let H=0;for(let D=0;D<this.trailTrackedCount;D++){const V=this.trailIndices[D]*3,_=this.computeTurningParam(C[V],C[V+1],C[V+2],y[V],y[V+1],y[V+2],N,f);_>H&&(H=_)}this.maybeRecordTrailSample(H,o)}this.mergersEnabled&&this.count>1&&this.resolveMergers(i);return}let w=0;if(this.adaptiveTimestep)for(let A=0;A<l;A++){const C=A*3,y=this.computeTurningParam(p[C],p[C+1],p[C+2],M[C],M[C+1],M[C+2],i,f);y>w&&(w=y)}const B=this.adaptiveTimestep?lt(Math.ceil(w/.08),1,8):1;this.lastAdaptiveFactor=B;const P=i/B,b=.5*P;for(let A=0;A<B;A++){for(let y=0;y<l*3;y++)p[y]+=b*M[y];this.kickHalos(b);for(let y=0;y<l*3;y++)d[y]+=P*p[y];this.driftHalos(P),this.computeTotalAcceleration();for(let y=0;y<l*3;y++)p[y]+=b*M[y];this.kickHalos(b),this.applyCoolingAndStarburst(P),this.timeValue+=P,this.stepCounter++;let C=0;for(let y=0;y<this.trailTrackedCount;y++){const T=this.trailIndices[y]*3,F=this.computeTurningParam(p[T],p[T+1],p[T+2],M[T],M[T+1],M[T+2],P,f);F>C&&(C=F)}this.maybeRecordTrailSample(C,o)}return}const c=.5*i;for(let w=0;w<l*3;w++)p[w]+=c*M[w];this.kickHalos(c);for(let w=0;w<l*3;w++)d[w]+=i*p[w];this.driftHalos(i),this.computeTotalAcceleration();for(let w=0;w<l*3;w++)p[w]+=c*M[w];this.kickHalos(c);let S=1,g=0;if(this.adaptiveTimestep){const w=this.config.massDistribution==="central-dominant";let R=0;for(let b=0;b<this.directMassiveIndices.length;b++)R+=this.mass[this.directMassiveIndices[b]];const B=Math.max(1e-12,this.totalBaryonMass-R),P=this.subAccScratch;for(let b=0;b<l;b++){if(w&&b===0||this.type[b]===3)continue;const A=b*3,C=p[A],y=p[A+1],T=p[A+2],F=M[A],I=M[A+1],z=M[A+2],N=this.computeTurningParam(C,y,T,F,I,z,i,f);if(N>g&&b<this.trailTrackedCount&&(g=N),N>.12){const Y=lt(Math.ceil(N/.12),2,8);Y>S&&(S=Y);const K=C-c*F,W=y-c*I,X=T-c*z;let q=d[A]-i*K,H=d[A+1]-i*W,D=d[A+2]-i*X,V=this.evalLocalPMForce(q,H,D,P,B,w,b),_=K-c*P[0],j=W-c*P[1],G=X-c*P[2];const k=i/Y,U=.5*k;for(let Q=0;Q<Y;Q++)_+=U*P[0],j+=U*P[1],G+=U*P[2],q+=k*_,H+=k*j,D+=k*G,V=this.evalLocalPMForce(q,H,D,P,B,w,b),_+=U*P[0],j+=U*P[1],G+=U*P[2];d[A]=q,d[A+1]=H,d[A+2]=D,p[A]=_,p[A+1]=j,p[A+2]=G,M[A]=P[0],M[A+1]=P[1],M[A+2]=P[2],this.rho[b]=V}}}this.lastAdaptiveFactor=S,this.applyCoolingAndStarburst(i),this.timeValue+=i,this.stepCounter++,this.maybeRecordTrailSample(g,o),this.mergersEnabled&&this.count>1&&this.count<=128&&this.resolveMergers(i)}resolveMergers(i){if(this.count<2)return 0;const s=this.count,o=Math.max(1e-9,Zc(this.mergeRadiusKpc,this.regime.lengthUnit)),l=this.mergerSolver.resolve(this.pos,this.vel,this.acc,this.mass,this.rho,this.type,this.ignition,this.starburst,this.sizeFactor,s,this.regime.radiusPhys,o,this.totalBaryonMass,i??this.lastStepDt);if(!l)return 0;this.count=l.newCount,this.mergedCount+=l.mergedPairs;for(let m=0;m<l.flashes.length;m++)this.pendingFlashes.length<128&&this.pendingFlashes.push(l.flashes[m]);this.regime.effectiveBodies=this.count,this.config.starCount===s&&(this.config.starCount=this.count);const d=new Set,p=this.trailRingLen;let M=0;for(let m=0;m<this.trailTrackedCount;m++){const f=l.oldToNew[this.trailIndices[m]];if(!(f<0||f>=this.count||d.has(f))){if(d.add(f),this.trailIndices[M]=f,this.trailBodySpawnTime[M]=this.trailBodySpawnTime[m],M!==m){const c=m*p*3,S=M*p*3;this.trailPos.copyWithin(S,c,c+p*3)}M++}}if(this.trailTrackedCount=M,this.selectedBodyIdx!==null){const m=l.oldToNew[this.selectedBodyIdx];this.selectedBodyIdx=m>=0&&m<this.count?m:null}if(this.float64Count=0,this.regime.solverMode==="direct"&&this.count<=128?(this.resetFloat64FromCurrent(),this.computeDirectGravity64(),this.flushFromFloat64()):this.count<=512&&this.computeTotalAcceleration(),this.count<=2e3)this.massSummary=di(this.mass.subarray(0,this.count));else if(++this.mergerStatsTick%12===1){const m=Math.min(1024,this.count),f=this.count/m;for(let c=0;c<m;c++)this.massSampleScratch[c]=this.mass[Math.min(this.count-1,c*f|0)];this.massSummary=di(this.massSampleScratch.subarray(0,m))}return this.rebuildMassRenderCaches(),l.mergedPairs}consumeMergerFlashes(){if(this.pendingFlashes.length===0)return[];const i=this.pendingFlashes;return this.pendingFlashes=[],i}getTotalEnergy(){return this.computeEnergyTelemetry().totalEnergy}computeEnergyTelemetry(){const i=this.count,s=this.regime.solverMode==="direct"&&i<=128&&this.float64Count===i,o=s?this.pos64:this.pos,l=s?this.vel64:this.vel,d=s?this.mass64:this.mass,p=this.regime.G,M=this.regime.radiusPhys,m=this.getDirectSofteningSq();let f=0;for(let P=0;P<i;P++){const b=P*3,A=l[b],C=l[b+1],y=l[b+2];f+=.5*d[P]*(A*A+C*C+y*y)}let c=0;if(i<=1e3)for(let P=0;P<i;P++){const b=P*3,A=o[b],C=o[b+1],y=o[b+2],T=d[P];for(let F=P+1;F<i;F++){const I=F*3,z=o[I]-A,N=o[I+1]-C,Y=o[I+2]-y,K=Math.sqrt(z*z+N*N+Y*Y+m);c-=p*T*d[F]/K}}else{const b=Math.max(1,Math.floor(i/180)),A=[];let C=0;for(let N=0;N<i;N+=b)A.push(N),C+=d[N];let y=0;const T=A.length,F=.05*M,I=F*F;for(let N=0;N<T;N++){const Y=A[N],K=Y*3,W=o[K],X=o[K+1],q=o[K+2],H=d[Y];for(let D=N+1;D<T;D++){const V=A[D],_=V*3,j=o[_]-W,G=o[_+1]-X,k=o[_+2]-q,U=Math.sqrt(j*j+G*G+k*k+I);y-=p*H*d[V]/U}}const z=C>0&&T>1?this.totalBaryonMass/C*(this.totalBaryonMass/C):1;c=y*z}const S=this.halos;if(S.length>0){for(let C=0;C<S.length;C++){const y=S[C],T=y.mass+y.coreMass;f+=.5*T*(y.vx*y.vx+y.vy*y.vy+y.vz*y.vz)}for(let C=0;C<S.length;C++){const y=S[C],T=y.mass+y.coreMass;for(let F=C+1;F<S.length;F++){const I=S[F],z=I.mass+I.coreMass,N=I.x-y.x,Y=I.y-y.y,K=I.z-y.z,W=.45*(y.scaleRadius+I.scaleRadius);c-=p*T*z/Math.sqrt(N*N+Y*Y+K*K+W*W)}}const P=Math.max(1,Math.floor(i/1024));let b=0,A=0;for(let C=0;C<i;C+=P){const y=C*3,T=o[y],F=o[y+1],I=o[y+2];let z=0;for(let N=0;N<S.length;N++){const Y=S[N],K=T-Y.x,W=F-Y.y,X=I-Y.z,q=K*K+W*W+X*X;Y.mass>0&&(z-=p*Y.mass/(Math.sqrt(q+Y.epsDm*Y.epsDm)+Y.scaleRadius)),Y.coreMass>0&&(z-=p*Y.coreMass/Math.sqrt(q+Y.epsCore*Y.epsCore))}b+=d[C]*z,A+=d[C]}A>0&&(c+=b*(this.totalBaryonMass/A))}const g=f+c,w=Math.abs(c),R=w>1e-18?2*f/w:1,B=Math.abs(this.initialEnergy)>1e-18?(g-this.initialEnergy)/Math.abs(this.initialEnergy)*100:0;return{ke:f,pe:c,totalEnergy:g,virialRatio:R,energyDriftPct:B}}packTrailBuffer(i,s,o){if(!o||s<=0||this.trailSamples===0)return 0;const l=this.trailTrackedCount,d=this.trailSamples,p=this.trailRingLen,M=(this.trailHead-d+p)%p,m=(this.trailHead-1+p)%p,f=this.count<=64?.72:.24,c=this.regime.kind==="stellar",S=1/Math.max(1e-9,s),g=this.timeValue,w=this.selectedBodyIdx!==null&&this.selectedBodyIdx>=0&&this.selectedBodyIdx<this.count,R=w?this.selectedBodyIdx:-1,B=w?R*3:0,P=w?this.pos[B]:0,b=w?this.pos[B+1]:0,A=w?this.pos[B+2]:0,C=w&&this.corotatingFrame,y=C&&Math.hypot(P,b)>1e-5?Math.atan2(b,P):0,T=g-s;let F=0,I=Math.max(0,d-1);for(;F<I;){const V=F+I>>>1,_=(M+V+1)%p;this.trailTimes[_]<=T?F=V+1:I=V}const z=F,N=Math.max(0,d-1-z),Y=w?Math.max(1,l-1):l,K=Math.max(2,Math.floor(Va/Math.max(1,Y))),W=N>K;let X=0;const q=this.emitListScratch;if(W){const V=Math.min(N,Math.floor(K*.25)),_=d-1-V,j=Math.max(1,K-V),G=Math.max(1,_-z),k=Math.max(1,Math.ceil(G/j));let U=-1;for(let Q=z;Q<_;Q++){const te=(M+Q)%p,J=K-X-V;(Q===z||Q-U>=k||this.trailIsBonus[te]===1&&J>Math.ceil((_-Q)/k))&&X<K-V&&(q[X++]=Q,U=Q)}for(let Q=_;Q<d;Q++)q[X++]=Q}const H=W?X-1:d-1;let D=0;for(let V=0;V<l;V++){const _=this.trailIndices[V];if(w&&_===R)continue;let j,G,k;if(c){const ne=Os[_%Os.length];j=ne[0],G=ne[1],k=ne[2]}else{const ne=this.type[_];ne===1?(j=1.15,G=.85,k=.45):ne===2?(j=.62,G=.68,k=.96):(j=.48,G=.84,k=1.24)}const U=V*p*3,Q=w?Math.max(this.trailBodySpawnTime[V],this.selectedFollowSince):this.trailBodySpawnTime[V];for(let ne=W?0:z;ne<H;ne++){const oe=W?q[ne]:ne,le=W?q[ne+1]:ne+1,pe=(M+oe)%p,me=(M+le)%p,ae=this.trailTimes[pe],ue=this.trailTimes[me];if(ae<Q)continue;const Se=g-ae,be=g-ue;if(be>=s)continue;const Ce=U+pe*3,Fe=U+me*3;let ke=this.trailPos[Ce],Ie=this.trailPos[Ce+1],Ve=this.trailPos[Ce+2],ie=this.trailPos[Fe],se=this.trailPos[Fe+1],ye=this.trailPos[Fe+2];if(w){const Le=pe*3,Ne=me*3,rt=this.selectedTrailPos[Le],Ze=this.selectedTrailPos[Le+1],vt=this.selectedTrailPos[Le+2],De=this.selectedTrailPos[Ne],Be=this.selectedTrailPos[Ne+1],tt=this.selectedTrailPos[Ne+2];let Xe=ke-rt,ve=Ie-Ze,Ge=ie-De,$e=se-Be;if(C){const _e=Math.hypot(rt,Ze)>1e-5?Math.atan2(Ze,rt):y,He=y-_e,qe=Math.cos(He),Ke=Math.sin(He),xt=Xe*qe-ve*Ke,St=Xe*Ke+ve*qe;Xe=xt,ve=St;const qt=Math.hypot(De,Be)>1e-5?Math.atan2(Be,De):y,Mt=y-qt,dt=Math.cos(Mt),ht=Math.sin(Mt),sr=Ge*dt-$e*ht,Ct=Ge*ht+$e*dt;Ge=sr,$e=Ct}ke=P+Xe,Ie=b+ve,Ve=A+(Ve-vt),ie=P+Ge,se=b+$e,ye=A+(ye-tt)}let Pe;if(Se>s){const Le=Math.max(1e-9,Se-be),Ne=lt((Se-s)/Le,0,1);ke+=(ie-ke)*Ne,Ie+=(se-Ie)*Ne,Ve+=(ye-Ve)*Ne,Pe=0}else{const Le=lt(1-Se*S,0,1);Pe=Le*Le*f}const Me=lt(1-be*S,0,1),xe=Me*Me*f,he=D*7;i[he]=ke,i[he+1]=Ie,i[he+2]=Ve,i[he+3]=j,i[he+4]=G,i[he+5]=k,i[he+6]=Pe;const we=(D+1)*7;i[we]=ie,i[we+1]=se,i[we+2]=ye,i[we+3]=j,i[we+4]=G,i[we+5]=k,i[we+6]=xe,D+=2}const te=this.trailTimes[m],J=g-te;if(te>=Q&&J>0&&J<s){const ne=U+m*3,oe=_*3,le=lt(1-J*S,0,1);let pe=this.trailPos[ne],me=this.trailPos[ne+1],ae=this.trailPos[ne+2];if(w){const be=m*3,Ce=this.selectedTrailPos[be],Fe=this.selectedTrailPos[be+1],ke=this.selectedTrailPos[be+2];let Ie=pe-Ce,Ve=me-Fe;if(C){const ie=Math.hypot(Ce,Fe)>1e-5?Math.atan2(Fe,Ce):y,se=y-ie,ye=Math.cos(se),Pe=Math.sin(se),Me=Ie*ye-Ve*Pe,xe=Ie*Pe+Ve*ye;Ie=Me,Ve=xe}pe=P+Ie,me=b+Ve,ae=A+(ae-ke)}const ue=D*7;i[ue]=pe,i[ue+1]=me,i[ue+2]=ae,i[ue+3]=j,i[ue+4]=G,i[ue+5]=k,i[ue+6]=le*le*f;const Se=(D+1)*7;i[Se]=this.pos[oe],i[Se+1]=this.pos[oe+1],i[Se+2]=this.pos[oe+2],i[Se+3]=j,i[Se+4]=G,i[Se+5]=k,i[Se+6]=f,D+=2}}return D}packRenderBuffer(i,s,o){const l=this.count,d=this.pos,p=this.vel,M=this.rho,m=this.type,f=this.ignition,c=this.starburst,S=this.sizeFactor,g=this.massLumBoost,w=this.massColorT,R=2.5/Math.max(1e-12,this.refRho),B=.52*Math.LOG10E,P=1/(.4*this.regime.radiusPhys),b=this.regime.kind==="stellar",A=this.regime.velToKmS,C=this.config.massDistribution==="central-dominant";if(s==="physical"){for(let y=0;y<l;y++){const T=y*3,F=y*7,I=d[T],z=d[T+1],N=d[T+2];i[F]=I,i[F+1]=z,i[F+2]=N;const Y=m[y];let K,W,X,q=S[y];if(C&&y===0)K=1.55,W=1.28,X=.74;else if(b){const H=1.25*g[y],D=Os[y%Os.length];K=D[0]*H,W=D[1]*H,X=D[2]*H,q*=1.45}else if(Y===1){const H=g[y],D=lt(1-Math.sqrt(I*I+z*z+N*N)*P,0,1);K=(1+.25*D)*H,W=(.74+.16*D)*H,X=(.44+.22*D)*H,q*=1.05+.25*D}else if(Y===2){const H=g[y];K=.56*H,W=.65*H,X=.88*H,q*=.72}else{const H=f[y],D=c[y],V=lt(Math.log(1+M[y]*R)*B,0,1.4),_=1-H,j=lt(D*1.45+V*.42,0,1.3),G=.32+.28*V,k=.34+.22*V,U=.76+.3*V,Q=lt((D-.42)*1.9,0,.75),te=.56+.38*H+.45*Q+.25*j,J=.74+.14*H-.18*Q+.26*j,ne=1.08-.22*H+.15*Q+.25*j,oe=(.55+.45*H+.65*D+.2*V)*g[y];K=(G*_+te*H)*oe,W=(k*_+J*H)*oe,X=(U*_+ne*H)*oe,q*=.88+.6*D+.3*_}i[F+3]=K,i[F+4]=W,i[F+5]=X,i[F+6]=Y===3?-Math.max(4.4,q):q}return}if(s==="doppler"){const y=o[0],T=o[1],F=o[2],I=this.selectedBodyIdx!==null&&this.selectedBodyIdx>=0&&this.selectedBodyIdx<l,z=I?p[this.selectedBodyIdx*3]:0,N=I?p[this.selectedBodyIdx*3+1]:0,Y=I?p[this.selectedBodyIdx*3+2]:0,K=1/(b?25:this.regime.kind==="cluster"?12:260);for(let W=0;W<l;W++){const X=W*3,q=W*7;i[q]=d[X],i[q+1]=d[X+1],i[q+2]=d[X+2];const H=p[X]-z,D=p[X+1]-N,V=p[X+2]-Y,_=(H*y+D*T+V*F)*A,j=lt(_*K,-1,1);let G,k,U;if(j<0){const J=-j;G=.88-.64*J,k=.92-.26*J,U=.96+.34*J}else{const J=j;G=.9+.45*J,k=.88-.55*J,U=.85-.68*J}const Q=b?1.25:.72+.4*lt(Math.log(1+M[W]*R)*B,0,1.4);i[q+3]=G*Q,i[q+4]=k*Q,i[q+5]=U*Q;const te=S[W];i[q+6]=m[W]===3?-Math.max(4.4,te):te}return}if(s==="mass"){for(let y=0;y<l;y++){const T=y*3,F=y*7;i[F]=d[T],i[F+1]=d[T+1],i[F+2]=d[T+2];const I=w[y];let z,N,Y;if(I<.5){const X=I*2;z=.52-.1*X,N=.34+.52*X,Y=.92+.2*X}else{const X=(I-.5)*2;z=.42+1.04*X,N=.86+.46*X,Y=1.12-.44*X+.82*X*X*X}const K=.8+.7*I;i[F+3]=z*K,i[F+4]=N*K,i[F+5]=Y*K;const W=S[y];i[F+6]=m[y]===3?-Math.max(4.4,W):W}return}if(s==="density"){for(let y=0;y<l;y++){const T=y*3,F=y*7;i[F]=d[T],i[F+1]=d[T+1],i[F+2]=d[T+2];const I=lt(Math.log(1+M[y]*R)*B,0,1.4),z=lt(I*.88,0,1);let N,Y,K;if(z<.35){const X=z/.35;N=.16+.56*X,Y=.12+.1*X,K=.52+.38*X}else if(z<.72){const X=(z-.35)/.37;N=.72+.45*X,Y=.22+.46*X,K=.9-.55*X}else{const X=(z-.72)/.28;N=1.17+.35*X,Y=.68+.65*X,K=.35+.95*X}i[F+3]=N,i[F+4]=Y,i[F+5]=K;const W=S[y]*(.85+.55*z);i[F+6]=m[y]===3?-Math.max(4.4,W):W}return}for(let y=0;y<l;y++){const T=y*3,F=y*7;i[F]=d[T],i[F+1]=d[T+1],i[F+2]=d[T+2];const I=m[y];let z,N,Y;I===0?(z=.38,N=.82,Y=1.18):I===1?(z=1.15,N=.78,Y=.32):(z=.74,N=.52,Y=1.05);const K=b?1.2:.72+.35*lt(Math.log(1+M[y]*R)*B,0,1.4);i[F+3]=z*K,i[F+4]=N*K,i[F+5]=Y*K;const W=S[y];i[F+6]=I===3?-Math.max(4.4,W):W}}getStats(i){const s=this.count,o=this.pos,l=this.vel,d=this.mass,p=this.radiiScratch.length>=s?this.radiiScratch:new Float32Array(s);let M=0,m=0,f=0,c=0,S=0;const g=Math.max(2,this.regime.radiusPhys*1.4),w=16,R=new Float64Array(w),B=new Int32Array(w),P=new Float64Array(w);for(let X=0;X<s;X++){const q=X*3,H=o[q],D=o[q+1],V=o[q+2],_=l[q],j=l[q+1],G=l[q+2],k=d[X],U=H*H+D*D,Q=Math.sqrt(U),te=Math.sqrt(U+V*V);p[X]=te,M+=V*V,m+=U;const J=H*j-D*_;f+=k*J,c+=k;const ne=Math.sqrt(_*_+j*j+G*G);if(ne>S&&(S=ne),Q<g){const oe=Math.min(w-1,Q/g*w|0);if(P[oe]+=k,Q>1e-4){const le=J/Q;R[oe]+=Math.abs(le),B[oe]++}}}const{rotationCurve:b,rotationCurveKeplerian:A}=df(R,B,P,g,this.regime.G,this.regime.velToKmS),C=this.computeEnergyTelemetry(),y=Math.sqrt(M/s),T=Math.sqrt(m/s),F=T>1e-4?y/T:1;let I=0;if(s<=25)I=S;else{for(let X=0;X<w;X++)if(B[X]>=6){const q=R[X]/B[X];q>I&&(I=q)}I===0&&(I=S)}const z=Math.max(1,s/1024|0),N=[];for(let X=0;X<s;X+=z)N.push(p[X]);N.sort((X,q)=>X-q);const Y=N[N.length>>1]??0,K=Math.max(2,Math.round(this.config.starCount)),W=K/s;return{timeValue:this.timeValue,timeUnit:this.regime.timeUnit,baseDt:this.regime.dtPhys,maxTrailDuration:this.regime.maxTrailDuration,epochDuration:this.regime.epochDuration,phase:this.classifyPhase(F),fps:i,starCount:K,particleCount:s,starsPerBody:W,solverMode:this.regime.solverMode,backend:"webgl2",adaptiveFactor:this.lastAdaptiveFactor,regimeKind:this.regime.kind,lengthUnit:this.regime.lengthUnit,diskFlatness:F,halfMassRadius:Y,peakRotationKmS:I*this.regime.velToKmS,angularMomentumZ:c>0?f:0,massMin:this.massSummary.min,massMax:this.massSummary.max,massMedian:this.massSummary.median,massRatioActual:this.massSummary.ratio,massHistogram:this.massSummary.histogram,rotationCurve:b,rotationCurveKeplerian:A,virialRatio:C.virialRatio,totalEnergy:C.totalEnergy,energyDriftPct:C.energyDriftPct,mergedCount:this.mergedCount}}classifyPhase(i){if(this.count===2)return"Binary Orbit";if(this.count<=25)return"Few-Body System";if(this.regime.kind==="cluster")return this.timeValue<this.regime.tDyn*2.5?"Cluster Collapse":"Virialized Cluster";const s=this.timeValue/Math.max(1e-6,this.regime.epochDuration);return s<.025?"Protogalactic Cloud":s<.12?"Gravitational Collapse":s<.28&&i>Math.max(.24,this.initialFlatness*.55)?"Disk Settling":s<.64?"Spiral Structure":"Mature Galaxy"}}const yt=`
struct SimUniforms {
  count: u32,
  isCentralDominant: u32,
  regimeKind: u32,
  trailHead: u32,

  trailTrackedCount: u32,
  sampleCount: u32,
  fftDir: f32,
  dt: f32,

  gConst: f32,
  radiusPhys: f32,
  totalBaryonMass: f32,
  halfX: f32,

  halfY: f32,
  halfZ: f32,
  invDx: f32,
  invDy: f32,

  invDz: f32,
  invCellVol: f32,
  fixedScale: f32,
  invFixedScale: f32,

  dmWeight: f32,
  darkMatterRatio: f32,
  coreAnchorWeight: f32,
  coolingWeight: f32,

  gasCooling: f32,
  timescaleRatio: f32,
  invRefRho: f32,
  epsDirectSq: f32,

  timeValue: f32,
  adaptiveEnabled: u32,
  vFloorSq: f32,
  solverIsPM: u32,

  selectedBodyIdx: u32,
  selectedCopySlot: u32,
  trailRingLen: u32,
  mergeRadius: f32,

  realTimeSec: f32,
  relativisticGR: u32,
  invC2: f32,
  haloCount: u32,

  halo0PosMass: vec4<f32>,
  halo0Params: vec4<f32>,
  halo1PosMass: vec4<f32>,
  halo1Params: vec4<f32>,
};

fn evalHalosForce(u: SimUniforms, p: vec3<f32>) -> vec3<f32> {
  var a = vec3<f32>(0.0);
  if (u.haloCount >= 1u) {
    let d0 = p - u.halo0PosMass.xyz;
    let r2 = dot(d0, d0);
    var f0 = 0.0;
    if (u.halo0PosMass.w > 0.0) {
      let r = sqrt(r2 + u.halo0Params.z * u.halo0Params.z);
      let den = r + u.halo0Params.y;
      f0 += -(u.gConst * u.halo0PosMass.w) / (den * den * r);
    }
    if (u.halo0Params.x > 0.0) {
      let rc2 = r2 + u.halo0Params.w * u.halo0Params.w;
      f0 += -(u.gConst * u.halo0Params.x) / (rc2 * sqrt(rc2));
    }
    a += d0 * f0;
  }
  if (u.haloCount >= 2u) {
    let d1 = p - u.halo1PosMass.xyz;
    let r2 = dot(d1, d1);
    var f1 = 0.0;
    if (u.halo1PosMass.w > 0.0) {
      let r = sqrt(r2 + u.halo1Params.z * u.halo1Params.z);
      let den = r + u.halo1Params.y;
      f1 += -(u.gConst * u.halo1PosMass.w) / (den * den * r);
    }
    if (u.halo1Params.x > 0.0) {
      let rc2 = r2 + u.halo1Params.w * u.halo1Params.w;
      f1 += -(u.gConst * u.halo1Params.x) / (rc2 * sqrt(rc2));
    }
    a += d1 * f1;
  }
  return a;
}
`,bp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> acc: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  let a = acc[i].xyz;
  var vr = velRho[i];
  var pm = posMass[i];
  if (pm.w <= 0.0) { return; }

  let vNew = vr.xyz + 0.5 * u.dt * a;
  let pNew = pm.xyz + u.dt * vNew;

  velRho[i] = vec4<f32>(vNew, vr.w);
  posMass[i] = vec4<f32>(pNew, pm.w);
}
`,kp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;

var<workgroup> tile: array<vec4<f32>, 128>;

@compute @workgroup_size(128)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lidVec: vec3<u32>
) {
  let i = gid.x;
  let lid = lidVec.x;
  let active = i < u.count;
  let myPos = select(vec3<f32>(0.0), posMass[i].xyz, active);

  var aSum = vec3<f32>(0.0);
  var rhoSum = 0.0;

  for (var base = 0u; base < u.count; base = base + 128u) {
    let jIdx = base + lid;
    tile[lid] = select(vec4<f32>(0.0), posMass[jIdx], jIdx < u.count);
    workgroupBarrier();

    if (active) {
      let tileLen = min(128u, u.count - base);
      for (var k = 0u; k < tileLen; k = k + 1u) {
        let other = tile[k];
        let d = other.xyz - myPos;
        let r2 = dot(d, d) + u.epsDirectSq;
        let invR = inverseSqrt(r2);
        let invR3 = u.gConst * invR * invR * invR;
        aSum += d * (other.w * invR3);
        if (base + k != i) {
          rhoSum += other.w / r2;
        }
      }
    }
    workgroupBarrier();
  }

  if (active) {
    if (u.haloCount > 0u) {
      aSum += evalHalosForce(u, myPos);
    }

    acc[i] = vec4<f32>(aSum, 0.0);
    let v = velRho[i].xyz;
    velRho[i] = vec4<f32>(v, rhoSum);
  }
}
`,Cp=`
@group(0) @binding(0) var<storage, read_write> gridMassAtomic: array<atomic<u32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }
  atomicStore(&gridMassAtomic[idx], 0u);
}
`,Tp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> gridMassAtomic: array<atomic<u32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  if (u.isCentralDominant != 0u && i == 0u) { return; }

  let pm = posMass[i];
  if (pm.w <= 0.0) { return; }
  let gx = (pm.x + u.halfX) * u.invDx;
  let gy = (pm.y + u.halfY) * u.invDy;
  let gz = (pm.z + u.halfZ) * u.invDz;

  if (gx < 0.0 || gx >= 63.0 || gy < 0.0 || gy >= 63.0 || gz < 0.0 || gz >= 31.0) {
    return;
  }

  let ix = u32(gx);
  let iy = u32(gy);
  let iz = u32(gz);
  let fx = gx - f32(ix);
  let fy = gy - f32(iy);
  let fz = gz - f32(iz);
  let tx = 1.0 - fx;
  let ty = 1.0 - fy;
  let tz = 1.0 - fz;

  let mFixed = pm.w * u.fixedScale;
  let base = (ix * 64u + iy) * 32u + iz;
  let strideX = 64u * 32u;

  let w000 = u32(round(mFixed * tx * ty * tz));
  let w001 = u32(round(mFixed * tx * ty * fz));
  let w010 = u32(round(mFixed * tx * fy * tz));
  let w011 = u32(round(mFixed * tx * fy * fz));
  let w100 = u32(round(mFixed * fx * ty * tz));
  let w101 = u32(round(mFixed * fx * ty * fz));
  let w110 = u32(round(mFixed * fx * fy * tz));
  let w111 = u32(round(mFixed * fx * fy * fz));

  if (w000 > 0u) { atomicAdd(&gridMassAtomic[base], w000); }
  if (w001 > 0u) { atomicAdd(&gridMassAtomic[base + 1u], w001); }
  if (w010 > 0u) { atomicAdd(&gridMassAtomic[base + 32u], w010); }
  if (w011 > 0u) { atomicAdd(&gridMassAtomic[base + 33u], w011); }
  if (w100 > 0u) { atomicAdd(&gridMassAtomic[base + strideX], w100); }
  if (w101 > 0u) { atomicAdd(&gridMassAtomic[base + strideX + 1u], w101); }
  if (w110 > 0u) { atomicAdd(&gridMassAtomic[base + strideX + 32u], w110); }
  if (w111 > 0u) { atomicAdd(&gridMassAtomic[base + strideX + 33u], w111); }
}
`,zp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> gridMassAtomic: array<u32>;
@group(0) @binding(2) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(3) var<storage, read_write> fftIm: array<f32>;
@group(0) @binding(4) var<storage, read_write> rhoGrid: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }

  let m = f32(gridMassAtomic[idx]) * u.invFixedScale;
  fftRe[idx] = m;
  fftIm[idx] = 0.0;
  rhoGrid[idx] = m * u.invCellVol;
}
`,Fp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(2) var<storage, read_write> fftIm: array<f32>;

var<workgroup> sRe: array<f32, 32>;
var<workgroup> sIm: array<f32, 32>;

@compute @workgroup_size(32)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let x = wid.x;
  let y = wid.y;
  let z = lid.x;
  let gIdx = (x * 64u + y) * 32u + z;

  let rev = reverseBits(z) >> 27u;
  sRe[rev] = fftRe[gIdx];
  sIm[rev] = fftIm[gIdx];
  workgroupBarrier();

  for (var stage = 0u; stage < 5u; stage = stage + 1u) {
    let half = 1u << stage;
    let size = half << 1u;
    let posInBlock = z & (size - 1u);
    let blockStart = z - posInBlock;
    let isUpper = posInBlock >= half;
    let k = select(posInBlock, posInBlock - half, isUpper);
    let i0 = blockStart + k;
    let i1 = i0 + half;

    let angle = u.fftDir * 6.28318530718 * f32(k) / f32(size);
    let wr = cos(angle);
    let wi = sin(angle);

    let r0 = sRe[i0];
    let im0 = sIm[i0];
    let r1 = sRe[i1];
    let im1 = sIm[i1];

    let tr = wr * r1 - wi * im1;
    let ti = wr * im1 + wi * r1;

    let newRe = select(r0 + tr, r0 - tr, isUpper);
    let newIm = select(im0 + ti, im0 - ti, isUpper);
    workgroupBarrier();

    sRe[z] = newRe;
    sIm[z] = newIm;
    workgroupBarrier();
  }

  let scale = select(1.0, 1.0 / 32.0, u.fftDir > 0.0);
  fftRe[gIdx] = sRe[z] * scale;
  fftIm[gIdx] = sIm[z] * scale;
}
`,Ap=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(2) var<storage, read_write> fftIm: array<f32>;

var<workgroup> sRe: array<f32, 64>;
var<workgroup> sIm: array<f32, 64>;

@compute @workgroup_size(64)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let x = wid.x;
  let z = wid.y;
  let y = lid.x;
  let gIdx = (x * 64u + y) * 32u + z;

  let rev = reverseBits(y) >> 26u;
  sRe[rev] = fftRe[gIdx];
  sIm[rev] = fftIm[gIdx];
  workgroupBarrier();

  for (var stage = 0u; stage < 6u; stage = stage + 1u) {
    let half = 1u << stage;
    let size = half << 1u;
    let posInBlock = y & (size - 1u);
    let blockStart = y - posInBlock;
    let isUpper = posInBlock >= half;
    let k = select(posInBlock, posInBlock - half, isUpper);
    let i0 = blockStart + k;
    let i1 = i0 + half;

    let angle = u.fftDir * 6.28318530718 * f32(k) / f32(size);
    let wr = cos(angle);
    let wi = sin(angle);

    let r0 = sRe[i0];
    let im0 = sIm[i0];
    let r1 = sRe[i1];
    let im1 = sIm[i1];

    let tr = wr * r1 - wi * im1;
    let ti = wr * im1 + wi * r1;

    let newRe = select(r0 + tr, r0 - tr, isUpper);
    let newIm = select(im0 + ti, im0 - ti, isUpper);
    workgroupBarrier();

    sRe[y] = newRe;
    sIm[y] = newIm;
    workgroupBarrier();
  }

  let scale = select(1.0, 1.0 / 64.0, u.fftDir > 0.0);
  fftRe[gIdx] = sRe[y] * scale;
  fftIm[gIdx] = sIm[y] * scale;
}
`,Ep=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(2) var<storage, read_write> fftIm: array<f32>;

var<workgroup> sRe: array<f32, 64>;
var<workgroup> sIm: array<f32, 64>;

@compute @workgroup_size(64)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let y = wid.x;
  let z = wid.y;
  let x = lid.x;
  let gIdx = (x * 64u + y) * 32u + z;

  let rev = reverseBits(x) >> 26u;
  sRe[rev] = fftRe[gIdx];
  sIm[rev] = fftIm[gIdx];
  workgroupBarrier();

  for (var stage = 0u; stage < 6u; stage = stage + 1u) {
    let half = 1u << stage;
    let size = half << 1u;
    let posInBlock = x & (size - 1u);
    let blockStart = x - posInBlock;
    let isUpper = posInBlock >= half;
    let k = select(posInBlock, posInBlock - half, isUpper);
    let i0 = blockStart + k;
    let i1 = i0 + half;

    let angle = u.fftDir * 6.28318530718 * f32(k) / f32(size);
    let wr = cos(angle);
    let wi = sin(angle);

    let r0 = sRe[i0];
    let im0 = sIm[i0];
    let r1 = sRe[i1];
    let im1 = sIm[i1];

    let tr = wr * r1 - wi * im1;
    let ti = wr * im1 + wi * r1;

    let newRe = select(r0 + tr, r0 - tr, isUpper);
    let newIm = select(im0 + ti, im0 - ti, isUpper);
    workgroupBarrier();

    sRe[x] = newRe;
    sIm[x] = newIm;
    workgroupBarrier();
  }

  let scale = select(1.0, 1.0 / 64.0, u.fftDir > 0.0);
  fftRe[gIdx] = sRe[x] * scale;
  fftIm[gIdx] = sIm[x] * scale;
}
`,_p=`
@group(0) @binding(0) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(1) var<storage, read_write> fftIm: array<f32>;
@group(0) @binding(2) var<storage, read> greenK: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }
  let g = greenK[idx];
  fftRe[idx] *= g;
  fftIm[idx] *= g;
}
`,Dp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> phi: array<f32>;
@group(0) @binding(2) var<storage, read> rhoGrid: array<f32>;
@group(0) @binding(3) var<storage, read_write> forceGrid: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }

  let iz = idx & 31u;
  let iy = (idx >> 5u) & 63u;
  let ix = idx >> 11u;

  let xm2 = (ix - 2u) & 63u;
  let xm1 = (ix - 1u) & 63u;
  let xp1 = (ix + 1u) & 63u;
  let xp2 = (ix + 2u) & 63u;
  let ym2 = (iy - 2u) & 63u;
  let ym1 = (iy - 1u) & 63u;
  let yp1 = (iy + 1u) & 63u;
  let yp2 = (iy + 2u) & 63u;
  let zm2 = (iz - 2u) & 31u;
  let zm1 = (iz - 1u) & 31u;
  let zp1 = (iz + 1u) & 31u;
  let zp2 = (iz + 2u) & 31u;

  let rowX0 = ix * 2048u;
  let rowY0 = iy * 32u;

  let fx =
    (-phi[xp2 * 2048u + rowY0 + iz] +
      8.0 * phi[xp1 * 2048u + rowY0 + iz] -
      8.0 * phi[xm1 * 2048u + rowY0 + iz] +
      phi[xm2 * 2048u + rowY0 + iz]) *
    (-u.invDx / 12.0);
  let fy =
    (-phi[rowX0 + yp2 * 32u + iz] +
      8.0 * phi[rowX0 + yp1 * 32u + iz] -
      8.0 * phi[rowX0 + ym1 * 32u + iz] +
      phi[rowX0 + ym2 * 32u + iz]) *
    (-u.invDy / 12.0);
  let fz =
    (-phi[rowX0 + rowY0 + zp2] +
      8.0 * phi[rowX0 + rowY0 + zp1] -
      8.0 * phi[rowX0 + rowY0 + zm1] +
      phi[rowX0 + rowY0 + zm2]) *
    (-u.invDz / 12.0);

  forceGrid[idx] = vec4<f32>(fx, fy, fz, rhoGrid[idx]);
}
`,Ip=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> forceGrid: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  if (u.isCentralDominant != 0u && i == 0u) {
    acc[0] = vec4<f32>(0.0);
    return;
  }

  let pm = posMass[i];
  let p = pm.xyz;
  let gx = (p.x + u.halfX) * u.invDx;
  let gy = (p.y + u.halfY) * u.invDy;
  let gz = (p.z + u.halfZ) * u.invDz;

  var aOut = vec3<f32>(0.0);
  var rhoOut = 0.0;

  if (gx < 0.0 || gx >= 63.0 || gy < 0.0 || gy >= 63.0 || gz < 0.0 || gz >= 31.0) {
    let epsOut = 0.15 * u.halfX;
    let r2 = dot(p, p) + epsOut * epsOut;
    let mBg = select(u.totalBaryonMass, max(1e-12, u.totalBaryonMass - posMass[0].w), u.isCentralDominant != 0u);
    let invR3 = -u.gConst * mBg / (r2 * sqrt(r2));
    aOut = p * invR3;
  } else {
    let ix = u32(gx);
    let iy = u32(gy);
    let iz = u32(gz);
    let fx = gx - f32(ix);
    let fy = gy - f32(iy);
    let fz = gz - f32(iz);
    let tx = 1.0 - fx;
    let ty = 1.0 - fy;
    let tz = 1.0 - fz;

    let b = (ix * 64u + iy) * 32u + iz;
    let sx = 2048u;

    let g000 = forceGrid[b];
    let g001 = forceGrid[b + 1u];
    let g010 = forceGrid[b + 32u];
    let g011 = forceGrid[b + 33u];
    let g100 = forceGrid[b + sx];
    let g101 = forceGrid[b + sx + 1u];
    let g110 = forceGrid[b + sx + 32u];
    let g111 = forceGrid[b + sx + 33u];

    let gathered =
      g000 * (tx * ty * tz) +
      g001 * (tx * ty * fz) +
      g010 * (tx * fy * tz) +
      g011 * (tx * fy * fz) +
      g100 * (fx * ty * tz) +
      g101 * (fx * ty * fz) +
      g110 * (fx * fy * tz) +
      g111 * (fx * fy * fz);

    aOut = gathered.xyz;
    rhoOut = gathered.w;
  }

  // Exact central-dominant body 0 attraction
  if (u.isCentralDominant != 0u) {
    let c0 = posMass[0];
    let d = c0.xyz - p;
    let epsC = 0.03 * u.radiusPhys;
    let r2 = dot(d, d) + epsC * epsC;
    let invR3 = u.gConst * c0.w / (r2 * sqrt(r2));
    aOut += d * invR3;
  }

  // Live movable Hernquist DM halos + core anchors
  if (u.haloCount > 0u) {
    aOut += evalHalosForce(u, p);
  }

  acc[i] = vec4<f32>(aOut, 0.0);
  let v = velRho[i].xyz;
  velRho[i] = vec4<f32>(v, rhoOut);
}
`,Gp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> meta: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> forceGrid: array<vec4<f32>>;

fn computeTurningKappa(v: vec3<f32>, a: vec3<f32>, dt: f32, vFloorSq: f32) -> f32 {
  let v2 = dot(v, v) + vFloorSq;
  let c = cross(v, a);
  let turnRate = max(length(c) / v2, 0.35 * length(a) / sqrt(v2));
  return turnRate * dt;
}

fn evalLocalPM(p: vec3<f32>, c0PosMass: vec4<f32>) -> vec4<f32> {
  let gx = (p.x + u.halfX) * u.invDx;
  let gy = (p.y + u.halfY) * u.invDy;
  let gz = (p.z + u.halfZ) * u.invDz;

  var aOut = vec3<f32>(0.0);
  var rhoOut = 0.0;

  if (gx < 0.0 || gx >= 63.0 || gy < 0.0 || gy >= 63.0 || gz < 0.0 || gz >= 31.0) {
    let epsOut = 0.15 * u.halfX;
    let r2 = dot(p, p) + epsOut * epsOut;
    let mBg = select(u.totalBaryonMass, max(1e-12, u.totalBaryonMass - c0PosMass.w), u.isCentralDominant != 0u);
    let invR3 = -u.gConst * mBg / (r2 * sqrt(r2));
    aOut = p * invR3;
  } else {
    let ix = u32(gx);
    let iy = u32(gy);
    let iz = u32(gz);
    let fx = gx - f32(ix);
    let fy = gy - f32(iy);
    let fz = gz - f32(iz);
    let tx = 1.0 - fx;
    let ty = 1.0 - fy;
    let tz = 1.0 - fz;

    let b = (ix * 64u + iy) * 32u + iz;
    let sx = 2048u;

    let gathered =
      forceGrid[b] * (tx * ty * tz) +
      forceGrid[b + 1u] * (tx * ty * fz) +
      forceGrid[b + 32u] * (tx * fy * tz) +
      forceGrid[b + 33u] * (tx * fy * fz) +
      forceGrid[b + sx] * (fx * ty * tz) +
      forceGrid[b + sx + 1u] * (fx * ty * fz) +
      forceGrid[b + sx + 32u] * (fx * fy * tz) +
      forceGrid[b + sx + 33u] * (fx * fy * fz);

    aOut = gathered.xyz;
    rhoOut = gathered.w;
  }

  if (u.isCentralDominant != 0u) {
    let d = c0PosMass.xyz - p;
    let epsC = 0.03 * u.radiusPhys;
    let r2 = dot(d, d) + epsC * epsC;
    let invR3 = u.gConst * c0PosMass.w / (r2 * sqrt(r2));
    aOut += d * invR3;
  }

  if (u.haloCount > 0u) {
    aOut += evalHalosForce(u, p);
  }

  return vec4<f32>(aOut, rhoOut);
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  var pm = posMass[i];
  if (pm.w <= 0.0) { return; }
  var a = acc[i].xyz;
  var vr = velRho[i];
  var v = vr.xyz + 0.5 * u.dt * a;
  var rho = vr.w;
  var m = meta[i];

  if (u.isCentralDominant != 0u && i == 0u) {
    velRho[0] = vec4<f32>(v, rho);
    return;
  }

  if (u.adaptiveEnabled != 0u && u.solverIsPM != 0u) {
    let kappa = computeTurningKappa(v, a, u.dt, u.vFloorSq);
    if (kappa > 0.12) {
      let k = clamp(u32(ceil(kappa / 0.12)), 2u, 8u);
      let c0PosMass = posMass[0];
      let vHalf = v - 0.5 * u.dt * a;
      var pSub = pm.xyz - u.dt * vHalf;
      var fRes = evalLocalPM(pSub, c0PosMass);
      var aSub = fRes.xyz;
      var vSub = vHalf - 0.5 * u.dt * aSub;
      let subDt = u.dt / f32(k);
      let halfSub = 0.5 * subDt;

      for (var s = 0u; s < k; s = s + 1u) {
        vSub += halfSub * aSub;
        pSub += subDt * vSub;
        fRes = evalLocalPM(pSub, c0PosMass);
        aSub = fRes.xyz;
        vSub += halfSub * aSub;
      }

      pm = vec4<f32>(pSub, pm.w);
      posMass[i] = pm;
      acc[i] = vec4<f32>(aSub, 0.0);
      v = vSub;
      rho = fRes.w;
    }
  }

  let coolingActive = u.coolingWeight > 0.0 && u.gasCooling > 0.001;
  if (coolingActive || u.regimeKind != 0u) {
    let p = pm.xyz;
    let pType = u32(round(m.x));
    let rhoNorm = rho * u.invRefRho;
    let rhoFactor = clamp(rhoNorm, 0.2, 3.0);

    if (coolingActive && pType < 2u) {
      let gasCoolingEff = u.gasCooling * u.coolingWeight;
      let typeCoolMult = select(0.12, 1.0, pType == 0u);
      let cool = gasCoolingEff * 0.0085 * rhoFactor * typeCoolMult * u.timescaleRatio;

      v.z *= exp(-cool * 1.9 * u.dt);

      let rScale = u.radiusPhys / 32.0;
      let rCyl2 = p.x * p.x + p.y * p.y;
      if (rCyl2 > 0.04 * rScale * rScale) {
        let vRadDotR = p.x * v.x + p.y * v.y;
        let dampR = 1.0 - exp(-cool * 0.75 * u.dt);
        let factor = (vRadDotR / rCyl2) * dampR;
        v.x -= p.x * factor;
        v.y -= p.y * factor;
      }

      let coreRad = 1.2 * rScale;
      if (rCyl2 + p.z * p.z < coreRad * coreRad) {
        let dampCore = exp(-0.015 * u.timescaleRatio * u.dt);
        v *= dampCore;
      }
    }

    if (u.regimeKind >= 2u) {
      let burstDecay = exp(-(u.dt * u.timescaleRatio) / 42.0);
      if (pType == 0u) {
        let densityTrigger = clamp((rhoNorm - 1.15) * 0.32, 0.0, 1.0);
        let targetBurst = densityTrigger * (0.4 + 0.6 * u.gasCooling);
        m.z = max(m.z * burstDecay, targetBurst);
        let ignRate = (0.00055 + 0.0042 * densityTrigger) * u.timescaleRatio * u.dt;
        m.y = min(1.0, m.y + ignRate);
      } else {
        m.z *= burstDecay;
      }
    }
  }

  velRho[i] = vec4<f32>(v, rho);
  meta[i] = m;
}
`,Lp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;

var<workgroup> sPosMass: array<vec4<f32>, 64>;
var<workgroup> sVel: array<vec3<f32>, 64>;
var<workgroup> sAcc: array<vec3<f32>, 64>;
var<workgroup> sMaxK: array<f32, 64>;

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_id) lidVec: vec3<u32>) {
  let lid = lidVec.x;
  let active = lid < u.count;

  if (active) {
    sPosMass[lid] = posMass[lid];
    sVel[lid] = velRho[lid].xyz;
    sAcc[lid] = acc[lid].xyz;
  } else {
    sPosMass[lid] = vec4<f32>(0.0);
    sVel[lid] = vec3<f32>(0.0);
    sAcc[lid] = vec3<f32>(0.0);
  }
  workgroupBarrier();

  var myK = 0.0;
  if (active && u.adaptiveEnabled != 0u) {
    let v = sVel[lid];
    let a = sAcc[lid];
    let v2 = dot(v, v) + u.vFloorSq;
    let turnRate = max(length(cross(v, a)) / v2, 0.35 * length(a) / sqrt(v2));
    myK = turnRate * u.dt;
  }
  sMaxK[lid] = myK;
  workgroupBarrier();

  for (var stride = 32u; stride > 0u; stride = stride >> 1u) {
    if (lid < stride) {
      sMaxK[lid] = max(sMaxK[lid], sMaxK[lid + stride]);
    }
    workgroupBarrier();
  }

  let subDiv = select(1u, clamp(u32(ceil(sMaxK[0] / 0.08)), 1u, 64u), u.adaptiveEnabled != 0u);
  let subDt = u.dt / f32(subDiv);
  let halfSub = 0.5 * subDt;
  var rhoOut = select(0.0, velRho[lid].w, active);

  for (var s = 0u; s < subDiv; s = s + 1u) {
    if (active) {
      let vHalf = sVel[lid] + halfSub * sAcc[lid];
      let pm = sPosMass[lid];
      sVel[lid] = vHalf;
      sPosMass[lid] = vec4<f32>(pm.xyz + subDt * vHalf, pm.w);
    }
    workgroupBarrier();

    var aSum = vec3<f32>(0.0);
    var rhoSum = 0.0;
    if (active) {
      let myPos = sPosMass[lid].xyz;
      let myMass = sPosMass[lid].w;
      let myVel = sVel[lid];
      let vi2 = dot(myVel, myVel);
      for (var j = 0u; j < u.count; j = j + 1u) {
        let other = sPosMass[j];
        let d = other.xyz - myPos;
        let r2 = dot(d, d) + u.epsDirectSq;
        let invR = inverseSqrt(r2);
        let invR3 = u.gConst * invR * invR * invR;
        aSum += d * (other.w * invR3);
        if (j != lid) {
          rhoSum += other.w / r2;
          if (u.relativisticGR != 0u && other.w > 0.0) {
            let vj = sVel[j];
            let vj2 = dot(vj, vj);
            let vivj = dot(myVel, vj);
            let rx = -d;
            let rDotVj = dot(rx, vj) * invR;
            let radI =
              (4.0 * u.gConst * other.w + 5.0 * u.gConst * myMass) * invR -
              vi2 -
              2.0 * vj2 +
              4.0 * vivj +
              1.5 * rDotVj * rDotVj;
            let velI = dot(rx, 4.0 * myVel - 3.0 * vj);
            let facI = other.w * invR3 * u.invC2;
            var gr = facI * (radI * rx + velI * (myVel - vj));
            let grMag = length(gr);
            let maxGr = 0.35 * ((u.gConst * other.w) / r2);
            if (grMag > maxGr && grMag > 0.0) {
              gr *= maxGr / grMag;
            }
            aSum += gr;
          }
        }
      }
      if (u.haloCount > 0u) {
        aSum += evalHalosForce(u, myPos);
      }
      sAcc[lid] = aSum;
      sVel[lid] = sVel[lid] + halfSub * aSum;
      rhoOut = rhoSum;
    }
    workgroupBarrier();
  }

  if (active) {
    posMass[lid] = sPosMass[lid];
    velRho[lid] = vec4<f32>(sVel[lid], rhoOut);
    acc[lid] = vec4<f32>(sAcc[lid], 0.0);
  }
}
`,Up=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> trailIndices: array<u32>;
@group(0) @binding(3) var<storage, read_write> trailPos: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> selectedTrailPos: array<vec4<f32>>;

@compute @workgroup_size(160)
fn main(@builtin(local_invocation_id) lid: vec3<u32>) {
  let b = lid.x;
  if (b == 0u && u.selectedBodyIdx < u.count) {
    let sp = posMass[u.selectedBodyIdx].xyz;
    selectedTrailPos[u.trailHead] = vec4<f32>(sp, u.timeValue);
  }
  if (b >= u.trailTrackedCount) { return; }

  let bodyIdx = trailIndices[b];
  let p = posMass[bodyIdx].xyz;
  let dst = b * u.trailRingLen + u.trailHead;
  trailPos[dst] = vec4<f32>(p, u.timeValue);
}
`,jp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> trailPos: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> selectedTrailPos: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let t = gid.x;
  let trailLen = u.trailRingLen;
  if (t >= trailLen) { return; }
  selectedTrailPos[t] = trailPos[u.selectedCopySlot * trailLen + t];
}
`,Op=`
struct RepackUniforms {
  oldRingLen: u32,
  newRingLen: u32,
  oldestSlot: u32,
  keepSamples: u32,
  trackedCount: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

@group(0) @binding(0) var<uniform> ru: RepackUniforms;
@group(0) @binding(1) var<storage, read> srcPos: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> dstPos: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  let total = ru.trackedCount * ru.keepSamples;
  if (idx >= total) { return; }
  let b = idx / ru.keepSamples;
  let s = idx % ru.keepSamples;
  let oldSlot = (ru.oldestSlot + s) % ru.oldRingLen;
  dstPos[b * ru.newRingLen + s] = srcPos[b * ru.oldRingLen + oldSlot];
}
`,Np=`
struct PickUniforms {
  viewProj: mat4x4<f32>,
  screen: vec4<f32>,
  params: vec4<f32>,
};

@group(0) @binding(0) var<uniform> pu: PickUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> meta: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> pickOut: array<vec2<f32>>;

var<workgroup> wgScores: array<f32, 256>;
var<workgroup> wgIndices: array<u32, 256>;

@compute @workgroup_size(256)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lidVec: vec3<u32>,
  @builtin(workgroup_id) wid: vec3<u32>
) {
  let i = gid.x;
  let lid = lidVec.x;
  let count = u32(pu.params.y + 0.5);
  var bestScore = 1e9;
  var bestIdx = 0xffffffffu;

  if (i < count) {
    let pm = posMass[i];
    if (pm.w > 0.0) {
      let p = pm.xyz;
      let clip = pu.viewProj * vec4<f32>(p, 1.0);
      if (clip.w > 1e-5) {
        let ndc = clip.xyz / clip.w;
        if (ndc.z >= 0.0 && ndc.z <= 1.0) {
          let sx = (ndc.x * 0.5 + 0.5) * pu.screen.x;
          let sy = (0.5 - ndc.y * 0.5) * pu.screen.y;
          let distPx = length(vec2<f32>(sx, sy) - pu.screen.zw);
          if (distPx <= pu.params.x) {
            let size = meta[i].w;
            bestScore = distPx - min(2.5, max(0.0, size - 1.0) * 1.2);
            bestIdx = i;
          }
        }
      }
    }
  }

  wgScores[lid] = bestScore;
  wgIndices[lid] = bestIdx;
  workgroupBarrier();

  for (var stride = 128u; stride > 0u; stride = stride >> 1u) {
    if (lid < stride) {
      let sOther = wgScores[lid + stride];
      if (sOther < wgScores[lid]) {
        wgScores[lid] = sOther;
        wgIndices[lid] = wgIndices[lid + stride];
      }
    }
    workgroupBarrier();
  }

  if (lid == 0u) {
    pickOut[wid.x] = vec2<f32>(wgScores[0], bitcast<f32>(wgIndices[0]));
  }
}
`,Vp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> statsOut: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let s = gid.x;
  if (s >= u.sampleCount) { return; }

  let idx = min(
    u.count - 1u,
    u32((f32(s) * f32(u.count)) / f32(u.sampleCount))
  );
  statsOut[s * 2u] = posMass[idx];
  statsOut[s * 2u + 1u] = velRho[idx];
}
`,Hp=`
@group(0) @binding(0) var<storage, read_write> p3mHead: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }
  p3mHead[idx] = 0xffffffffu;
}
`,Wp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> p3mHead: array<atomic<u32>>;
@group(0) @binding(3) var<storage, read_write> p3mNext: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  if (u.isCentralDominant != 0u && i == 0u) {
    p3mNext[i] = 0xffffffffu;
    return;
  }

  let p = posMass[i].xyz;
  let gx = (p.x + u.halfX) * (u.invDx * 0.5);
  let gy = (p.y + u.halfY) * (u.invDy * 0.5);
  let gz = (p.z + u.halfZ) * (u.invDz * 0.5);

  if (gx < 0.0 || gx >= 32.0 || gy < 0.0 || gy >= 32.0 || gz < 0.0 || gz >= 16.0) {
    p3mNext[i] = 0xffffffffu;
    return;
  }

  let cell = (u32(gx) * 32u + u32(gy)) * 16u + u32(gz);
  let old = atomicExchange(&p3mHead[cell], i);
  p3mNext[i] = old;
}
`,qp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> p3mHead: array<u32>;
@group(0) @binding(3) var<storage, read> p3mNext: array<u32>;
@group(0) @binding(4) var<storage, read_write> acc: array<vec4<f32>>;

fn p3mResidual(r: f32, sigmaSoft: f32, rCut: f32) -> f32 {
  let uVal = r / max(1e-9, 1.41421356 * sigmaSoft);
  let t = 1.0 / (1.0 + 0.3275911 * uVal);
  let poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  let expU2 = exp(-uVal * uVal);
  let resid = (poly + 1.128379167 * uVal) * expU2;
  let s = r / rCut;
  let taper = (1.0 - s * s) * (1.0 - s * s);
  return max(0.0, resid * taper);
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  if (u.isCentralDominant != 0u && i == 0u) { return; }

  let p = posMass[i].xyz;
  let gx = (p.x + u.halfX) * (u.invDx * 0.5);
  let gy = (p.y + u.halfY) * (u.invDy * 0.5);
  let gz = (p.z + u.halfZ) * (u.invDz * 0.5);
  if (gx < 0.0 || gx >= 32.0 || gy < 0.0 || gy >= 32.0 || gz < 0.0 || gz >= 16.0) {
    return;
  }

  let pmDx = 1.0 / max(1e-9, u.invDx);
  let sigmaSoft = 0.65 * pmDx;
  let rCut = 2.0 * pmDx;
  let rCutSq = rCut * rCut;
  let epsSr = 0.08 * pmDx;
  let epsSrSq = epsSr * epsSr;

  let cx = i32(gx);
  let cy = i32(gy);
  let cz = i32(gz);
  let xLo = max(0, cx - 1);
  let xHi = min(31, cx + 1);
  let yLo = max(0, cy - 1);
  let yHi = min(31, cy + 1);
  let zLo = max(0, cz - 1);
  let zHi = min(15, cz + 1);

  var aSum = vec3<f32>(0.0);

  for (var nxCell = xLo; nxCell <= xHi; nxCell = nxCell + 1) {
    let xOff = u32(nxCell) * 512u;
    for (var nyCell = yLo; nyCell <= yHi; nyCell = nyCell + 1) {
      let xyOff = xOff + u32(nyCell) * 16u;
      for (var nzCell = zLo; nzCell <= zHi; nzCell = nzCell + 1) {
        var j = p3mHead[xyOff + u32(nzCell)];
        var visited = 0u;
        loop {
          if (j == 0xffffffffu || visited >= 48u) { break; }
          if (j != i) {
            let other = posMass[j];
            let d = other.xyz - p;
            let r2 = dot(d, d);
            if (r2 < rCutSq && r2 > 1e-18) {
              let r = sqrt(r2);
              let res = p3mResidual(r, sigmaSoft, rCut);
              if (res > 0.0) {
                let rSoft2 = r2 + epsSrSq;
                let invR = inverseSqrt(rSoft2);
                let invR3 = u.gConst * other.w * res * invR * invR * invR;
                aSum += d * invR3;
              }
            }
          }
          j = p3mNext[j];
          visited = visited + 1u;
        }
      }
    }
  }

  acc[i] = vec4<f32>(acc[i].xyz + aSum, acc[i].w);
}
`,$p=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> hashHead: array<atomic<u32>>;
@group(0) @binding(3) var<storage, read_write> hashNext: array<u32>;
@group(0) @binding(4) var<storage, read_write> mergeParent: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  mergeParent[i] = i;
  let pm = posMass[i];
  if (pm.w <= 0.0 || u.mergeRadius <= 0.0) {
    hashNext[i] = 0xffffffffu;
    return;
  }

  let nx = clamp(u32((2.0 * u.halfX) / u.mergeRadius), 4u, 64u);
  let ny = clamp(u32((2.0 * u.halfY) / u.mergeRadius), 4u, 64u);
  let nz = clamp(u32((2.0 * u.halfZ) / u.mergeRadius), 4u, 32u);
  let gx = ((pm.x + u.halfX) / (2.0 * u.halfX)) * f32(nx);
  let gy = ((pm.y + u.halfY) / (2.0 * u.halfY)) * f32(ny);
  let gz = ((pm.z + u.halfZ) / (2.0 * u.halfZ)) * f32(nz);
  if (gx < 0.0 || gx >= f32(nx) || gy < 0.0 || gy >= f32(ny) || gz < 0.0 || gz >= f32(nz)) {
    hashNext[i] = 0xffffffffu;
    return;
  }
  let cell = (u32(gx) * ny + u32(gy)) * nz + u32(gz);
  hashNext[i] = atomicExchange(&hashHead[cell], i);
}
`,Yp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> meta: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> hashHead: array<u32>;
@group(0) @binding(4) var<storage, read> hashNext: array<u32>;
@group(0) @binding(5) var<storage, read_write> mergeParent: array<u32>;
@group(0) @binding(6) var<storage, read> velRho: array<vec4<f32>>;

fn beatsPartner(idxA: u32, mA: f32, bhA: bool, idxB: u32, mB: f32, bhB: bool) -> bool {
  if (bhA != bhB) { return bhA; }
  if (abs(mA - mB) > 1e-12 * max(mA, mB)) { return mA > mB; }
  return idxA < idxB;
}

fn sweptHit(d: vec3<f32>, dv: vec3<f32>, rMergeSq: f32, dt: f32) -> bool {
  let r2 = dot(d, d);
  if (r2 <= rMergeSq) { return true; }
  if (dt <= 0.0) { return false; }
  let rv = dot(d, dv);
  if (rv <= 0.0) { return false; }
  let v2 = dot(dv, dv);
  if (v2 <= 1e-24) { return false; }
  let tau = min(dt, rv / v2);
  return r2 - 2.0 * tau * rv + tau * tau * v2 <= rMergeSq;
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count || u.mergeRadius <= 0.0) { return; }

  let pmI = posMass[i];
  if (pmI.w <= 0.0) { return; }
  let vI = velRho[i].xyz;

  let rMergeSq = u.mergeRadius * u.mergeRadius;
  let bhI = u32(round(meta[i].x)) == 3u;

  var bestIdx = i;
  var bestMass = pmI.w;
  var bestBH = bhI;

  if (u.count <= 1024u) {
    for (var j = 0u; j < u.count; j = j + 1u) {
      if (j == i) { continue; }
      let pmJ = posMass[j];
      if (pmJ.w <= 0.0) { continue; }
      let d = pmJ.xyz - pmI.xyz;
      let dv = velRho[j].xyz - vI;
      if (sweptHit(d, dv, rMergeSq, u.dt)) {
        let bhJ = u32(round(meta[j].x)) == 3u;
        if (beatsPartner(j, pmJ.w, bhJ, bestIdx, bestMass, bestBH)) {
          bestIdx = j;
          bestMass = pmJ.w;
          bestBH = bhJ;
        }
      }
    }
    mergeParent[i] = bestIdx;
    return;
  }

  let nx = clamp(u32((2.0 * u.halfX) / u.mergeRadius), 4u, 64u);
  let ny = clamp(u32((2.0 * u.halfY) / u.mergeRadius), 4u, 64u);
  let nz = clamp(u32((2.0 * u.halfZ) / u.mergeRadius), 4u, 32u);
  let gx = ((pmI.x + u.halfX) / (2.0 * u.halfX)) * f32(nx);
  let gy = ((pmI.y + u.halfY) / (2.0 * u.halfY)) * f32(ny);
  let gz = ((pmI.z + u.halfZ) / (2.0 * u.halfZ)) * f32(nz);
  if (gx < 0.0 || gx >= f32(nx) || gy < 0.0 || gy >= f32(ny) || gz < 0.0 || gz >= f32(nz)) {
    return;
  }

  let cx = i32(gx);
  let cy = i32(gy);
  let cz = i32(gz);
  let xLo = max(0, cx - 1);
  let xHi = min(i32(nx) - 1, cx + 1);
  let yLo = max(0, cy - 1);
  let yHi = min(i32(ny) - 1, cy + 1);
  let zLo = max(0, cz - 1);
  let zHi = min(i32(nz) - 1, cz + 1);

  for (var nxCell = xLo; nxCell <= xHi; nxCell = nxCell + 1) {
    let xOff = u32(nxCell) * ny * nz;
    for (var nyCell = yLo; nyCell <= yHi; nyCell = nyCell + 1) {
      let xyOff = xOff + u32(nyCell) * nz;
      for (var nzCell = zLo; nzCell <= zHi; nzCell = nzCell + 1) {
        var j = hashHead[xyOff + u32(nzCell)];
        var guard = 0u;
        loop {
          if (j == 0xffffffffu || guard >= 16u) { break; }
          if (j != i) {
            let pmJ = posMass[j];
            if (pmJ.w > 0.0) {
              let d = pmJ.xyz - pmI.xyz;
              let dv = velRho[j].xyz - vI;
              if (sweptHit(d, dv, rMergeSq, u.dt)) {
                let bhJ = u32(round(meta[j].x)) == 3u;
                if (beatsPartner(j, pmJ.w, bhJ, bestIdx, bestMass, bestBH)) {
                  bestIdx = j;
                  bestMass = pmJ.w;
                  bestBH = bhJ;
                }
              }
            }
          }
          j = hashNext[j];
          guard = guard + 1u;
        }
      }
    }
  }
  mergeParent[i] = bestIdx;
}
`,Xp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> mergeParent: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  let p = mergeParent[i];
  if (p != i && p < u.count) {
    if (mergeParent[p] != p) {
      mergeParent[i] = i;
    }
  }
}
`,Kp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> meta: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> hashHead: array<u32>;
@group(0) @binding(5) var<storage, read> hashNext: array<u32>;
@group(0) @binding(6) var<storage, read> mergeParent: array<u32>;
@group(0) @binding(7) var<storage, read_write> mergeCounters: array<atomic<u32>>;
@group(0) @binding(8) var<storage, read_write> mergeFlashes: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count || u.mergeRadius <= 0.0) { return; }
  if (mergeParent[i] != i) { return; }

  let pmI = posMass[i];
  if (pmI.w <= 0.0) { return; }
  let vrI = velRho[i];
  let mI = meta[i];

  var totM = pmI.w;
  var totPos = pmI.xyz * pmI.w;
  var totVel = vrI.xyz * pmI.w;
  var anyBH = u32(round(mI.x)) == 3u;
  var absorbed = 0u;

  if (u.count <= 1024u) {
    for (var j = 0u; j < u.count; j = j + 1u) {
      if (j != i && mergeParent[j] == i) {
        let pmJ = posMass[j];
        if (pmJ.w > 0.0) {
          totM += pmJ.w;
          totPos += pmJ.xyz * pmJ.w;
          totVel += velRho[j].xyz * pmJ.w;
          if (u32(round(meta[j].x)) == 3u) { anyBH = true; }
          absorbed = absorbed + 1u;
        }
      }
    }
  } else {
    let nx = clamp(u32((2.0 * u.halfX) / u.mergeRadius), 4u, 64u);
    let ny = clamp(u32((2.0 * u.halfY) / u.mergeRadius), 4u, 64u);
    let nz = clamp(u32((2.0 * u.halfZ) / u.mergeRadius), 4u, 32u);
    let gx = ((pmI.x + u.halfX) / (2.0 * u.halfX)) * f32(nx);
    let gy = ((pmI.y + u.halfY) / (2.0 * u.halfY)) * f32(ny);
    let gz = ((pmI.z + u.halfZ) / (2.0 * u.halfZ)) * f32(nz);
    if (gx >= 0.0 && gx < f32(nx) && gy >= 0.0 && gy < f32(ny) && gz >= 0.0 && gz < f32(nz)) {
      let cx = i32(gx);
      let cy = i32(gy);
      let cz = i32(gz);
      let xLo = max(0, cx - 1);
      let xHi = min(i32(nx) - 1, cx + 1);
      let yLo = max(0, cy - 1);
      let yHi = min(i32(ny) - 1, cy + 1);
      let zLo = max(0, cz - 1);
      let zHi = min(i32(nz) - 1, cz + 1);

      for (var nxCell = xLo; nxCell <= xHi; nxCell = nxCell + 1) {
        let xOff = u32(nxCell) * ny * nz;
        for (var nyCell = yLo; nyCell <= yHi; nyCell = nyCell + 1) {
          let xyOff = xOff + u32(nyCell) * nz;
          for (var nzCell = zLo; nzCell <= zHi; nzCell = nzCell + 1) {
            var j = hashHead[xyOff + u32(nzCell)];
            var guard = 0u;
            loop {
              if (j == 0xffffffffu || guard >= 16u) { break; }
              if (j != i && mergeParent[j] == i) {
                let pmJ = posMass[j];
                if (pmJ.w > 0.0) {
                  totM += pmJ.w;
                  totPos += pmJ.xyz * pmJ.w;
                  totVel += velRho[j].xyz * pmJ.w;
                  if (u32(round(meta[j].x)) == 3u) { anyBH = true; }
                  absorbed = absorbed + 1u;
                }
              }
              j = hashNext[j];
              guard = guard + 1u;
            }
          }
        }
      }
    }
  }

  if (absorbed == 0u) { return; }

  let invM = 1.0 / max(1e-18, totM);
  posMass[i] = vec4<f32>(totPos * invM, totM);
  velRho[i] = vec4<f32>(totVel * invM, vrI.w);

  let avgMass = u.totalBaryonMass / max(1.0, f32(u.count));
  let sizeScale = pow(totM / max(1e-18, avgMass), 0.32);
  let newType = select(select(mI.x, 1.0, totM > avgMass * 4.0), 3.0, anyBH);
  let newSize = select(clamp(1.45 * sizeScale, mI.w, 4.2), clamp(2.4 * sizeScale, 4.6, 6.4), anyBH);
  meta[i] = vec4<f32>(newType, 1.0, 1.0, newSize);

  let fSlot = atomicAdd(&mergeCounters[1], 1u) & 63u;
  let flashScale = clamp(pow(totM / max(1e-18, avgMass), 0.25), 0.9, 2.8);
  mergeFlashes[fSlot * 2u] = vec4<f32>(totPos * invM, u.realTimeSec);
  mergeFlashes[fSlot * 2u + 1u] = vec4<f32>(flashScale, select(0.0, 1.0, anyBH), 0.0, 0.0);
}
`,Qp=`
${yt}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> meta: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> mergeParent: array<u32>;
@group(0) @binding(5) var<storage, read_write> mergeCounters: array<atomic<u32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  let pm = posMass[i];
  if (pm.w <= 0.0) { return; }
  if (mergeParent[i] != i) {
    posMass[i] = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    velRho[i] = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    meta[i] = vec4<f32>(255.0, 0.0, 0.0, 0.0);
    atomicAdd(&mergeCounters[0], 1u);
  }
}
`,Wi=`
struct RenderUniforms {
  viewProj: mat4x4<f32>,
  forwardDir: vec4<f32>,
  viewport: vec4<f32>,
  optics: vec4<f32>,
  trailParams: vec4<f32>,
  massParams: vec4<f32>,
  flags: vec4<u32>,
  trailInfo: vec4<u32>,
  selInfo: vec4<u32>,
  selParams: vec4<f32>,
};
`,Zp=`
${Wi}

struct BgStar {
  posSize: vec4<f32>,
  colorPad: vec4<f32>,
};

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> bgStars: array<BgStar>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) quadUv: vec2<f32>,
};

const QUAD_CORNERS = array<vec2<f32>, 6>(
  vec2<f32>(-1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, 1.0)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  var out: VSOut;
  let star = bgStars[iid];
  let corner = QUAD_CORNERS[vid];
  let worldScale = ru.forwardDir.w;

  var clip = ru.viewProj * vec4<f32>(star.posSize.xyz * worldScale, 1.0);
  if (clip.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec3<f32>(0.0);
    out.quadUv = corner;
    return out;
  }

  let px = star.posSize.w * ru.viewport.z;
  clip.x += corner.x * (px / ru.viewport.x) * clip.w;
  clip.y += corner.y * (px / ru.viewport.y) * clip.w;

  out.pos = clip;
  out.color = star.colorPad.rgb;
  out.quadUv = corner;
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  let r2 = dot(in.quadUv, in.quadUv);
  if (r2 > 1.0) { discard; }
  let alpha = exp(-r2 * 5.0);
  return vec4<f32>(in.color * alpha, alpha);
}
`,Jp=`
${Wi}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> gridVerts: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) alpha: f32,
};

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> VSOut {
  var out: VSOut;
  let v = gridVerts[vid];
  out.pos = ru.viewProj * vec4<f32>(v.xyz, 1.0);
  out.alpha = v.w;
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  return vec4<f32>(0.28, 0.56, 0.88, in.alpha);
}
`,e0=`
${Wi}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> meta: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> trailIndices: array<u32>;
@group(0) @binding(4) var<storage, read> trailPos: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> selectedTrailPos: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec4<f32>,
};

const STELLAR_PAL = array<vec3<f32>, 5>(
  vec3<f32>(0.68, 0.86, 1.38),
  vec3<f32>(1.32, 0.96, 0.56),
  vec3<f32>(1.26, 0.62, 0.42),
  vec3<f32>(0.74, 1.08, 1.32),
  vec3<f32>(1.18, 0.82, 1.24)
);

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> VSOut {
  var out: VSOut;
  let samples = ru.trailInfo.x;
  let oldestSlot = ru.trailInfo.y;
  let trailLen = ru.trailInfo.w;

  if (samples == 0u) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  let segIdx = vid >> 1u;
  let isEnd = (vid & 1u) == 1u;
  let b = segIdx / samples;
  let s = segIdx % samples;

  let bodyIdx = trailIndices[b];
  let selIdx = ru.selInfo.x;
  let hasSelected = selIdx < ru.flags.x;
  if (hasSelected && bodyIdx == selIdx) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }
  if (s + 1u >= samples && posMass[bodyIdx].w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  let now = ru.trailParams.x;
  let trailDur = ru.trailParams.y;
  let baseAlpha = ru.trailParams.z;
  let invDur = 1.0 / max(1e-9, trailDur);
  let followSince = ru.selParams.x;

  var p0: vec4<f32>;
  var p1: vec4<f32>;
  var sp0 = vec4<f32>(0.0);
  var sp1 = vec4<f32>(0.0);

  if (s + 1u < samples) {
    let idx0 = (oldestSlot + s) % trailLen;
    let idx1 = (oldestSlot + s + 1u) % trailLen;
    p0 = trailPos[b * trailLen + idx0];
    p1 = trailPos[b * trailLen + idx1];
    if (hasSelected) {
      sp0 = selectedTrailPos[idx0];
      sp1 = selectedTrailPos[idx1];
    }
  } else {
    let idx0 = (oldestSlot + s) % trailLen;
    p0 = trailPos[b * trailLen + idx0];
    p1 = vec4<f32>(posMass[bodyIdx].xyz, now);
    if (hasSelected) {
      sp0 = selectedTrailPos[idx0];
    }
    if (now <= p0.w) {
      out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
      out.color = vec4<f32>(0.0);
      return out;
    }
  }

  if (p0.w < -1e8 || p1.w < -1e8) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  if (hasSelected && (p0.w < followSince || sp0.w < -1e8 || (s + 1u < samples && sp1.w < -1e8))) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  let age0 = now - p0.w;
  let age1 = now - p1.w;
  if (age1 >= trailDur) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  var pos0 = p0.xyz;
  var pos1 = p1.xyz;
  if (hasSelected) {
    let selNow = posMass[selIdx].xyz;
    let corotate = ru.selInfo.z != 0u;
    let thetaNow = select(0.0, atan2(selNow.y, selNow.x), corotate && length(selNow.xy) > 1e-5);

    var r0 = pos0.xy - sp0.xy;
    if (corotate) {
      let t0Ang = select(thetaNow, atan2(sp0.y, sp0.x), length(sp0.xy) > 1e-5);
      let d0 = thetaNow - t0Ang;
      let c0 = cos(d0);
      let s0Sin = sin(d0);
      r0 = vec2<f32>(r0.x * c0 - r0.y * s0Sin, r0.x * s0Sin + r0.y * c0);
    }
    pos0 = vec3<f32>(selNow.xy + r0, selNow.z + (pos0.z - sp0.z));

    if (s + 1u < samples) {
      var r1 = pos1.xy - sp1.xy;
      if (corotate) {
        let t1Ang = select(thetaNow, atan2(sp1.y, sp1.x), length(sp1.xy) > 1e-5);
        let d1 = thetaNow - t1Ang;
        let c1 = cos(d1);
        let s1Sin = sin(d1);
        r1 = vec2<f32>(r1.x * c1 - r1.y * s1Sin, r1.x * s1Sin + r1.y * c1);
      }
      pos1 = vec3<f32>(selNow.xy + r1, selNow.z + (pos1.z - sp1.z));
    }
  }

  var xyz0 = pos0;
  var alpha0: f32;
  if (age0 > trailDur) {
    let denom = max(1e-9, age0 - age1);
    let frac = clamp((age0 - trailDur) / denom, 0.0, 1.0);
    xyz0 = mix(xyz0, pos1, frac);
    alpha0 = 0.0;
  } else {
    let u0 = clamp(1.0 - age0 * invDur, 0.0, 1.0);
    alpha0 = u0 * u0 * baseAlpha;
  }

  let u1 = clamp(1.0 - age1 * invDur, 0.0, 1.0);
  let alpha1 = u1 * u1 * baseAlpha;

  var rgb: vec3<f32>;
  if (ru.flags.y != 0u) {
    rgb = STELLAR_PAL[bodyIdx % 5u];
  } else {
    let pType = u32(round(meta[bodyIdx].x));
    if (pType == 1u) {
      rgb = vec3<f32>(1.15, 0.85, 0.45);
    } else if (pType == 2u) {
      rgb = vec3<f32>(0.62, 0.68, 0.96);
    } else {
      rgb = vec3<f32>(0.48, 0.84, 1.24);
    }
  }

  let finalPos = select(xyz0, pos1, isEnd);
  let finalAlpha = select(alpha0, alpha1, isEnd);

  out.pos = ru.viewProj * vec4<f32>(finalPos, 1.0);
  out.color = vec4<f32>(rgb, finalAlpha);
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  if (in.color.a <= 0.001) { discard; }
  return vec4<f32>(in.color.rgb * in.color.a, in.color.a);
}
`,t0=`
${Wi}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> meta: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) alpha: f32,
  @location(2) quadUv: vec2<f32>,
  @location(3) coreBoost: f32,
  @location(4) holeFlag: f32,
};

const QUAD_CORNERS = array<vec2<f32>, 6>(
  vec2<f32>(-1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, 1.0)
);

const STELLAR_PAL = array<vec3<f32>, 5>(
  vec3<f32>(0.68, 0.86, 1.38),
  vec3<f32>(1.32, 0.96, 0.56),
  vec3<f32>(1.26, 0.62, 0.42),
  vec3<f32>(0.74, 1.08, 1.32),
  vec3<f32>(1.18, 0.82, 1.24)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  var out: VSOut;
  let corner = QUAD_CORNERS[vid];
  let pm = posMass[iid];
  let vr = velRho[iid];
  let m = meta[iid];
  if (pm.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec3<f32>(0.0);
    out.alpha = 0.0;
    out.quadUv = corner;
    out.coreBoost = 1.0;
    out.holeFlag = 0.0;
    return out;
  }

  var clip = ru.viewProj * vec4<f32>(pm.xyz, 1.0);
  if (clip.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec3<f32>(0.0);
    out.alpha = 0.0;
    out.quadUv = corner;
    out.coreBoost = 1.0;
    out.holeFlag = 0.0;
    return out;
  }

  let pType = u32(round(m.x));
  let iVal = m.y;
  let bVal = m.z;
  var size = m.w;

  let invRefRho = ru.massParams.z;
  let radiusPhys = ru.massParams.w;
  let densityLog = clamp(log(1.0 + vr.w * invRefRho * 2.5) * 0.2258, 0.0, 1.4);

  let avgMass = ru.trailParams.w;
  let relMass = pm.w / max(1e-18, avgMass);
  let massLumBoost = clamp(pow(relMass, 0.22), 0.78, 1.65);

  let colorMode = u32(round(ru.optics.w));
  let isStellar = ru.flags.y != 0u;
  let isCentral = ru.flags.z != 0u;
  let regimeKind = ru.flags.w;

  var col = vec3<f32>(1.0);

  if (colorMode == 3u) {
    // Mass spectrum mode
    let logMin = ru.massParams.x;
    let invLogSpan = ru.massParams.y;
    let t = select(
      0.5,
      clamp((log(max(1e-18, pm.w)) * 0.43429448 - logMin) * invLogSpan, 0.0, 1.0),
      invLogSpan > 0.0
    );
    if (t < 0.5) {
      let u = t * 2.0;
      col = vec3<f32>(0.52 - 0.1 * u, 0.34 + 0.52 * u, 0.92 + 0.2 * u);
    } else {
      let u = (t - 0.5) * 2.0;
      col = vec3<f32>(0.42 + 1.04 * u, 0.86 + 0.46 * u, 1.12 - 0.44 * u + 0.82 * u * u * u);
    }
    col *= 0.8 + 0.7 * t;
  } else if (colorMode == 0u) {
    // Physical astrophysical coloring
    if (isCentral && iid == 0u) {
      col = vec3<f32>(1.55, 1.28, 0.74);
    } else if (isStellar) {
      col = STELLAR_PAL[iid % 5u] * (1.25 * massLumBoost);
      size *= 1.45;
    } else if (pType == 1u) {
      let coreHeat = clamp(1.0 - length(pm.xyz) / (0.4 * radiusPhys), 0.0, 1.0);
      col = (vec3<f32>(1.0, 0.74, 0.44) + vec3<f32>(0.25, 0.16, 0.22) * coreHeat) * massLumBoost;
      size *= 1.05 + 0.25 * coreHeat;
    } else if (pType == 2u) {
      col = vec3<f32>(0.56, 0.65, 0.88) * massLumBoost;
      size *= 0.72;
    } else {
      let cloudWeight = 1.0 - iVal;
      let armEnergy = clamp(bVal * 1.45 + densityLog * 0.42, 0.0, 1.3);
      let neb = vec3<f32>(0.32 + 0.28 * densityLog, 0.34 + 0.22 * densityLog, 0.76 + 0.3 * densityLog);
      let h2Knot = clamp((bVal - 0.42) * 1.9, 0.0, 0.75);
      let star = vec3<f32>(
        0.56 + 0.38 * iVal + 0.45 * h2Knot + 0.25 * armEnergy,
        0.74 + 0.14 * iVal - 0.18 * h2Knot + 0.26 * armEnergy,
        1.08 - 0.22 * iVal + 0.15 * h2Knot + 0.25 * armEnergy
      );
      let lum = (0.55 + 0.45 * iVal + 0.65 * bVal + 0.2 * densityLog) * massLumBoost;
      col = mix(neb, star, iVal) * lum;
      size *= 0.88 + 0.6 * bVal + 0.3 * cloudWeight;
    }
  } else if (colorMode == 1u) {
    // Doppler line-of-sight radial velocity
    var velToKmS = 977.7922;
    var vNormScale = 260.0;
    if (regimeKind == 0u) {
      velToKmS = 4.74047;
      vNormScale = 25.0;
    } else if (regimeKind == 1u) {
      velToKmS = 0.9777922;
      vNormScale = 12.0;
    }
    let hasSelVel = ru.selInfo.x < ru.flags.x;
    let refVel = select(vec3<f32>(0.0), velRho[ru.selInfo.x].xyz, hasSelVel);
    let vLos = dot(vr.xyz - refVel, ru.forwardDir.xyz) * velToKmS;
    let norm = clamp(vLos / vNormScale, -1.0, 1.0);
    if (norm < 0.0) {
      let t = -norm;
      col = vec3<f32>(0.88 - 0.64 * t, 0.92 - 0.26 * t, 0.96 + 0.34 * t);
    } else {
      let t = norm;
      col = vec3<f32>(0.9 + 0.45 * t, 0.88 - 0.55 * t, 0.85 - 0.68 * t);
    }
    col *= select(0.72 + 0.4 * densityLog, 1.25, isStellar);
  } else if (colorMode == 2u) {
    // Density heatmap
    let d = clamp(densityLog * 0.88, 0.0, 1.0);
    if (d < 0.35) {
      let t = d / 0.35;
      col = vec3<f32>(0.16 + 0.56 * t, 0.12 + 0.1 * t, 0.52 + 0.38 * t);
    } else if (d < 0.72) {
      let t = (d - 0.35) / 0.37;
      col = vec3<f32>(0.72 + 0.45 * t, 0.22 + 0.46 * t, 0.9 - 0.55 * t);
    } else {
      let t = (d - 0.72) / 0.28;
      col = vec3<f32>(1.17 + 0.35 * t, 0.68 + 0.65 * t, 0.35 + 0.95 * t);
    }
    size *= 0.85 + 0.55 * d;
  } else {
    // Population mode
    if (pType == 0u) {
      col = vec3<f32>(0.38, 0.82, 1.18);
    } else if (pType == 1u) {
      col = vec3<f32>(1.15, 0.78, 0.32);
    } else {
      col = vec3<f32>(0.74, 0.52, 1.05);
    }
    col *= select(0.72 + 0.35 * densityLog, 1.2, isStellar);
  }

  let worldScale = ru.forwardDir.w;
  let w = max(clip.w, 0.02 * worldScale);
  let isBH = pType == 3u;
  let minPx = select(1.2, 10.0, isBH);
  let effSize = select(size, max(4.4, size), isBH);
  let px = clamp(
    (effSize * ru.viewport.w * ru.optics.x * ru.viewport.y * worldScale) / (w * 28.0),
    minPx,
    140.0
  );

  clip.x += corner.x * (px / ru.viewport.x) * clip.w;
  clip.y += corner.y * (px / ru.viewport.y) * clip.w;

  out.pos = clip;
  out.color = col;
  out.alpha = clamp(px / 1.4, 0.35, 1.0);
  out.quadUv = corner;
  out.coreBoost = select(1.0, 2.4, ru.selParams.y > 1.0);
  out.holeFlag = select(0.0, 1.0, isBH);
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  let r2 = dot(in.quadUv, in.quadUv);
  if (r2 > 1.0) { discard; }

  if (in.holeFlag > 0.5) {
    let r = sqrt(r2);
    let hollow = smoothstep(0.28, 0.40, r);
    let photonRing = exp(-pow((r - 0.43) / 0.065, 2.0));
    let diskStreak = exp(-pow(in.quadUv.y / 0.14, 2.0)) * exp(-r2 * 2.1) * smoothstep(0.24, 0.46, r);
    let outerHalo = exp(-r2 * 3.8) * smoothstep(0.28, 0.55, r);
    let bhCol =
      vec3<f32>(1.65, 1.02, 0.42) * (photonRing * in.coreBoost * 1.45) +
      vec3<f32>(0.75, 0.92, 1.45) * (diskStreak * 1.25 + outerHalo * 0.55);
    let alpha = clamp((photonRing + diskStreak + outerHalo) * hollow * in.alpha, 0.0, 1.0);
    return vec4<f32>(bhCol * hollow * in.alpha, alpha);
  }

  let core = in.coreBoost * exp(-r2 * 14.5);
  let halo = 0.36 * exp(-r2 * 3.1);
  let intensity = (core + halo) * in.alpha;
  return vec4<f32>(in.color * intensity, intensity);
}
`,r0=`
${Wi}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> mergeFlashes: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) quadUv: vec2<f32>,
  @location(1) progress: f32,
  @location(2) isBH: f32,
  @location(3) coreBoost: f32,
};

const QUAD_CORNERS = array<vec2<f32>, 6>(
  vec2<f32>(-1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, 1.0)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  var out: VSOut;
  let corner = QUAD_CORNERS[vid];
  let infoA = mergeFlashes[iid * 2u];
  let infoB = mergeFlashes[iid * 2u + 1u];
  let age = ru.selParams.z - infoA.w;
  if (infoA.w < -1.0 || age < 0.0 || age >= 0.52) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.quadUv = corner;
    out.progress = 1.0;
    out.isBH = 0.0;
    out.coreBoost = 1.0;
    return out;
  }

  var clip = ru.viewProj * vec4<f32>(infoA.xyz, 1.0);
  if (clip.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.quadUv = corner;
    out.progress = 1.0;
    out.isBH = 0.0;
    out.coreBoost = 1.0;
    return out;
  }

  let progress = clamp(age / 0.52, 0.0, 1.0);
  let worldScale = ru.forwardDir.w;
  let w = max(clip.w, 0.02 * worldScale);
  let basePx =
    (infoB.x * 1.45 * ru.viewport.w * ru.optics.x * ru.viewport.y * worldScale) /
    (w * 28.0);
  let pulse = 1.15 - 0.15 * progress;
  let px = clamp(basePx * pulse, 2.5, 48.0);
  clip.x += corner.x * (px / ru.viewport.x) * clip.w;
  clip.y += corner.y * (px / ru.viewport.y) * clip.w;

  out.pos = clip;
  out.quadUv = corner;
  out.progress = progress;
  out.isBH = infoB.y;
  out.coreBoost = select(1.0, 2.4, ru.selParams.y > 1.0);
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  if (in.progress >= 1.0) { discard; }
  let r2 = dot(in.quadUv, in.quadUv);
  if (r2 > 1.0) { discard; }

  let fade = pow(1.0 - in.progress, 1.5);
  let core = exp(-r2 * 14.5) * 9.5 * fade * in.coreBoost;
  let halo = 0.42 * exp(-r2 * 3.1) * 3.4 * fade * in.coreBoost;

  let col = select(vec3<f32>(1.95, 2.25, 2.75), vec3<f32>(2.35, 1.65, 0.78), in.isBH > 0.5);
  let intensity = core + halo;
  return vec4<f32>(col * intensity, clamp(intensity, 0.0, 1.0));
}
`,Za=`
struct QuadOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> QuadOut {
  var out: QuadOut;
  let x = f32((vid << 1u) & 2u) * 2.0 - 1.0;
  let y = f32(vid & 2u) * 2.0 - 1.0;
  out.pos = vec4<f32>(x, y, 0.0, 1.0);
  out.uv = vec2<f32>(x * 0.5 + 0.5, 0.5 - y * 0.5);
  return out;
}
`,i0=`
${Za}

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uScene: texture_2d<f32>;

@fragment
fn fsMain(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let col = textureSample(uScene, uSampler, uv).rgb;
  let lum = dot(col, vec3<f32>(0.2126, 0.7152, 0.0722));
  let soft = max(0.0, lum - 0.32) / (lum + 0.45);
  return vec4<f32>(col * soft, 1.0);
}
`,n0=`
${Za}

struct BlurParams {
  direction: vec2<f32>,
  _pad: vec2<f32>,
};

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> bp: BlurParams;

@fragment
fn fsMain(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  var sum = textureSample(uTex, uSampler, uv).rgb * 0.227027;
  let off1 = bp.direction * 1.3846153846;
  let off2 = bp.direction * 3.2307692308;

  sum += textureSample(uTex, uSampler, uv + off1).rgb * 0.3162162162;
  sum += textureSample(uTex, uSampler, uv - off1).rgb * 0.3162162162;
  sum += textureSample(uTex, uSampler, uv + off2).rgb * 0.0702702703;
  sum += textureSample(uTex, uSampler, uv - off2).rgb * 0.0702702703;

  return vec4<f32>(sum, 1.0);
}
`,s0=`
${Za}
${Wi}

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uScene: texture_2d<f32>;
@group(0) @binding(2) var uBloom: texture_2d<f32>;
@group(0) @binding(3) var<uniform> ru: RenderUniforms;

fn acesFilmic(x: vec3<f32>) -> vec3<f32> {
  let a = 2.51;
  let b = 0.03;
  let c = 2.43;
  let d = 0.59;
  let e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn fsMain(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let sceneCol = textureSample(uScene, uSampler, uv).rgb;
  let bloomCol = textureSample(uBloom, uSampler, uv).rgb;
  let exposure = ru.optics.y;
  let bloomStrength = ru.optics.z;

  let hdr = sceneCol + bloomCol * bloomStrength;
  let d = uv - vec2<f32>(0.5);
  let vig = 1.0 - dot(d, d) * 0.45;
  let spaceBg = vec3<f32>(0.011, 0.016, 0.036) * vig;

  let linearCol = (hdr + spaceBg) * exposure;
  let hdrMode = ru.selInfo.y;
  if (hdrMode == 1u) {
    // Extended linear shoulder peaking at 6.5x SDR white for Mac XDR / EDR displays
    let peak = 6.5;
    let mappedHdr = (linearCol * (1.0 + linearCol / (peak * peak))) / (1.0 + linearCol * 0.24);
    return vec4<f32>(mappedHdr, 1.0);
  }

  let mapped = acesFilmic(linearCol);
  let outCol = select(pow(mapped, vec3<f32>(1.0 / 2.2)), mapped, hdrMode == 2u);
  return vec4<f32>(outCol, 1.0);
}
`,hi=64,pi=64,mi=32,br=hi*pi*mi,fi=1024,La=2400,Ua=20480,Ns=64,o0={physical:0,doppler:1,density:2,mass:3,population:4},Hc={stellar:0,cluster:1,dwarf:2,galaxy:3},Zt=224,a0=299792.458;function l0(h,i){return ff(hi,pi,mi,h,i)}function Wc(h){const i=[],s=[.5,1,1.5,2],o=96;for(const d of s){const p=h*d,M=d===1?.24:.11;for(let m=0;m<o;m++){const f=m/o*Math.PI*2,c=(m+1)/o*Math.PI*2;i.push(p*Math.cos(f),p*Math.sin(f),0,M,p*Math.cos(c),p*Math.sin(c),0,M)}}const l=h*2;for(let d=0;d<4;d++){const p=d*Math.PI/4,M=Math.cos(p)*l,m=Math.sin(p)*l;i.push(-M,-m,0,.09,M,m,0,.09)}return new Float32Array(i)}class Ja{constructor(i,s,o,l,d,p,M){v(this,"device");v(this,"context");v(this,"canvas");v(this,"presentationFormat");v(this,"hdrDisplayScreen");v(this,"hdrSwapchainActive");v(this,"config");v(this,"regime");v(this,"count",0);v(this,"timeValue",0);v(this,"adaptiveTimestep",!0);v(this,"shortRangeP3M",!0);v(this,"relativisticGR",!0);v(this,"mergersEnabled",!1);v(this,"mergeRadiusKpc",Tr);v(this,"halos",[]);v(this,"mergedCount",0);v(this,"mergeTick",0);v(this,"lastAdaptiveFactor",1);v(this,"totalBaryonMass",10);v(this,"refRho",1e-4);v(this,"initialFlatness",.5);v(this,"initialEnergy",0);v(this,"massSummary",{min:1,max:1,median:1,ratio:1,histogram:new Array(16).fill(0)});v(this,"allocatedParticles",0);v(this,"trailTrackedCount",0);v(this,"trailRingLen",Oi);v(this,"customTrailCursor",0);v(this,"trailHead",0);v(this,"trailSamples",0);v(this,"lastTrailSampleTime",0);v(this,"trailDurationFrac",.035);v(this,"trailDurationPhys",0);v(this,"lastGridRadius",-1);v(this,"gridVertexCount",0);v(this,"selectedBodyIdx",null);v(this,"selectedFollowSince",-1e9);v(this,"localTrailIndices",new Uint32Array(gt));v(this,"trailSpawnTimes",new Float64Array(gt));v(this,"cachedSelectedInfo",null);v(this,"selectedReadbackPending",!1);v(this,"pickPending",!1);v(this,"posMassBuf");v(this,"velRhoBuf");v(this,"accBuf");v(this,"metaBuf");v(this,"p3mNextBuf");v(this,"mergeParentBuf");v(this,"gridMassAtomicBuf");v(this,"fftReBuf");v(this,"fftImBuf");v(this,"rhoGridBuf");v(this,"forceGridBuf");v(this,"greenKBuf");v(this,"p3mHeadBuf");v(this,"mergeCountersBuf");v(this,"mergeCounterStagingBuf");v(this,"trailIndicesBuf");v(this,"trailPosBuf");v(this,"allocatedTrailSlots",An);v(this,"selectedTrailPosBuf");v(this,"bgStarsBuf");v(this,"gridVertsBuf");v(this,"statsGpuBuf");v(this,"statsStagingBuf");v(this,"mergeFlashesBuf");v(this,"pickOutBuf");v(this,"pickStagingBuf");v(this,"selectedReadbackStagingBuf");v(this,"simUniformFwdBuf");v(this,"simUniformInvBuf");v(this,"trailUniformBuf");v(this,"trailBatchUploadBuf");v(this,"copyTrailUniformBuf");v(this,"repackUniformBuf");v(this,"pickUniformBuf");v(this,"renderUniformBuf");v(this,"blurHorizBuf");v(this,"blurVertBuf");v(this,"simUniformArr",new ArrayBuffer(Zt));v(this,"simUniformU32",new Uint32Array(this.simUniformArr));v(this,"simUniformF32",new Float32Array(this.simUniformArr));v(this,"trailBatchArr",new ArrayBuffer(Ns*Zt));v(this,"trailStepSlot",new Int32Array(Ns));v(this,"pickUniformF32",new Float32Array(24));v(this,"renderUniformArr",new ArrayBuffer(208));v(this,"renderUniformF32",new Float32Array(this.renderUniformArr));v(this,"renderUniformU32",new Uint32Array(this.renderUniformArr));v(this,"halfKickPipe");v(this,"directGravPipe");v(this,"directAdaptivePipe");v(this,"pmClearPipe");v(this,"pmDepositPipe");v(this,"pmConvertPipe");v(this,"pmFftZPipe");v(this,"pmFftYPipe");v(this,"pmFftXPipe");v(this,"pmPoissonPipe");v(this,"pmGradPipe");v(this,"pmGatherPipe");v(this,"p3mClearPipe");v(this,"p3mBuildHashPipe");v(this,"p3mShortRangePipe");v(this,"mergeHashBuildPipe");v(this,"mergeFindPartnerPipe");v(this,"mergeResolveRootPipe");v(this,"mergeApplyRootsPipe");v(this,"mergeClearAbsorbedPipe");v(this,"secondKickPipe");v(this,"recordTrailsPipe");v(this,"copySelectedTrailPipe");v(this,"repackTrailPipe");v(this,"pickStarPipe");v(this,"sampleStatsPipe");v(this,"linearSampler");v(this,"bgRenderPipe");v(this,"gridRenderPipe");v(this,"trailRenderPipe");v(this,"galaxyRenderPipe");v(this,"flashRenderPipe");v(this,"brightPipe");v(this,"blurPipe");v(this,"compositePipe");v(this,"halfKickBG");v(this,"directGravBG");v(this,"directAdaptiveBG");v(this,"pmClearBG");v(this,"pmDepositBG");v(this,"pmConvertBG");v(this,"pmFftFwdBG");v(this,"pmFftInvBG");v(this,"pmPoissonBG");v(this,"pmGradBG");v(this,"pmGatherBG");v(this,"p3mClearBG");v(this,"p3mBuildHashBG");v(this,"p3mShortRangeBG");v(this,"mergeHashBuildBG");v(this,"mergeFindPartnerBG");v(this,"mergeResolveRootBG");v(this,"mergeApplyRootsBG");v(this,"mergeClearAbsorbedBG");v(this,"secondKickBG");v(this,"recordTrailsBG");v(this,"copySelectedTrailBG");v(this,"pickStarBG");v(this,"sampleStatsBG");v(this,"bgRenderBG");v(this,"gridRenderBG");v(this,"trailRenderBG");v(this,"galaxyRenderBG");v(this,"flashRenderBG");v(this,"brightBG");v(this,"blurHFromABG");v(this,"blurVFromBBG");v(this,"compositeBG");v(this,"sceneTex",null);v(this,"bloomATex",null);v(this,"bloomBTex",null);v(this,"sceneView",null);v(this,"bloomAView",null);v(this,"bloomBView",null);v(this,"width",0);v(this,"height",0);v(this,"dpr",1);v(this,"statsReadbackPending",!1);v(this,"cachedStats");v(this,"disposed",!1);this.device=i,this.context=s,this.canvas=o,this.presentationFormat=l,this.hdrDisplayScreen=p,this.hdrSwapchainActive=M,this.config={...d},this.regime=gi(this.config),this.gridMassAtomicBuf=i.createBuffer({size:br*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.fftReBuf=i.createBuffer({size:br*4,usage:GPUBufferUsage.STORAGE}),this.fftImBuf=i.createBuffer({size:br*4,usage:GPUBufferUsage.STORAGE}),this.rhoGridBuf=i.createBuffer({size:br*4,usage:GPUBufferUsage.STORAGE}),this.forceGridBuf=i.createBuffer({size:br*16,usage:GPUBufferUsage.STORAGE}),this.greenKBuf=i.createBuffer({size:br*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.p3mHeadBuf=i.createBuffer({size:br*4,usage:GPUBufferUsage.STORAGE}),this.mergeCountersBuf=i.createBuffer({size:8,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.mergeCounterStagingBuf=i.createBuffer({size:8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.trailIndicesBuf=i.createBuffer({size:gt*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.trailPosBuf=i.createBuffer({size:An*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.selectedTrailPosBuf=i.createBuffer({size:pf*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.statsGpuBuf=i.createBuffer({size:fi*32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),this.statsStagingBuf=i.createBuffer({size:fi*32,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.mergeFlashesBuf=i.createBuffer({size:2048,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.pickOutBuf=i.createBuffer({size:Ua*8,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),this.pickStagingBuf=i.createBuffer({size:Ua*8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.selectedReadbackStagingBuf=i.createBuffer({size:32,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});const m=new Float32Array(La*8),f=Hi(1337);for(let B=0;B<La;B++){const P=B*8,b=f()*Math.PI*2,A=2*f()-1,C=Math.sqrt(Math.max(0,1-A*A)),y=760+f()*140;m[P]=y*C*Math.cos(b),m[P+1]=y*C*Math.sin(b),m[P+2]=y*A,m[P+3]=1+1.8*Math.pow(f(),3);const T=f(),F=.25+.65*Math.pow(f(),2.2);m[P+4]=F*(.78+.32*T),m[P+5]=F*(.82+.12*T),m[P+6]=F*(1.05-.35*T),m[P+7]=1}this.bgStarsBuf=i.createBuffer({size:m.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i.queue.writeBuffer(this.bgStarsBuf,0,m);const c=Wc(this.regime.radiusPhys);this.lastGridRadius=this.regime.radiusPhys,this.gridVertexCount=c.length/4,this.gridVertsBuf=i.createBuffer({size:c.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i.queue.writeBuffer(this.gridVertsBuf,0,c),this.simUniformFwdBuf=i.createBuffer({size:Zt,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.simUniformInvBuf=i.createBuffer({size:Zt,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.trailUniformBuf=i.createBuffer({size:Zt,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.trailBatchUploadBuf=i.createBuffer({size:Ns*Zt,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.copyTrailUniformBuf=i.createBuffer({size:Zt,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.repackUniformBuf=i.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.pickUniformBuf=i.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.renderUniformBuf=i.createBuffer({size:208,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.blurHorizBuf=i.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.blurVertBuf=i.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});const S=B=>i.createComputePipeline({layout:"auto",compute:{module:i.createShaderModule({code:B}),entryPoint:"main"}});this.halfKickPipe=S(bp),this.directGravPipe=S(kp),this.directAdaptivePipe=S(Lp),this.pmClearPipe=S(Cp),this.pmDepositPipe=S(Tp),this.pmConvertPipe=S(zp),this.pmFftZPipe=S(Fp),this.pmFftYPipe=S(Ap),this.pmFftXPipe=S(Ep),this.pmPoissonPipe=S(_p),this.pmGradPipe=S(Dp),this.pmGatherPipe=S(Ip),this.p3mClearPipe=S(Hp),this.p3mBuildHashPipe=S(Wp),this.p3mShortRangePipe=S(qp),this.mergeHashBuildPipe=S($p),this.mergeFindPartnerPipe=S(Yp),this.mergeResolveRootPipe=S(Xp),this.mergeApplyRootsPipe=S(Kp),this.mergeClearAbsorbedPipe=S(Qp),this.secondKickPipe=S(Gp),this.recordTrailsPipe=S(Up),this.copySelectedTrailPipe=S(jp),this.repackTrailPipe=S(Op),this.pickStarPipe=S(Np),this.sampleStatsPipe=S(Vp),this.linearSampler=i.createSampler({magFilter:"linear",minFilter:"linear"});const g={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one",operation:"add"}},w=(B,P="triangle-list")=>{const b=i.createShaderModule({code:B});return i.createRenderPipeline({layout:"auto",vertex:{module:b,entryPoint:"vsMain"},fragment:{module:b,entryPoint:"fsMain",targets:[{format:"rgba16float",blend:g}]},primitive:{topology:P}})},R=(B,P)=>{const b=i.createShaderModule({code:B});return i.createRenderPipeline({layout:"auto",vertex:{module:b,entryPoint:"vsMain"},fragment:{module:b,entryPoint:"fsMain",targets:[{format:P}]},primitive:{topology:"triangle-list"}})};this.bgRenderPipe=w(Zp),this.gridRenderPipe=w(Jp,"line-list"),this.trailRenderPipe=w(e0,"line-list"),this.galaxyRenderPipe=w(t0),this.flashRenderPipe=w(r0),this.brightPipe=R(i0,"rgba16float"),this.blurPipe=R(n0,"rgba16float"),this.compositePipe=R(s0,this.presentationFormat),this.cachedStats={timeValue:0,timeUnit:this.regime.timeUnit,baseDt:this.regime.dtPhys,maxTrailDuration:this.regime.maxTrailDuration,epochDuration:this.regime.epochDuration,phase:"Protogalactic Cloud",fps:60,starCount:this.config.starCount,particleCount:this.regime.effectiveBodies,starsPerBody:this.config.starCount/this.regime.effectiveBodies,solverMode:this.regime.solverMode,backend:"webgpu",adaptiveFactor:1,regimeKind:this.regime.kind,lengthUnit:this.regime.lengthUnit,diskFlatness:.45,halfMassRadius:18,peakRotationKmS:120,angularMomentumZ:0,massMin:1,massMax:12,massMedian:1.5,massRatioActual:12,massHistogram:new Array(16).fill(0),rotationCurve:new Array(16).fill(0),rotationCurveKeplerian:new Array(16).fill(0),virialRatio:1,totalEnergy:0,energyDriftPct:0,mergedCount:0},this.allocateParticleBuffers(Math.max(this.regime.effectiveBodies,5e4)),this.rebuildFixedBindGroups(),this.reset(this.config)}static async create(i,s,o){var l,d;if(typeof navigator>"u"||!navigator.gpu)return null;try{const p=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!p||o!=null&&o())return null;const M=await p.requestDevice();if(o!=null&&o())return M.destroy(),null;const m=typeof window<"u"&&((d=(l=window.matchMedia)==null?void 0:l.call(window,"(dynamic-range: high)"))==null?void 0:d.matches)===!0;let f=navigator.gpu.getPreferredCanvasFormat(),c=!1;if(m&&typeof document<"u")try{const B=document.createElement("canvas").getContext("webgpu");B&&(M.pushErrorScope("validation"),B.configure({device:M,format:"rgba16float",alphaMode:"opaque",toneMapping:{mode:"extended"}}),await M.popErrorScope()||(f="rgba16float",c=!0))}catch{try{await M.popErrorScope()}catch{}}M.pushErrorScope("validation");const S=new Ja(M,null,i,f,s,m,c),g=await M.popErrorScope();if(g||o!=null&&o())return g&&console.warn("WebGPU validation error, falling back to WebGL2:",g.message),S.dispose(),null;const w=i.getContext("webgpu");return w?(c?w.configure({device:M,format:f,alphaMode:"opaque",toneMapping:{mode:"extended"}}):w.configure({device:M,format:f,alphaMode:"opaque"}),S.context=w,S):(S.dispose(),null)}catch{return null}}allocateParticleBuffers(i){var l,d,p,M,m,f;if(i<=this.allocatedParticles)return;(l=this.posMassBuf)==null||l.destroy(),(d=this.velRhoBuf)==null||d.destroy(),(p=this.accBuf)==null||p.destroy(),(M=this.metaBuf)==null||M.destroy(),(m=this.p3mNextBuf)==null||m.destroy(),(f=this.mergeParentBuf)==null||f.destroy();const s=i*16,o=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC;this.posMassBuf=this.device.createBuffer({size:s,usage:o}),this.velRhoBuf=this.device.createBuffer({size:s,usage:o}),this.accBuf=this.device.createBuffer({size:s,usage:o}),this.metaBuf=this.device.createBuffer({size:s,usage:o}),this.p3mNextBuf=this.device.createBuffer({size:i*4,usage:GPUBufferUsage.STORAGE}),this.mergeParentBuf=this.device.createBuffer({size:i*4,usage:GPUBufferUsage.STORAGE}),this.allocatedParticles=i,this.rebuildParticleBindGroups()}growParticleBuffers(i){const s=Math.max(i,this.allocatedParticles+256),o=s*16,l=this.count*16,d=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,p=this.posMassBuf,M=this.velRhoBuf,m=this.accBuf,f=this.metaBuf,c=this.p3mNextBuf,S=this.mergeParentBuf;if(this.posMassBuf=this.device.createBuffer({size:o,usage:d}),this.velRhoBuf=this.device.createBuffer({size:o,usage:d}),this.accBuf=this.device.createBuffer({size:o,usage:d}),this.metaBuf=this.device.createBuffer({size:o,usage:d}),this.p3mNextBuf=this.device.createBuffer({size:s*4,usage:GPUBufferUsage.STORAGE}),this.mergeParentBuf=this.device.createBuffer({size:s*4,usage:GPUBufferUsage.STORAGE}),l>0){const g=this.device.createCommandEncoder();g.copyBufferToBuffer(p,0,this.posMassBuf,0,l),g.copyBufferToBuffer(M,0,this.velRhoBuf,0,l),g.copyBufferToBuffer(m,0,this.accBuf,0,l),g.copyBufferToBuffer(f,0,this.metaBuf,0,l),this.device.queue.submit([g.finish()])}p.destroy(),M.destroy(),m.destroy(),f.destroy(),c.destroy(),S.destroy(),this.allocatedParticles=s,this.rebuildParticleBindGroups()}rebuildFixedBindGroups(){const i=this.device;this.pmClearBG=i.createBindGroup({layout:this.pmClearPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.gridMassAtomicBuf}}]}),this.pmConvertBG=i.createBindGroup({layout:this.pmConvertPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.gridMassAtomicBuf}},{binding:2,resource:{buffer:this.fftReBuf}},{binding:3,resource:{buffer:this.fftImBuf}},{binding:4,resource:{buffer:this.rhoGridBuf}}]}),this.pmFftFwdBG=i.createBindGroup({layout:this.pmFftZPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.fftReBuf}},{binding:2,resource:{buffer:this.fftImBuf}}]}),this.pmFftInvBG=i.createBindGroup({layout:this.pmFftZPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformInvBuf}},{binding:1,resource:{buffer:this.fftReBuf}},{binding:2,resource:{buffer:this.fftImBuf}}]}),this.pmPoissonBG=i.createBindGroup({layout:this.pmPoissonPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.fftReBuf}},{binding:1,resource:{buffer:this.fftImBuf}},{binding:2,resource:{buffer:this.greenKBuf}}]}),this.pmGradBG=i.createBindGroup({layout:this.pmGradPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.fftReBuf}},{binding:2,resource:{buffer:this.rhoGridBuf}},{binding:3,resource:{buffer:this.forceGridBuf}}]}),this.bgRenderBG=i.createBindGroup({layout:this.bgRenderPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.renderUniformBuf}},{binding:1,resource:{buffer:this.bgStarsBuf}}]}),this.gridRenderBG=i.createBindGroup({layout:this.gridRenderPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.renderUniformBuf}},{binding:1,resource:{buffer:this.gridVertsBuf}}]}),this.copySelectedTrailBG=i.createBindGroup({layout:this.copySelectedTrailPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.copyTrailUniformBuf}},{binding:1,resource:{buffer:this.trailPosBuf}},{binding:2,resource:{buffer:this.selectedTrailPosBuf}}]}),this.p3mClearBG=i.createBindGroup({layout:this.p3mClearPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.p3mHeadBuf}}]}),this.flashRenderBG=i.createBindGroup({layout:this.flashRenderPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.renderUniformBuf}},{binding:1,resource:{buffer:this.mergeFlashesBuf}}]})}rebuildParticleBindGroups(){const i=this.device;this.halfKickBG=i.createBindGroup({layout:this.halfKickPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.accBuf}}]}),this.directGravBG=i.createBindGroup({layout:this.directGravPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.accBuf}}]}),this.directAdaptiveBG=i.createBindGroup({layout:this.directAdaptivePipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.accBuf}}]}),this.pmDepositBG=i.createBindGroup({layout:this.pmDepositPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.gridMassAtomicBuf}}]}),this.pmGatherBG=i.createBindGroup({layout:this.pmGatherPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.accBuf}},{binding:4,resource:{buffer:this.forceGridBuf}}]}),this.p3mBuildHashBG=i.createBindGroup({layout:this.p3mBuildHashPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.p3mHeadBuf}},{binding:3,resource:{buffer:this.p3mNextBuf}}]}),this.p3mShortRangeBG=i.createBindGroup({layout:this.p3mShortRangePipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.p3mHeadBuf}},{binding:3,resource:{buffer:this.p3mNextBuf}},{binding:4,resource:{buffer:this.accBuf}}]}),this.mergeHashBuildBG=i.createBindGroup({layout:this.mergeHashBuildPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.p3mHeadBuf}},{binding:3,resource:{buffer:this.p3mNextBuf}},{binding:4,resource:{buffer:this.mergeParentBuf}}]}),this.mergeFindPartnerBG=i.createBindGroup({layout:this.mergeFindPartnerPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.metaBuf}},{binding:3,resource:{buffer:this.p3mHeadBuf}},{binding:4,resource:{buffer:this.p3mNextBuf}},{binding:5,resource:{buffer:this.mergeParentBuf}},{binding:6,resource:{buffer:this.velRhoBuf}}]}),this.mergeResolveRootBG=i.createBindGroup({layout:this.mergeResolveRootPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.mergeParentBuf}}]}),this.mergeApplyRootsBG=i.createBindGroup({layout:this.mergeApplyRootsPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.metaBuf}},{binding:4,resource:{buffer:this.p3mHeadBuf}},{binding:5,resource:{buffer:this.p3mNextBuf}},{binding:6,resource:{buffer:this.mergeParentBuf}},{binding:7,resource:{buffer:this.mergeCountersBuf}},{binding:8,resource:{buffer:this.mergeFlashesBuf}}]}),this.mergeClearAbsorbedBG=i.createBindGroup({layout:this.mergeClearAbsorbedPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.metaBuf}},{binding:4,resource:{buffer:this.mergeParentBuf}},{binding:5,resource:{buffer:this.mergeCountersBuf}}]}),this.secondKickBG=i.createBindGroup({layout:this.secondKickPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.accBuf}},{binding:4,resource:{buffer:this.metaBuf}},{binding:5,resource:{buffer:this.forceGridBuf}}]}),this.recordTrailsBG=i.createBindGroup({layout:this.recordTrailsPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.trailUniformBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.trailIndicesBuf}},{binding:3,resource:{buffer:this.trailPosBuf}},{binding:4,resource:{buffer:this.selectedTrailPosBuf}}]}),this.pickStarBG=i.createBindGroup({layout:this.pickStarPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.pickUniformBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.metaBuf}},{binding:3,resource:{buffer:this.pickOutBuf}}]}),this.sampleStatsBG=i.createBindGroup({layout:this.sampleStatsPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.simUniformFwdBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.statsGpuBuf}}]}),this.trailRenderBG=i.createBindGroup({layout:this.trailRenderPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.renderUniformBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.metaBuf}},{binding:3,resource:{buffer:this.trailIndicesBuf}},{binding:4,resource:{buffer:this.trailPosBuf}},{binding:5,resource:{buffer:this.selectedTrailPosBuf}}]}),this.galaxyRenderBG=i.createBindGroup({layout:this.galaxyRenderPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.renderUniformBuf}},{binding:1,resource:{buffer:this.posMassBuf}},{binding:2,resource:{buffer:this.velRhoBuf}},{binding:3,resource:{buffer:this.metaBuf}}]})}packSimUniforms(i,s,o,l,d,p,M=0){const m=new Uint32Array(i,s,Zt/4),f=new Float32Array(i,s,Zt/4),c=this.regime.radiusPhys,S=2.4*c,g=2.4*c,w=1.6*c,R=2*S/hi,B=2*g/pi,P=2*w/mi,b=2e9/Math.max(1e-12,this.totalBaryonMass),A=this.count<=10?1e-5:this.regime.kind==="stellar"?.015:.035;m[0]=this.count,m[1]=this.config.massDistribution==="central-dominant"?1:0,m[2]=Hc[this.regime.kind],m[3]=d,m[4]=this.trailTrackedCount,m[5]=fi,f[6]=l,f[7]=o,f[8]=this.regime.G,f[9]=c,f[10]=this.totalBaryonMass,f[11]=S,f[12]=g,f[13]=w,f[14]=1/R,f[15]=1/B,f[16]=1/P,f[17]=1/(R*B*P),f[18]=b,f[19]=1/b,f[20]=this.regime.dmWeight,f[21]=this.config.darkMatterRatio,f[22]=this.regime.coreAnchorWeight,f[23]=this.regime.coolingWeight,f[24]=this.config.gasCooling,f[25]=115/Math.max(1e-6,this.regime.tDyn),f[26]=1/Math.max(1e-12,this.refRho),f[27]=(A*c)**2;const C=.08*(c/Math.max(1e-6,this.regime.tDyn));f[28]=p,m[29]=this.adaptiveTimestep?1:0,f[30]=C*C,m[31]=this.regime.solverMode==="pm"?1:0,m[32]=this.selectedBodyIdx!==null&&this.selectedBodyIdx>=0&&this.selectedBodyIdx<this.count?this.selectedBodyIdx:4294967295,m[33]=M,m[34]=this.trailRingLen,f[35]=this.mergersEnabled?Math.max(1e-9,Zc(this.mergeRadiusKpc,this.regime.lengthUnit)):0,f[36]=typeof performance<"u"?performance.now()*.001:0;const y=a0/Math.max(1e-9,this.regime.velToKmS);m[37]=this.relativisticGR?1:0,f[38]=1/(y*y),m[39]=Math.min(2,this.halos.length);const T=this.halos[0];T?(f[40]=T.x,f[41]=T.y,f[42]=T.z,f[43]=T.mass,f[44]=T.coreMass,f[45]=T.scaleRadius,f[46]=T.epsDm,f[47]=T.epsCore):f.fill(0,40,48);const F=this.halos[1];F?(f[48]=F.x,f[49]=F.y,f[50]=F.z,f[51]=F.mass,f[52]=F.coreMass,f[53]=F.scaleRadius,f[54]=F.epsDm,f[55]=F.epsCore):f.fill(0,48,56)}initLiveHalos(i){this.halos=[];const s=this.regime.dmWeight,o=this.regime.coreAnchorWeight;if(s<=0&&o<=0)return;const l=this.regime.radiusPhys,d=s*this.config.darkMatterRatio*this.totalBaryonMass,p=o*.025*this.totalBaryonMass;if(d<=0&&p<=0)return;const M=.25*(l/32),m=1.2*(l/32);if(i&&i.length>0)for(const f of i.slice(0,2))this.halos.push({x:f.x,y:f.y,z:f.z,vx:f.vx,vy:f.vy,vz:f.vz,ax:0,ay:0,az:0,mass:d*f.massFrac,coreMass:p*f.massFrac,scaleRadius:f.scaleRadius,epsDm:M,epsCore:m});else this.halos.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,mass:d,coreMass:p,scaleRadius:.72*l,epsDm:M,epsCore:m})}stepLiveHalos(i){if(this.halos.length<2||i<=0)return;const s=this.regime.G,o=this.halos[0],l=this.halos[1],d=o.mass+o.coreMass,p=l.mass+l.coreMass,M=.45*(o.scaleRadius+l.scaleRadius),m=M*M,f=4,c=i/f,S=.5*c;for(let g=0;g<f;g++){let w=l.x-o.x,R=l.y-o.y,B=l.z-o.z,P=w*w+R*R+B*B+m,b=s/(P*Math.sqrt(P));o.vx+=S*p*w*b,o.vy+=S*p*R*b,o.vz+=S*p*B*b,l.vx-=S*d*w*b,l.vy-=S*d*R*b,l.vz-=S*d*B*b,o.x+=c*o.vx,o.y+=c*o.vy,o.z+=c*o.vz,l.x+=c*l.vx,l.y+=c*l.vy,l.z+=c*l.vz,w=l.x-o.x,R=l.y-o.y,B=l.z-o.z,P=w*w+R*R+B*B+m,b=s/(P*Math.sqrt(P)),o.vx+=S*p*w*b,o.vy+=S*p*R*b,o.vz+=S*p*B*b,l.vx-=S*d*w*b,l.vy-=S*d*R*b,l.vz-=S*d*B*b}}setTrailDurationFrac(i){if(this.trailDurationFrac=Math.min(1,Math.max(2e-4,i)),this.trailDurationPhys=this.trailDurationFrac*this.regime.maxTrailDuration,this.disposed)return;const s=Ni(this.trailTrackedCount,this.trailDurationFrac);s!==this.trailRingLen&&this.repackTrailRing(s,this.trailTrackedCount)}repackTrailRing(i,s){const o=this.trailRingLen,l=Math.min(this.trailSamples,i),d=(this.trailHead-l+o)%o,p=Math.max(1,s,this.trailTrackedCount),M=Math.max(this.allocatedTrailSlots,p*i),m=this.device.createBuffer({size:M*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});if(l>0&&s>0){this.device.queue.writeBuffer(this.repackUniformBuf,0,new Uint32Array([o,i,d,l,s,0,0,0]));const c=this.device.createBindGroup({layout:this.repackTrailPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.repackUniformBuf}},{binding:1,resource:{buffer:this.trailPosBuf}},{binding:2,resource:{buffer:m}}]}),S=this.device.createCommandEncoder(),g=S.beginComputePass();g.setPipeline(this.repackTrailPipe),g.setBindGroup(0,c),g.dispatchWorkgroups(Math.ceil(s*l/256)),g.end(),this.device.queue.submit([S.finish()])}const f=this.trailPosBuf;this.trailPosBuf=m,this.allocatedTrailSlots=M,this.trailRingLen=i,this.trailSamples=l,this.trailHead=l%i,f.destroy(),this.rebuildParticleBindGroups()}writeSimUniforms(i,s,o,l=0){this.packSimUniforms(this.simUniformArr,0,i,s,this.trailHead,this.timeValue,l),this.simUniformU32,this.simUniformF32,this.device.queue.writeBuffer(o,0,this.simUniformArr)}encodeGravityPassesInPass(i){if(this.regime.solverMode==="direct")i.setPipeline(this.directGravPipe),i.setBindGroup(0,this.directGravBG),i.dispatchWorkgroups(Math.ceil(this.count/128));else{const s=Math.ceil(br/256),o=Math.ceil(this.count/256);i.setPipeline(this.pmClearPipe),i.setBindGroup(0,this.pmClearBG),i.dispatchWorkgroups(s),i.setPipeline(this.pmDepositPipe),i.setBindGroup(0,this.pmDepositBG),i.dispatchWorkgroups(o),i.setPipeline(this.pmConvertPipe),i.setBindGroup(0,this.pmConvertBG),i.dispatchWorkgroups(s),i.setPipeline(this.pmFftZPipe),i.setBindGroup(0,this.pmFftFwdBG),i.dispatchWorkgroups(hi,pi,1),i.setPipeline(this.pmFftYPipe),i.setBindGroup(0,this.pmFftFwdBG),i.dispatchWorkgroups(hi,mi,1),i.setPipeline(this.pmFftXPipe),i.setBindGroup(0,this.pmFftFwdBG),i.dispatchWorkgroups(pi,mi,1),i.setPipeline(this.pmPoissonPipe),i.setBindGroup(0,this.pmPoissonBG),i.dispatchWorkgroups(s),i.setPipeline(this.pmFftZPipe),i.setBindGroup(0,this.pmFftInvBG),i.dispatchWorkgroups(hi,pi,1),i.setPipeline(this.pmFftYPipe),i.setBindGroup(0,this.pmFftInvBG),i.dispatchWorkgroups(hi,mi,1),i.setPipeline(this.pmFftXPipe),i.setBindGroup(0,this.pmFftInvBG),i.dispatchWorkgroups(pi,mi,1),i.setPipeline(this.pmGradPipe),i.setBindGroup(0,this.pmGradBG),i.dispatchWorkgroups(s),i.setPipeline(this.pmGatherPipe),i.setBindGroup(0,this.pmGatherBG),i.dispatchWorkgroups(o),this.shortRangeP3M&&this.count>1e3&&this.count<=25e3&&(i.setPipeline(this.p3mClearPipe),i.setBindGroup(0,this.p3mClearBG),i.dispatchWorkgroups(Math.ceil(uf/256)),i.setPipeline(this.p3mBuildHashPipe),i.setBindGroup(0,this.p3mBuildHashBG),i.dispatchWorkgroups(o),i.setPipeline(this.p3mShortRangePipe),i.setBindGroup(0,this.p3mShortRangeBG),i.dispatchWorkgroups(o))}}encodeGravityPasses(i){const s=i.beginComputePass();this.encodeGravityPassesInPass(s),s.end()}reset(i){i&&(this.config={...i}),this.regime=gi(this.config),this.count=this.regime.effectiveBodies,this.count>this.allocatedParticles&&this.allocateParticleBuffers(this.count),this.timeValue=0,this.mergedCount=0,this.device.queue.writeBuffer(this.mergeCountersBuf,0,new Uint32Array([0,0]));const s=new Float32Array(512);for(let b=0;b<64;b++)s[b*8+3]=-10;this.device.queue.writeBuffer(this.mergeFlashesBuf,0,s),this.customTrailCursor=0,this.trailHead=0,this.trailSamples=0,this.lastTrailSampleTime=0,this.selectedBodyIdx=null,this.selectedFollowSince=-1e9,this.cachedSelectedInfo=null,this.trailSpawnTimes.fill(-1e9);const o=l0(this.regime.radiusPhys,this.regime.G);if(this.device.queue.writeBuffer(this.greenKBuf,0,o),Math.abs(this.regime.radiusPhys-this.lastGridRadius)>.01){this.lastGridRadius=this.regime.radiusPhys;const b=Wc(this.regime.radiusPhys);this.gridVertexCount=b.length/4,this.gridVertsBuf.destroy(),this.gridVertsBuf=this.device.createBuffer({size:b.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(this.gridVertsBuf,0,b),this.gridRenderBG=this.device.createBindGroup({layout:this.gridRenderPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.renderUniformBuf}},{binding:1,resource:{buffer:this.gridVertsBuf}}]})}const l=rf(this.config,this.regime);this.totalBaryonMass=l.totalBaryonMass,this.refRho=l.refRho,this.initLiveHalos(l.halos),this.massSummary=di(l.mass);const d=this.count,p=new Float32Array(d*4),M=new Float32Array(d*4),m=new Float32Array(d*4);for(let b=0;b<d;b++){const A=b*3,C=b*4;p[C]=l.pos[A],p[C+1]=l.pos[A+1],p[C+2]=l.pos[A+2],p[C+3]=l.mass[b],M[C]=l.vel[A],M[C+1]=l.vel[A+1],M[C+2]=l.vel[A+2],M[C+3]=l.refRho,m[C]=l.type[b],m[C+1]=l.ignition[b],m[C+2]=l.starburst[b],m[C+3]=l.sizeFactor[b]}this.device.queue.writeBuffer(this.posMassBuf,0,p),this.device.queue.writeBuffer(this.velRhoBuf,0,M),this.device.queue.writeBuffer(this.metaBuf,0,m);const f=Math.min(d,gt);this.trailTrackedCount=f;const c=Ni(f,this.trailDurationFrac),S=Math.max(An,f*c);S>this.allocatedTrailSlots&&(this.trailPosBuf.destroy(),this.trailPosBuf=this.device.createBuffer({size:S*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.allocatedTrailSlots=S,this.rebuildParticleBindGroups()),this.trailRingLen=c,this.trailDurationPhys=this.trailDurationFrac*this.regime.maxTrailDuration;const g=new Uint32Array(gt);if(d<=gt)for(let b=0;b<f;b++)g[b]=b;else for(let b=0;b<f;b++)g[b]=Math.min(d-1,Math.floor(b*d/f));this.localTrailIndices.set(g),this.device.queue.writeBuffer(this.trailIndicesBuf,0,g);const w=new Float32Array(this.trailRingLen*4);for(let b=0;b<this.trailRingLen;b++)w[b*4+3]=-1e9;this.device.queue.writeBuffer(this.selectedTrailPosBuf,0,w),this.initialEnergy=0;const R=this.computeStatsFromArrays(p,M,d,60,!0);this.initialFlatness=R.diskFlatness,this.initialEnergy=R.totalEnergy,R.energyDriftPct=0,this.cachedStats=R,this.writeSimUniforms(this.regime.dtPhys,-1,this.simUniformFwdBuf),this.writeSimUniforms(this.regime.dtPhys,1,this.simUniformInvBuf),this.writeSimUniforms(this.regime.dtPhys,-1,this.trailUniformBuf);const B=this.device.createCommandEncoder();this.encodeGravityPasses(B);const P=B.beginComputePass();P.setPipeline(this.recordTrailsPipe),P.setBindGroup(0,this.recordTrailsBG),P.dispatchWorkgroups(1),P.end(),this.device.queue.submit([B.finish()]),this.trailHead=(this.trailHead+1)%this.trailRingLen,this.trailSamples=1}addStar(i,s,o,l,d,p,M=1,m){if(this.disposed)return;const f=Math.max(1,this.count),c=this.totalBaryonMass/f,S=Math.max(.01,M),g=c*S,w=!!(m!=null&&m.isBlackHole);this.count+1>this.allocatedParticles&&this.growParticleBuffers(this.count+256);const R=this.count,B=Math.pow(S,.32),P=w?4.6:this.regime.kind==="stellar"?Math.min(3.6,Math.max(1.5,2.1*B)):Math.min(3.2,Math.max(1.2,1.5*B));if(this.device.queue.writeBuffer(this.posMassBuf,R*16,new Float32Array([i,s,o,g])),this.device.queue.writeBuffer(this.velRhoBuf,R*16,new Float32Array([l,d,p,this.refRho])),this.device.queue.writeBuffer(this.accBuf,R*16,new Float32Array([0,0,0,0])),this.device.queue.writeBuffer(this.metaBuf,R*16,new Float32Array([w?3:S>=8?1:0,1,w?.35:.85,P])),this.count+=1,this.totalBaryonMass+=g,this.regime.effectiveBodies=this.count,this.regime.baryonMass=this.totalBaryonMass,this.config.starCount<=f)this.config.starCount=this.count;else{const F=this.config.starCount/f;this.config.starCount+=Math.max(1,Math.round(F*S))}this.massSummary.min=Math.min(this.massSummary.min,g),this.massSummary.max=Math.max(this.massSummary.max,g),this.massSummary.ratio=this.massSummary.max/Math.max(1e-18,this.massSummary.min);let b;if(this.trailTrackedCount<gt){b=this.trailTrackedCount++;const F=Ni(this.trailTrackedCount,this.trailDurationFrac);(F<this.trailRingLen||this.trailTrackedCount*this.trailRingLen>this.allocatedTrailSlots)&&this.repackTrailRing(F,this.trailTrackedCount-1)}else b=gt-32+this.customTrailCursor++%32;this.localTrailIndices[b]=R,this.trailSpawnTimes[b]=this.timeValue,this.device.queue.writeBuffer(this.trailIndicesBuf,b*4,new Uint32Array([R]));const A=new Float32Array(this.trailRingLen*4);for(let F=0;F<this.trailRingLen;F++){const I=F*4;A[I]=i,A[I+1]=s,A[I+2]=o,A[I+3]=-1e9}this.device.queue.writeBuffer(this.trailPosBuf,b*this.trailRingLen*16,A),this.writeSimUniforms(this.regime.dtPhys,-1,this.simUniformFwdBuf),this.writeSimUniforms(this.regime.dtPhys,1,this.simUniformInvBuf),this.writeSimUniforms(this.regime.dtPhys,-1,this.trailUniformBuf);const C=this.device.createCommandEncoder();this.encodeGravityPasses(C);const y=C.beginComputePass();y.setPipeline(this.recordTrailsPipe),y.setBindGroup(0,this.recordTrailsBG),y.dispatchWorkgroups(1),y.end(),this.device.queue.submit([C.finish()]),this.lastTrailSampleTime=this.timeValue,this.trailHead=(this.trailHead+1)%this.trailRingLen,this.trailSamples<this.trailRingLen&&this.trailSamples++;const T=Math.max(2,Math.round(this.config.starCount));this.cachedStats={...this.cachedStats,starCount:T,particleCount:this.count,starsPerBody:T/this.count,massMin:this.massSummary.min,massMax:this.massSummary.max,massRatioActual:this.massSummary.ratio}}addStarCluster(i,s,o,l,d,p,M=120,m=60){if(this.disposed)return;const f=Math.max(4,Math.round(M)),c=Math.max(1,this.count),g=this.totalBaryonMass/c*Math.max(1,m),w=g/f,R=.08*this.regime.radiusPhys,B=Math.sqrt(this.regime.G*g/Math.max(1e-6,1.4*R)),P=Hi(Math.round(this.timeValue*100)+c^2654435769);this.count+f>this.allocatedParticles&&this.growParticleBuffers(this.count+f+256);const b=new Float32Array(f*4),A=new Float32Array(f*4),C=new Float32Array(f*4),y=new Float32Array(f*4);for(let K=0;K<f;K++){const W=K*4,X=Math.pow(P(),.7),q=R*(.08+.92*X),H=P()*Math.PI*2,D=2*P()-1,V=Math.sqrt(Math.max(0,1-D*D)),_=q*V*Math.cos(H),j=q*V*Math.sin(H),G=q*D;b[W]=i+_,b[W+1]=s+j,b[W+2]=o+G,b[W+3]=w;const k=Math.hypot(_,j),U=.55*B*(q/Math.max(1e-6,R));A[W]=l+(k>1e-6?-j/k*U:0)+(P()-.5)*B,A[W+1]=d+(k>1e-6?_/k*U:0)+(P()-.5)*B,A[W+2]=p+(P()-.5)*B,A[W+3]=this.refRho,y[W]=K===0?1:K%4===0?2:0,y[W+1]=.95,y[W+2]=.75,y[W+3]=K===0?2.1:1.15}const T=this.count;if(this.device.queue.writeBuffer(this.posMassBuf,T*16,b),this.device.queue.writeBuffer(this.velRhoBuf,T*16,A),this.device.queue.writeBuffer(this.accBuf,T*16,C),this.device.queue.writeBuffer(this.metaBuf,T*16,y),this.count+=f,this.totalBaryonMass+=g,this.regime.effectiveBodies=this.count,this.regime.baryonMass=this.totalBaryonMass,this.config.starCount<=c)this.config.starCount=this.count;else{const K=this.config.starCount/c;this.config.starCount+=Math.max(f,Math.round(K*m))}const F=this.trailTrackedCount<gt?this.trailTrackedCount++:gt-32+this.customTrailCursor++%32;this.localTrailIndices[F]=T,this.trailSpawnTimes[F]=this.timeValue,this.device.queue.writeBuffer(this.trailIndicesBuf,F*4,new Uint32Array([T]));const I=new Float32Array(this.trailRingLen*4);for(let K=0;K<this.trailRingLen;K++){const W=K*4;I[W]=i,I[W+1]=s,I[W+2]=o,I[W+3]=-1e9}this.device.queue.writeBuffer(this.trailPosBuf,F*this.trailRingLen*16,I),this.writeSimUniforms(this.regime.dtPhys,-1,this.simUniformFwdBuf),this.writeSimUniforms(this.regime.dtPhys,1,this.simUniformInvBuf),this.writeSimUniforms(this.regime.dtPhys,-1,this.trailUniformBuf);const z=this.device.createCommandEncoder();this.encodeGravityPasses(z);const N=z.beginComputePass();N.setPipeline(this.recordTrailsPipe),N.setBindGroup(0,this.recordTrailsBG),N.dispatchWorkgroups(1),N.end(),this.device.queue.submit([z.finish()]),this.lastTrailSampleTime=this.timeValue,this.trailHead=(this.trailHead+1)%this.trailRingLen,this.trailSamples<this.trailRingLen&&this.trailSamples++;const Y=Math.max(2,Math.round(this.config.starCount));this.cachedStats={...this.cachedStats,starCount:Y,particleCount:this.count,starsPerBody:Y/this.count}}predictTrajectory(i,s,o,l,d,p,M=32){const m=this.regime.G,f=this.regime.radiusPhys,c=this.totalBaryonMass,S=Math.max(.15*f,this.cachedStats.halfMassRadius||.5*f),g=m*this.regime.dmWeight*this.config.darkMatterRatio*c,w=.72*f,R=.25*(f/32),B=(b,A,C)=>{const y=b*b+A*A+C*C,T=Math.sqrt(y+R*R),F=T+S;let I=-(m*c)/(F*F*T);if(g>0){const z=T+w;I+=-g/(z*z*T)}return[b*I,A*I,C*I]},P=this.regime.tDyn*.95/Math.max(1,M);return Ka([i,s,o],[l,d,p],B,P,M)}stepBatch(i,s,o){if(s<=0||this.disposed)return;const l=o??this.trailDurationPhys,d=l>0?l/(this.trailRingLen*.88):0;this.stepLiveHalos(i*s),this.writeSimUniforms(i,-1,this.simUniformFwdBuf),this.writeSimUniforms(i,1,this.simUniformInvBuf);const p=Math.ceil(this.count/256);let M=s;for(;M>0;){const m=Math.min(M,Ns);M-=m;let f=0;for(let w=0;w<m;w++)this.timeValue+=i,this.trailSamples===0||this.timeValue-this.lastTrailSampleTime>=d?(this.packSimUniforms(this.trailBatchArr,f*Zt,i,-1,this.trailHead,this.timeValue),this.trailStepSlot[w]=f++,this.lastTrailSampleTime=this.timeValue,this.trailHead=(this.trailHead+1)%this.trailRingLen,this.trailSamples<this.trailRingLen&&this.trailSamples++):this.trailStepSlot[w]=-1;f>0&&this.device.queue.writeBuffer(this.trailBatchUploadBuf,0,this.trailBatchArr,0,f*Zt);const c=this.device.createCommandEncoder();let S=null;for(let w=0;w<m;w++){S||(S=c.beginComputePass()),this.regime.solverMode==="direct"&&this.count<=64?(S.setPipeline(this.directAdaptivePipe),S.setBindGroup(0,this.directAdaptiveBG),S.dispatchWorkgroups(1)):(S.setPipeline(this.halfKickPipe),S.setBindGroup(0,this.halfKickBG),S.dispatchWorkgroups(p),this.encodeGravityPassesInPass(S),S.setPipeline(this.secondKickPipe),S.setBindGroup(0,this.secondKickBG),S.dispatchWorkgroups(p));const R=this.trailStepSlot[w];if(R>=0){S.end(),S=null,c.copyBufferToBuffer(this.trailBatchUploadBuf,R*Zt,this.trailUniformBuf,0,Zt);const B=c.beginComputePass();B.setPipeline(this.recordTrailsPipe),B.setBindGroup(0,this.recordTrailsBG),B.dispatchWorkgroups(1),B.end()}}if(S&&(S.end(),S=null),this.mergersEnabled&&M===0&&this.count>1&&(this.count<=1e5||this.mergeTick++%2===0)){const w=c.beginComputePass();w.setPipeline(this.p3mClearPipe),w.setBindGroup(0,this.p3mClearBG),w.dispatchWorkgroups(Math.ceil(br/256)),w.setPipeline(this.mergeHashBuildPipe),w.setBindGroup(0,this.mergeHashBuildBG),w.dispatchWorkgroups(p),w.setPipeline(this.mergeFindPartnerPipe),w.setBindGroup(0,this.mergeFindPartnerBG),w.dispatchWorkgroups(p),w.setPipeline(this.mergeResolveRootPipe),w.setBindGroup(0,this.mergeResolveRootBG),w.dispatchWorkgroups(p),w.setPipeline(this.mergeApplyRootsPipe),w.setBindGroup(0,this.mergeApplyRootsBG),w.dispatchWorkgroups(p),w.setPipeline(this.mergeClearAbsorbedPipe),w.setBindGroup(0,this.mergeClearAbsorbedBG),w.dispatchWorkgroups(p),w.end()}this.device.queue.submit([c.finish()])}}resize(){var p,M,m;const i=Math.min(window.devicePixelRatio||1,2),s=Math.max(1,this.canvas.clientWidth),o=Math.max(1,this.canvas.clientHeight),l=Math.max(1,Math.round(s*i)),d=Math.max(1,Math.round(o*i));if(l!==this.width||d!==this.height||i!==this.dpr){this.width=l,this.height=d,this.dpr=i,this.canvas.width=l,this.canvas.height=d,(p=this.sceneTex)==null||p.destroy(),(M=this.bloomATex)==null||M.destroy(),(m=this.bloomBTex)==null||m.destroy();const f=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;this.sceneTex=this.device.createTexture({size:[l,d],format:"rgba16float",usage:f});const c=Math.max(1,l>>2),S=Math.max(1,d>>2);this.bloomATex=this.device.createTexture({size:[c,S],format:"rgba16float",usage:f}),this.bloomBTex=this.device.createTexture({size:[c,S],format:"rgba16float",usage:f}),this.device.queue.writeBuffer(this.blurHorizBuf,0,new Float32Array([1/c,0,0,0])),this.device.queue.writeBuffer(this.blurVertBuf,0,new Float32Array([0,1/S,0,0]));const g=this.sceneTex.createView(),w=this.bloomATex.createView(),R=this.bloomBTex.createView();this.sceneView=g,this.bloomAView=w,this.bloomBView=R,this.brightBG=this.device.createBindGroup({layout:this.brightPipe.getBindGroupLayout(0),entries:[{binding:0,resource:this.linearSampler},{binding:1,resource:g}]}),this.blurHFromABG=this.device.createBindGroup({layout:this.blurPipe.getBindGroupLayout(0),entries:[{binding:0,resource:this.linearSampler},{binding:1,resource:w},{binding:2,resource:{buffer:this.blurHorizBuf}}]}),this.blurVFromBBG=this.device.createBindGroup({layout:this.blurPipe.getBindGroupLayout(0),entries:[{binding:0,resource:this.linearSampler},{binding:1,resource:R},{binding:2,resource:{buffer:this.blurVertBuf}}]}),this.compositeBG=this.device.createBindGroup({layout:this.compositePipe.getBindGroupLayout(0),entries:[{binding:0,resource:this.linearSampler},{binding:1,resource:g},{binding:2,resource:w},{binding:3,resource:{buffer:this.renderUniformBuf}}]})}return{width:this.width,height:this.height,aspect:this.width/this.height}}render(i,s){if(this.disposed)return;(!this.sceneTex||!this.bloomATex||!this.bloomBTex)&&this.resize();const o=this.renderUniformF32,l=this.renderUniformU32,d=Math.max(.02,this.regime.radiusPhys/32),p=this.count<=25?2.2:this.count<=1e3?1.55:Math.min(1.5,Math.max(.55,Math.sqrt(5e4/this.count)));o.set(i.viewProjWebGPU,0),o[16]=i.forwardDir[0],o[17]=i.forwardDir[1],o[18]=i.forwardDir[2],o[19]=d,o[20]=this.width,o[21]=this.height,o[22]=this.dpr,o[23]=s.starSize,o[24]=p,o[25]=s.exposure,o[26]=s.bloomStrength,o[27]=o0[s.colorMode];const M=s.trailDurationFrac*this.regime.maxTrailDuration,m=this.count<=64?.72:.24;o[28]=this.timeValue,o[29]=M,o[30]=m,o[31]=this.totalBaryonMass/this.count;const f=Math.log10(Math.max(1e-18,this.massSummary.min)),c=Math.log10(Math.max(1e-18,this.massSummary.max)),S=c-f>1e-6?1/(c-f):0;o[32]=f,o[33]=S,o[34]=1/Math.max(1e-12,this.refRho),o[35]=this.regime.radiusPhys,l[36]=this.count,l[37]=this.regime.kind==="stellar"?1:0,l[38]=this.config.massDistribution==="central-dominant"?1:0,l[39]=Hc[this.regime.kind];const g=(this.trailHead-this.trailSamples+this.trailRingLen)%this.trailRingLen;l[40]=this.trailSamples,l[41]=g,l[42]=this.trailTrackedCount,l[43]=this.trailRingLen;const w=this.selectedBodyIdx!==null&&this.selectedBodyIdx>=0&&this.selectedBodyIdx<this.count;l[44]=w?this.selectedBodyIdx:4294967295,l[45]=this.hdrSwapchainActive?s.hdrDisplay?1:2:0,l[46]=s.corotatingFrame?1:0,l[47]=0,o[48]=this.selectedFollowSince,o[49]=(this.hdrSwapchainActive||this.hdrDisplayScreen)&&s.hdrDisplay?2.4:1,o[50]=typeof performance<"u"?performance.now()*.001:0,o[51]=0,this.device.queue.writeBuffer(this.renderUniformBuf,0,this.renderUniformArr);const R=this.device.createCommandEncoder(),B=R.beginRenderPass({colorAttachments:[{view:this.sceneView,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});if(B.setPipeline(this.bgRenderPipe),B.setBindGroup(0,this.bgRenderBG),B.draw(6,La),s.showReferenceGrid&&this.gridVertexCount>0&&(B.setPipeline(this.gridRenderPipe),B.setBindGroup(0,this.gridRenderBG),B.draw(this.gridVertexCount)),s.showTrails&&this.trailSamples>0&&this.trailTrackedCount>0&&(B.setPipeline(this.trailRenderPipe),B.setBindGroup(0,this.trailRenderBG),B.draw(this.trailTrackedCount*this.trailSamples*2)),B.setPipeline(this.galaxyRenderPipe),B.setBindGroup(0,this.galaxyRenderBG),B.draw(6,this.count),B.setPipeline(this.flashRenderPipe),B.setBindGroup(0,this.flashRenderBG),B.draw(6,64),B.end(),s.bloomStrength>.001){const A=R.beginRenderPass({colorAttachments:[{view:this.bloomAView,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});A.setPipeline(this.brightPipe),A.setBindGroup(0,this.brightBG),A.draw(3),A.end();for(let C=0;C<2;C++){const y=R.beginRenderPass({colorAttachments:[{view:this.bloomBView,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});y.setPipeline(this.blurPipe),y.setBindGroup(0,this.blurHFromABG),y.draw(3),y.end();const T=R.beginRenderPass({colorAttachments:[{view:this.bloomAView,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});T.setPipeline(this.blurPipe),T.setBindGroup(0,this.blurVFromBBG),T.draw(3),T.end()}}else R.beginRenderPass({colorAttachments:[{view:this.bloomAView,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]}).end();if(!this.context)return;const P=this.context.getCurrentTexture().createView(),b=R.beginRenderPass({colorAttachments:[{view:P,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});b.setPipeline(this.compositePipe),b.setBindGroup(0,this.compositeBG),b.draw(3),b.end(),this.device.queue.submit([R.finish()])}isHdrActive(){return this.hdrSwapchainActive}async pickBodyAtScreen(i,s,o,l,d=22){if(this.disposed||this.pickPending||this.count===0)return null;this.pickPending=!0;try{const p=Math.max(1,o.width),M=Math.max(1,o.height),m=i-o.left,f=s-o.top;this.pickUniformF32.set(l.viewProjWebGPU,0),this.pickUniformF32[16]=p,this.pickUniformF32[17]=M,this.pickUniformF32[18]=m,this.pickUniformF32[19]=f,this.pickUniformF32[20]=d,this.pickUniformF32[21]=this.count,this.pickUniformF32[22]=0,this.pickUniformF32[23]=0,this.device.queue.writeBuffer(this.pickUniformBuf,0,this.pickUniformF32);const c=Math.min(Ua,Math.ceil(this.count/256)),S=this.device.createCommandEncoder(),g=S.beginComputePass();if(g.setPipeline(this.pickStarPipe),g.setBindGroup(0,this.pickStarBG),g.dispatchWorkgroups(c),g.end(),S.copyBufferToBuffer(this.pickOutBuf,0,this.pickStagingBuf,0,c*8),this.device.queue.submit([S.finish()]),await this.pickStagingBuf.mapAsync(GPUMapMode.READ,0,c*8),this.disposed)return this.pickStagingBuf.unmap(),null;const w=new DataView(this.pickStagingBuf.getMappedRange(0,c*8));let R=1e8,B=-1;for(let P=0;P<c;P++){const b=w.getFloat32(P*8,!0),A=w.getUint32(P*8+4,!0);b<R&&A<this.count&&(R=b,B=A)}return this.pickStagingBuf.unmap(),B>=0?B:null}catch{return null}finally{this.pickPending=!1}}selectBody(i){if(this.disposed||i===null||i<0||i>=this.count){this.selectedBodyIdx=null,this.selectedFollowSince=-1e9,this.cachedSelectedInfo=null;return}this.selectedBodyIdx=i,this.cachedSelectedInfo=null;let s=-1;for(let o=0;o<this.trailTrackedCount;o++)if(this.localTrailIndices[o]===i){s=o;break}if(s!==-1){this.selectedFollowSince=this.trailSpawnTimes[s],this.writeSimUniforms(this.regime.dtPhys,-1,this.copyTrailUniformBuf,s);const o=this.device.createCommandEncoder(),l=o.beginComputePass();l.setPipeline(this.copySelectedTrailPipe),l.setBindGroup(0,this.copySelectedTrailBG),l.dispatchWorkgroups(Math.ceil(this.trailRingLen/256)),l.end(),this.device.queue.submit([o.finish()])}else{this.selectedFollowSince=this.timeValue;const o=new Float32Array(this.trailRingLen*4);for(let p=0;p<this.trailRingLen;p++)o[p*4+3]=-1e9;this.device.queue.writeBuffer(this.selectedTrailPosBuf,0,o),this.writeSimUniforms(this.regime.dtPhys,-1,this.trailUniformBuf);const l=this.device.createCommandEncoder(),d=l.beginComputePass();d.setPipeline(this.recordTrailsPipe),d.setBindGroup(0,this.recordTrailsBG),d.dispatchWorkgroups(1),d.end(),this.device.queue.submit([l.finish()]),this.lastTrailSampleTime=this.timeValue,this.trailHead=(this.trailHead+1)%this.trailRingLen,this.trailSamples<this.trailRingLen&&this.trailSamples++}}getSelectedBodyInfo(){var i;return this.selectedBodyIdx===null||((i=this.cachedSelectedInfo)==null?void 0:i.index)!==this.selectedBodyIdx?null:this.cachedSelectedInfo}pollSelectedBody(i){const s=this.selectedBodyIdx;if(this.disposed||this.selectedReadbackPending||s===null||s<0||s>=this.count)return;this.selectedReadbackPending=!0;const o=this.device.createCommandEncoder();o.copyBufferToBuffer(this.posMassBuf,s*16,this.selectedReadbackStagingBuf,0,16),o.copyBufferToBuffer(this.velRhoBuf,s*16,this.selectedReadbackStagingBuf,16,16),this.device.queue.submit([o.finish()]),this.selectedReadbackStagingBuf.mapAsync(GPUMapMode.READ,0,32).then(()=>{if(this.disposed){this.selectedReadbackStagingBuf.unmap();return}const l=new Float32Array(this.selectedReadbackStagingBuf.getMappedRange(0,32)),d=l[0],p=l[1],M=l[2],m=l[3],f=l[4],c=l[5],S=l[6];if(this.selectedReadbackStagingBuf.unmap(),this.selectedReadbackPending=!1,this.selectedBodyIdx===s){const g={index:s,mass:m,speedKmS:Math.hypot(f,c,S)*this.regime.velToKmS,distFromOrigin:Math.hypot(d,p,M),worldPos:[d,p,M],worldVel:[f,c,S]};this.cachedSelectedInfo=g,i==null||i(g)}}).catch(()=>{this.selectedReadbackPending=!1})}getLatestStats(i){return{...this.cachedStats,fps:i,timeValue:this.timeValue,phase:this.classifyPhase(this.cachedStats.diskFlatness)}}pollStats(i,s){if(this.statsReadbackPending||this.disposed)return;this.statsReadbackPending=!0;const o=Math.min(this.count,fi),l=this.device.createCommandEncoder(),d=l.beginComputePass();d.setPipeline(this.sampleStatsPipe),d.setBindGroup(0,this.sampleStatsBG),d.dispatchWorkgroups(Math.ceil(fi/256)),d.end(),l.copyBufferToBuffer(this.statsGpuBuf,0,this.statsStagingBuf,0,fi*32),l.copyBufferToBuffer(this.mergeCountersBuf,0,this.mergeCounterStagingBuf,0,8),this.device.queue.submit([l.finish()]),Promise.all([this.statsStagingBuf.mapAsync(GPUMapMode.READ),this.mergeCounterStagingBuf.mapAsync(GPUMapMode.READ)]).then(()=>{if(this.disposed){this.statsStagingBuf.unmap(),this.mergeCounterStagingBuf.unmap();return}const p=new Float32Array(this.statsStagingBuf.getMappedRange(0,fi*32)),M=new Float32Array(p);this.statsStagingBuf.unmap();const m=new Uint32Array(this.mergeCounterStagingBuf.getMappedRange(0,8));this.mergedCount=m[0],this.mergeCounterStagingBuf.unmap(),this.statsReadbackPending=!1,this.cachedStats=this.computeStatsFromArrays(M,null,o,i,!1),s(this.cachedStats)}).catch(()=>{this.statsReadbackPending=!1})}computeStatsFromArrays(i,s,o,l,d){let p=0,M=0,m=0,f=0,c=0;const S=[],g=Math.max(2,this.regime.radiusPhys*1.4),w=16,R=new Float64Array(w),B=new Int32Array(w),P=new Float64Array(w);let b=0;const A=[],C=[],y=[],T=[],F=Math.max(1,Math.floor(o/160));for(let ae=0;ae<o;ae++){const ue=d?ae*4:ae*8,Se=d?ae*4:ae*8+4,be=d?s:i,Ce=i[ue],Fe=i[ue+1],ke=i[ue+2],Ie=i[ue+3];if(Ie<=0)continue;const Ve=be[Se],ie=be[Se+1],se=be[Se+2],ye=Ce*Ce+Fe*Fe,Pe=Math.sqrt(ye),Me=Math.sqrt(ye+ke*ke);S.push(Me),p+=ke*ke,M+=ye;const xe=Ce*ie-Fe*Ve;m+=Ie*xe,f+=Ie;const he=Math.sqrt(Ve*Ve+ie*ie+se*se);if(he>c&&(c=he),b+=.5*Ie*(Ve*Ve+ie*ie+se*se),ae%F===0&&(A.push(Ce),C.push(Fe),y.push(ke),T.push(Ie)),Pe<g){const we=Math.min(w-1,Pe/g*w|0);P[we]+=Ie,Pe>1e-4&&(R[we]+=Math.abs(xe/Pe),B[we]++)}}const I=f>0?this.totalBaryonMass/f:1;for(let ae=0;ae<w;ae++)P[ae]*=I;const{rotationCurve:z,rotationCurveKeplerian:N}=df(R,B,P,g,this.regime.G,this.regime.velToKmS),Y=b*I;let K=0,W=0;const X=A.length,q=this.count<=25?.002*this.regime.radiusPhys:.04*this.regime.radiusPhys,H=q*q;for(let ae=0;ae<X;ae++)W+=T[ae];for(let ae=0;ae<X;ae++)for(let ue=ae+1;ue<X;ue++){const Se=A[ue]-A[ae],be=C[ue]-C[ae],Ce=y[ue]-y[ae],Fe=Math.sqrt(Se*Se+be*be+Ce*Ce+H);K-=this.regime.G*T[ae]*T[ue]/Fe}const D=W>0?(this.totalBaryonMass/W)**2:1;let V=K*D;if(this.regime.dmWeight>0||this.regime.coreAnchorWeight>0){const ae=this.regime.radiusPhys,ue=this.regime.G*this.regime.dmWeight*this.config.darkMatterRatio*this.totalBaryonMass,Se=.72*ae,be=.25*(ae/32),Ce=this.regime.G*this.regime.coreAnchorWeight*.025*this.totalBaryonMass,Fe=1.2*(ae/32);let ke=0;for(let Ie=0;Ie<o;Ie++){const Ve=d?Ie*4:Ie*8,ie=i[Ve],se=i[Ve+1],ye=i[Ve+2],Pe=i[Ve+3];if(Pe<=0)continue;const Me=ie*ie+se*se+ye*ye;let xe=0;ue>0&&(xe-=ue/(Math.sqrt(Me+be*be)+Se)),Ce>0&&(xe-=Ce/Math.sqrt(Me+Fe*Fe)),ke+=Pe*xe}V+=ke*I}const _=Y+V,j=Math.abs(V),G=j>1e-18?2*Y/j:1,k=Math.abs(this.initialEnergy)>1e-18?(_-this.initialEnergy)/Math.abs(this.initialEnergy)*100:0,U=Math.max(1,S.length),Q=Math.sqrt(p/U),te=Math.sqrt(M/U),J=te>1e-4?Q/te:1;let ne=0;if(this.count<=25)ne=c;else{for(let ae=0;ae<w;ae++)if(B[ae]>=3){const ue=R[ae]/B[ae];ue>ne&&(ne=ue)}ne===0&&(ne=c)}S.sort((ae,ue)=>ae-ue);const oe=S[S.length>>1]??0,le=Math.max(1,this.count-this.mergedCount),pe=this.config.starCount===this.count?le:Math.max(2,Math.round(this.config.starCount)),me=pe/le;return{timeValue:this.timeValue,timeUnit:this.regime.timeUnit,baseDt:this.regime.dtPhys,maxTrailDuration:this.regime.maxTrailDuration,epochDuration:this.regime.epochDuration,phase:this.classifyPhase(J),fps:l,starCount:pe,particleCount:le,starsPerBody:me,solverMode:this.regime.solverMode,backend:"webgpu",adaptiveFactor:this.adaptiveTimestep?this.lastAdaptiveFactor:1,regimeKind:this.regime.kind,lengthUnit:this.regime.lengthUnit,diskFlatness:J,halfMassRadius:oe,peakRotationKmS:ne*this.regime.velToKmS,angularMomentumZ:f>0?m:0,massMin:this.massSummary.min,massMax:this.massSummary.max,massMedian:this.massSummary.median,massRatioActual:this.massSummary.ratio,massHistogram:this.massSummary.histogram,rotationCurve:z,rotationCurveKeplerian:N,virialRatio:G,totalEnergy:_,energyDriftPct:k,mergedCount:this.mergedCount}}classifyPhase(i){if(this.count===2)return"Binary Orbit";if(this.count<=25)return"Few-Body System";if(this.regime.kind==="cluster")return this.timeValue<this.regime.tDyn*2.5?"Cluster Collapse":"Virialized Cluster";const s=this.timeValue/Math.max(1e-6,this.regime.epochDuration);return s<.025?"Protogalactic Cloud":s<.12?"Gravitational Collapse":s<.28&&i>Math.max(.24,this.initialFlatness*.55)?"Disk Settling":s<.64?"Spiral Structure":"Mature Galaxy"}dispose(){var i,s,o,l,d,p,M,m,f;this.disposed=!0,(i=this.sceneTex)==null||i.destroy(),(s=this.bloomATex)==null||s.destroy(),(o=this.bloomBTex)==null||o.destroy(),(l=this.posMassBuf)==null||l.destroy(),(d=this.velRhoBuf)==null||d.destroy(),(p=this.accBuf)==null||p.destroy(),(M=this.metaBuf)==null||M.destroy(),this.gridMassAtomicBuf.destroy(),this.fftReBuf.destroy(),this.fftImBuf.destroy(),this.rhoGridBuf.destroy(),this.forceGridBuf.destroy(),this.greenKBuf.destroy(),this.p3mHeadBuf.destroy(),(m=this.p3mNextBuf)==null||m.destroy(),(f=this.mergeParentBuf)==null||f.destroy(),this.mergeCountersBuf.destroy(),this.mergeCounterStagingBuf.destroy(),this.mergeFlashesBuf.destroy(),this.trailIndicesBuf.destroy(),this.trailPosBuf.destroy(),this.selectedTrailPosBuf.destroy(),this.bgStarsBuf.destroy(),this.gridVertsBuf.destroy(),this.statsGpuBuf.destroy(),this.statsStagingBuf.destroy(),this.pickOutBuf.destroy(),this.pickStagingBuf.destroy(),this.selectedReadbackStagingBuf.destroy(),this.simUniformFwdBuf.destroy(),this.simUniformInvBuf.destroy(),this.trailUniformBuf.destroy(),this.trailBatchUploadBuf.destroy(),this.copyTrailUniformBuf.destroy(),this.repackUniformBuf.destroy(),this.pickUniformBuf.destroy(),this.renderUniformBuf.destroy(),this.blurHorizBuf.destroy(),this.blurVertBuf.destroy(),this.device.destroy()}}function Tn(h,i,s){return h<i?i:h>s?s:h}function qc(h,i,s){for(let o=0;o<4;o++){const l=s[o*4],d=s[o*4+1],p=s[o*4+2],M=s[o*4+3];h[o*4]=i[0]*l+i[4]*d+i[8]*p+i[12]*M,h[o*4+1]=i[1]*l+i[5]*d+i[9]*p+i[13]*M,h[o*4+2]=i[2]*l+i[6]*d+i[10]*p+i[14]*M,h[o*4+3]=i[3]*l+i[7]*d+i[11]*p+i[15]*M}}class u0{constructor(){v(this,"azimuth",.65);v(this,"elevation",.56);v(this,"distance",72);v(this,"scaleRadius",32);v(this,"target",[0,0,0]);v(this,"targetAzimuth",.65);v(this,"targetElevation",.56);v(this,"targetDistance",72);v(this,"targetCenter",[0,0,0]);v(this,"isInteracting",!1);v(this,"lockedTarget",null);v(this,"corotateEnabled",!1);v(this,"corotateAngle",0);v(this,"viewMat",new Float64Array(16));v(this,"projMat",new Float64Array(16));v(this,"projMatWebGPU",new Float64Array(16));v(this,"viewProj",new Float32Array(16));v(this,"viewProjWebGPU",new Float32Array(16));v(this,"eyePos",[0,0,0]);v(this,"forwardDir",[0,0,-1]);v(this,"rightDir",[1,0,0]);v(this,"upDir",[0,1,0]);v(this,"lastAspect",16/9)}setPreset(i,s=32){this.scaleRadius=Math.max(.5,s);const o=this.scaleRadius*2.25;this.lockedTarget||(this.targetCenter=[0,0,0]),i==="top"?(this.targetElevation=1.48,this.targetDistance=o*1.08):i==="edge"?(this.targetElevation=.04,this.targetDistance=o*.96):(this.targetElevation=.56,this.targetDistance=o)}setLockedTarget(i){if(!i){this.corotateAngle!==0&&(this.azimuth+=this.corotateAngle,this.targetAzimuth+=this.corotateAngle),this.corotateAngle=0,this.lockedTarget=null;return}if(this.lockedTarget)this.lockedTarget[0]=i[0],this.lockedTarget[1]=i[1],this.lockedTarget[2]=i[2],this.corotateEnabled&&Math.hypot(i[0],i[1])>1e-5?this.corotateAngle=Math.atan2(i[1],i[0]):this.corotateAngle=0;else if(this.lockedTarget=[i[0],i[1],i[2]],this.corotateEnabled&&Math.hypot(i[0],i[1])>1e-5){const s=Math.atan2(i[1],i[0]);this.azimuth-=s,this.targetAzimuth-=s,this.corotateAngle=s}this.targetCenter[0]=i[0],this.targetCenter[1]=i[1],this.targetCenter[2]=i[2],this.target[0]=i[0],this.target[1]=i[1],this.target[2]=i[2]}setCorotate(i){if(this.corotateEnabled!==i){if(this.corotateEnabled=i,!this.lockedTarget){this.corotateAngle=0;return}if(i){const o=Math.hypot(this.lockedTarget[0],this.lockedTarget[1])>1e-5?Math.atan2(this.lockedTarget[1],this.lockedTarget[0]):0;this.azimuth-=o,this.targetAzimuth-=o,this.corotateAngle=o}else this.azimuth+=this.corotateAngle,this.targetAzimuth+=this.corotateAngle,this.corotateAngle=0}}orbit(i,s){this.targetAzimuth+=i,this.targetElevation=Tn(this.targetElevation+s,-1.48,1.48)}zoom(i){const s=this.lockedTarget?Math.max(1e-5,this.scaleRadius*1e-4):this.scaleRadius*.14,o=this.scaleRadius*8.5;this.targetDistance=Tn(this.targetDistance*i,s,o)}pan(i,s){if(this.lockedTarget)return;const o=Math.cos(this.azimuth),l=Math.sin(this.azimuth),d=Math.sin(this.elevation),p=Math.cos(this.elevation),M=-l,m=o,f=-o*d,c=-l*d,S=p,g=this.distance*.0014,w=this.scaleRadius*1.8;this.targetCenter[0]=Tn(this.targetCenter[0]-(M*i-f*s)*g,-w,w),this.targetCenter[1]=Tn(this.targetCenter[1]-(m*i-c*s)*g,-w,w),this.targetCenter[2]=Tn(this.targetCenter[2]+S*s*g,-w,w)}update(i,s,o){s&&!this.isInteracting&&(this.targetAzimuth+=i*.095);const l=1-Math.exp(-i*8.5);this.azimuth+=(this.targetAzimuth-this.azimuth)*l,this.elevation+=(this.targetElevation-this.elevation)*l,this.distance+=(this.targetDistance-this.distance)*l,this.lockedTarget?(this.targetCenter[0]=this.lockedTarget[0],this.targetCenter[1]=this.lockedTarget[1],this.targetCenter[2]=this.lockedTarget[2],this.target[0]=this.lockedTarget[0],this.target[1]=this.lockedTarget[1],this.target[2]=this.lockedTarget[2]):(this.target[0]+=(this.targetCenter[0]-this.target[0])*l,this.target[1]+=(this.targetCenter[1]-this.target[1])*l,this.target[2]+=(this.targetCenter[2]-this.target[2])*l);const d=this.azimuth+(this.lockedTarget?this.corotateAngle:0),p=Math.cos(this.elevation),M=Math.sin(this.elevation),m=Math.cos(d),f=Math.sin(d),c=this.target[0]+this.distance*p*m,S=this.target[1]+this.distance*p*f,g=this.target[2]+this.distance*M;this.eyePos[0]=c,this.eyePos[1]=S,this.eyePos[2]=g;let w=this.target[0]-c,R=this.target[1]-S,B=this.target[2]-g;const P=Math.hypot(w,R,B)||1;w/=P,R/=P,B/=P,this.forwardDir[0]=w,this.forwardDir[1]=R,this.forwardDir[2]=B;const b=-w,A=-R,C=-B;let y=-A,T=b;const F=0,I=Math.hypot(y,T)||1;y/=I,T/=I;const z=A*F-C*T,N=C*y-b*F,Y=b*T-A*y;this.rightDir[0]=y,this.rightDir[1]=T,this.rightDir[2]=F,this.upDir[0]=z,this.upDir[1]=N,this.upDir[2]=Y,this.lastAspect=Math.max(.1,o);const K=this.viewMat;K[0]=y,K[1]=z,K[2]=b,K[3]=0,K[4]=T,K[5]=N,K[6]=A,K[7]=0,K[8]=F,K[9]=Y,K[10]=C,K[11]=0,K[12]=-(y*c+T*S+F*g),K[13]=-(z*c+N*S+Y*g),K[14]=-(b*c+A*S+C*g),K[15]=1;const W=48*Math.PI/180,X=Math.max(1e-6,Math.min(this.distance*.05,this.scaleRadius*.01)),q=Math.max(100,this.scaleRadius*60,this.distance*30),H=1/Math.tan(W*.5),D=1/(X-q),V=this.projMat;V.fill(0),V[0]=H/Math.max(.1,o),V[5]=H,V[10]=(q+X)*D,V[11]=-1,V[14]=2*q*X*D,qc(this.viewProj,V,K);const _=this.projMatWebGPU;_.fill(0),_[0]=V[0],_[5]=H,_[10]=q*D,_[11]=-1,_[14]=q*X*D,qc(this.viewProjWebGPU,_,K)}screenToWorldOnPlane(i,s,o){const l=Math.max(1,o.width),d=Math.max(1,o.height),p=(i-o.left)/l*2-1,M=1-(s-o.top)/d*2,m=l/d||this.lastAspect,f=Math.tan(48*Math.PI/360),c=this.forwardDir[0],S=this.forwardDir[1],g=this.forwardDir[2];let w=c+p*m*f*this.rightDir[0]+M*f*this.upDir[0],R=S+p*m*f*this.rightDir[1]+M*f*this.upDir[1],B=g+p*m*f*this.rightDir[2]+M*f*this.upDir[2];const P=Math.hypot(w,R,B)||1;w/=P,R/=P,B/=P;const b=this.eyePos[0],A=this.eyePos[1],C=this.eyePos[2],y=this.target[0],T=this.target[1],F=this.target[2];let I=y,z=T,N=F,Y=!1;if(Math.abs(Math.sin(this.elevation))>.2&&Math.abs(B)>1e-4){const D=(F-C)/B;D>0&&(I=b+D*w,z=A+D*R,N=F,Y=!0)}if(!Y){const D=w*c+R*S+B*g;if(Math.abs(D)>1e-4){const V=(y-b)*c+(T-A)*S+(F-C)*g,_=Math.max(.1,V/D);I=b+_*w,z=A+_*R,N=C+_*B}}const K=I-y,W=z-T,X=N-F,q=Math.hypot(K,W,X),H=3.5*this.scaleRadius;if(q>H&&q>1e-6){const D=H/q;I=y+K*D,z=T+W*D,N=F+X*D}return[I,z,N]}worldToScreen(i,s,o,l){const d=this.viewProj,p=d[0]*i+d[4]*s+d[8]*o+d[12],M=d[1]*i+d[5]*s+d[9]*o+d[13],m=d[3]*i+d[7]*s+d[11]*o+d[15];if(m<=1e-6)return null;const f=p/m,c=M/m;return{x:(f*.5+.5)*l.width,y:(.5-c*.5)*l.height}}}const c0=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aColor;
layout(location = 2) in float aSize;

uniform mat4 uViewProj;
uniform float uDpr;
uniform float uWorldScale;

out vec3 vColor;

void main() {
  gl_Position = uViewProj * vec4(aPos * uWorldScale, 1.0);
  gl_PointSize = aSize * uDpr;
  vColor = aColor;
}
`,f0=`#version 300 es
precision highp float;
in vec3 vColor;
out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float alpha = exp(-r2 * 5.0);
  fragColor = vec4(vColor * alpha, alpha);
}
`,d0=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in float aAlpha;

uniform mat4 uViewProj;
out float vAlpha;

void main() {
  gl_Position = uViewProj * vec4(aPos, 1.0);
  vAlpha = aAlpha;
}
`,h0=`#version 300 es
precision highp float;
in float vAlpha;
out vec4 fragColor;

void main() {
  fragColor = vec4(0.28, 0.56, 0.88, vAlpha);
}
`,p0=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;

uniform mat4 uViewProj;
out vec4 vColor;

void main() {
  gl_Position = uViewProj * vec4(aPos, 1.0);
  vColor = aColor;
}
`,m0=`#version 300 es
precision highp float;
in vec4 vColor;
out vec4 fragColor;

void main() {
  fragColor = vec4(vColor.rgb * vColor.a, vColor.a);
}
`,g0=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aColor;
layout(location = 2) in float aSize;

uniform mat4 uViewProj;
uniform float uViewportHeight;
uniform float uStarSize;
uniform float uParticleScale;
uniform float uWorldScale;

out vec3 vColor;
out float vAlpha;
out float vBlackHole;

void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;

  vBlackHole = aSize < 0.0 ? 1.0 : 0.0;
  float absSize = abs(aSize);
  float w = max(clip.w, 0.02 * uWorldScale);
  float px = (absSize * uStarSize * uParticleScale * uViewportHeight * uWorldScale) / (w * 28.0);
  gl_PointSize = clamp(px, vBlackHole > 0.5 ? 10.0 : 1.2, 140.0);

  float subpixelFade = clamp(px / 1.4, 0.35, 1.0);
  vColor = aColor;
  vAlpha = subpixelFade;
}
`,y0=`#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
in float vBlackHole;
uniform float uHdrCoreBoost;

out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  if (vBlackHole > 0.5) {
    float r = sqrt(r2);
    float hollow = smoothstep(0.28, 0.40, r);
    float photonRing = exp(-pow((r - 0.43) / 0.065, 2.0));
    float diskStreak = exp(-pow(p.y / 0.14, 2.0)) * exp(-r2 * 2.1) * smoothstep(0.24, 0.46, r);
    float outerHalo = exp(-r2 * 3.8) * smoothstep(0.28, 0.55, r);
    vec3 col =
      vec3(1.65, 1.02, 0.42) * (photonRing * uHdrCoreBoost * 1.45) +
      vec3(0.75, 0.92, 1.45) * (diskStreak * 1.25 + outerHalo * 0.55);
    float alpha = clamp((photonRing + diskStreak + outerHalo) * hollow * vAlpha, 0.0, 1.0);
    fragColor = vec4(col * hollow * vAlpha, alpha);
    return;
  }

  float core = uHdrCoreBoost * exp(-r2 * 14.5);
  float halo = 0.36 * exp(-r2 * 3.1);
  float intensity = (core + halo) * vAlpha;

  fragColor = vec4(vColor * intensity, intensity);
}
`,ja=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,v0=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
out vec4 fragColor;

void main() {
  vec3 col = texture(uScene, vUv).rgb;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float soft = max(0.0, lum - 0.32) / (lum + 0.45);
  fragColor = vec4(col * soft, 1.0);
}
`,x0=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDirection;
out vec4 fragColor;

void main() {
  vec3 sum = texture(uTex, vUv).rgb * 0.227027;
  vec2 off1 = uDirection * 1.3846153846;
  vec2 off2 = uDirection * 3.2307692308;

  sum += texture(uTex, vUv + off1).rgb * 0.3162162162;
  sum += texture(uTex, vUv - off1).rgb * 0.3162162162;
  sum += texture(uTex, vUv + off2).rgb * 0.0702702703;
  sum += texture(uTex, vUv - off2).rgb * 0.0702702703;

  fragColor = vec4(sum, 1.0);
}
`,S0=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uExposure;
uniform float uBloomStrength;
uniform float uHdrOutput;

out vec4 fragColor;

vec3 acesFilmic(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec3 sceneCol = texture(uScene, vUv).rgb;
  vec3 bloomCol = texture(uBloom, vUv).rgb;

  vec3 hdr = sceneCol + bloomCol * uBloomStrength;

  vec2 d = vUv - 0.5;
  float vig = 1.0 - dot(d, d) * 0.45;
  vec3 spaceBg = vec3(0.011, 0.016, 0.036) * vig;

  vec3 linearCol = (hdr + spaceBg) * uExposure;
  if (uHdrOutput > 0.5 && uHdrOutput < 1.5) {
    // Extended linear shoulder peaking at 6.5x SDR white for Mac XDR / EDR displays
    float peak = 6.5;
    vec3 mappedHdr = (linearCol * (1.0 + linearCol / (peak * peak))) / (1.0 + linearCol * 0.24);
    fragColor = vec4(mappedHdr, 1.0);
    return;
  }

  vec3 mapped = acesFilmic(linearCol);
  vec3 outCol = uHdrOutput > 1.5 ? mapped : pow(mapped, vec3(1.0 / 2.2));
  fragColor = vec4(outCol, 1.0);
}
`,w0=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aParams; // x: progress [0..1], y: scale, z: isBH

uniform mat4 uViewProj;
uniform float uViewportHeight;
uniform float uStarSize;
uniform float uParticleScale;
uniform float uWorldScale;

out vec3 vParams;

void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;
  vParams = aParams;
  float w = max(clip.w, 0.02 * uWorldScale);
  float basePx = (aParams.y * 1.45 * uStarSize * uParticleScale * uViewportHeight * uWorldScale) / (w * 28.0);
  float pulse = 1.15 - 0.15 * clamp(aParams.x, 0.0, 1.0);
  gl_PointSize = clamp(basePx * pulse, 2.5, 48.0);
}
`,M0=`#version 300 es
precision highp float;
in vec3 vParams;
uniform float uHdrCoreBoost;
out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  float progress = clamp(vParams.x, 0.0, 1.0);
  float isBH = vParams.z;
  float fade = pow(1.0 - progress, 1.5);

  float core = exp(-r2 * 14.5) * 9.5 * fade * uHdrCoreBoost;
  float halo = 0.42 * exp(-r2 * 3.1) * 3.4 * fade * uHdrCoreBoost;

  vec3 col = isBH > 0.5
    ? vec3(2.35, 1.65, 0.78)
    : vec3(1.95, 2.25, 2.75);

  float intensity = core + halo;
  fragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
}
`;function $c(h,i,s){const o=h.createShader(i);if(!o)throw new Error("Failed to create WebGL shader");if(h.shaderSource(o,s),h.compileShader(o),!h.getShaderParameter(o,h.COMPILE_STATUS)){const l=h.getShaderInfoLog(o)||"Unknown shader compile error";throw h.deleteShader(o),new Error(l)}return o}function Xr(h,i,s){const o=$c(h,h.VERTEX_SHADER,i),l=$c(h,h.FRAGMENT_SHADER,s),d=h.createProgram();if(!d)throw new Error("Failed to create WebGL program");if(h.attachShader(d,o),h.attachShader(d,l),h.linkProgram(d),h.deleteShader(o),h.deleteShader(l),!h.getProgramParameter(d,h.LINK_STATUS)){const p=h.getProgramInfoLog(d)||"Unknown program link error";throw h.deleteProgram(d),new Error(p)}return d}class B0{constructor(i){v(this,"gl");v(this,"canvas");v(this,"useHalfFloat");v(this,"hdrDisplayScreen");v(this,"hdrSwapchainActive",!1);v(this,"bgProgram");v(this,"gridProgram");v(this,"trailProgram");v(this,"galaxyProgram");v(this,"flashProgram");v(this,"brightProgram");v(this,"blurProgram");v(this,"compositeProgram");v(this,"uBgViewProj");v(this,"uBgDpr");v(this,"uBgWorldScale");v(this,"uGridViewProj");v(this,"uTrailViewProj");v(this,"uGalViewProj");v(this,"uGalViewportH");v(this,"uGalStarSize");v(this,"uGalWorldScale");v(this,"uGalParticleScale");v(this,"uGalHdrBoost");v(this,"uFlashViewProj");v(this,"uFlashViewportH");v(this,"uFlashStarSize");v(this,"uFlashParticleScale");v(this,"uFlashWorldScale");v(this,"uFlashHdrBoost");v(this,"uBrightScene");v(this,"uBlurTex");v(this,"uBlurDir");v(this,"uCompScene");v(this,"uCompBloom");v(this,"uCompExposure");v(this,"uCompBloomStrength");v(this,"uCompHdrOutput");v(this,"bgVao");v(this,"bgVbo");v(this,"bgCount",2400);v(this,"gridVao");v(this,"gridVbo");v(this,"gridVertexCount",0);v(this,"lastGridRadius",-1);v(this,"trailVao");v(this,"trailVbo");v(this,"allocatedTrailVerts",0);v(this,"galaxyVao");v(this,"galaxyVbo");v(this,"allocatedParticles",0);v(this,"quadVao");v(this,"quadVbo");v(this,"flashVao");v(this,"flashVbo");v(this,"flashData",new Float32Array(768));v(this,"activeFlashes",[]);v(this,"sceneTarget",null);v(this,"bloomA",null);v(this,"bloomB",null);v(this,"width",0);v(this,"height",0);v(this,"dpr",1);var M,m;this.canvas=i;const s=i.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance"});if(!s)throw new Error("WebGL2 is not supported in this browser.");this.gl=s;const o=s.getExtension("EXT_color_buffer_float"),l=s.getExtension("OES_texture_float_linear");this.useHalfFloat=!!(o&&l),this.hdrDisplayScreen=typeof window<"u"&&((m=(M=window.matchMedia)==null?void 0:M.call(window,"(dynamic-range: high)"))==null?void 0:m.matches)===!0,this.hdrDisplayScreen&&this.useHalfFloat&&this.tryConfigureHdrDrawingBuffer(1,1),this.bgProgram=Xr(s,c0,f0),this.gridProgram=Xr(s,d0,h0),this.trailProgram=Xr(s,p0,m0),this.galaxyProgram=Xr(s,g0,y0),this.flashProgram=Xr(s,w0,M0),this.brightProgram=Xr(s,ja,v0),this.blurProgram=Xr(s,ja,x0),this.compositeProgram=Xr(s,ja,S0),this.uBgViewProj=s.getUniformLocation(this.bgProgram,"uViewProj"),this.uBgDpr=s.getUniformLocation(this.bgProgram,"uDpr"),this.uBgWorldScale=s.getUniformLocation(this.bgProgram,"uWorldScale"),this.uGridViewProj=s.getUniformLocation(this.gridProgram,"uViewProj"),this.uTrailViewProj=s.getUniformLocation(this.trailProgram,"uViewProj"),this.uGalViewProj=s.getUniformLocation(this.galaxyProgram,"uViewProj"),this.uGalViewportH=s.getUniformLocation(this.galaxyProgram,"uViewportHeight"),this.uGalStarSize=s.getUniformLocation(this.galaxyProgram,"uStarSize"),this.uGalWorldScale=s.getUniformLocation(this.galaxyProgram,"uWorldScale"),this.uGalParticleScale=s.getUniformLocation(this.galaxyProgram,"uParticleScale"),this.uGalHdrBoost=s.getUniformLocation(this.galaxyProgram,"uHdrCoreBoost"),this.uFlashViewProj=s.getUniformLocation(this.flashProgram,"uViewProj"),this.uFlashViewportH=s.getUniformLocation(this.flashProgram,"uViewportHeight"),this.uFlashStarSize=s.getUniformLocation(this.flashProgram,"uStarSize"),this.uFlashParticleScale=s.getUniformLocation(this.flashProgram,"uParticleScale"),this.uFlashWorldScale=s.getUniformLocation(this.flashProgram,"uWorldScale"),this.uFlashHdrBoost=s.getUniformLocation(this.flashProgram,"uHdrCoreBoost"),this.uBrightScene=s.getUniformLocation(this.brightProgram,"uScene"),this.uBlurTex=s.getUniformLocation(this.blurProgram,"uTex"),this.uBlurDir=s.getUniformLocation(this.blurProgram,"uDirection"),this.uCompScene=s.getUniformLocation(this.compositeProgram,"uScene"),this.uCompBloom=s.getUniformLocation(this.compositeProgram,"uBloom"),this.uCompExposure=s.getUniformLocation(this.compositeProgram,"uExposure"),this.uCompBloomStrength=s.getUniformLocation(this.compositeProgram,"uBloomStrength"),this.uCompHdrOutput=s.getUniformLocation(this.compositeProgram,"uHdrOutput");const d=new Float32Array(this.bgCount*7),p=Hi(1337);for(let f=0;f<this.bgCount;f++){const c=f*7,S=p()*Math.PI*2,g=2*p()-1,w=Math.sqrt(Math.max(0,1-g*g)),R=760+p()*140;d[c]=R*w*Math.cos(S),d[c+1]=R*w*Math.sin(S),d[c+2]=R*g;const B=p(),P=.25+.65*Math.pow(p(),2.2);d[c+3]=P*(.78+.32*B),d[c+4]=P*(.82+.12*B),d[c+5]=P*(1.05-.35*B),d[c+6]=1+1.8*Math.pow(p(),3)}this.bgVao=s.createVertexArray(),this.bgVbo=s.createBuffer(),s.bindVertexArray(this.bgVao),s.bindBuffer(s.ARRAY_BUFFER,this.bgVbo),s.bufferData(s.ARRAY_BUFFER,d,s.STATIC_DRAW),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,28,0),s.enableVertexAttribArray(1),s.vertexAttribPointer(1,3,s.FLOAT,!1,28,12),s.enableVertexAttribArray(2),s.vertexAttribPointer(2,1,s.FLOAT,!1,28,24),this.gridVao=s.createVertexArray(),this.gridVbo=s.createBuffer(),this.rebuildReferenceGrid(32),this.trailVao=s.createVertexArray(),this.trailVbo=s.createBuffer(),s.bindVertexArray(this.trailVao),s.bindBuffer(s.ARRAY_BUFFER,this.trailVbo),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,28,0),s.enableVertexAttribArray(1),s.vertexAttribPointer(1,4,s.FLOAT,!1,28,12),this.galaxyVao=s.createVertexArray(),this.galaxyVbo=s.createBuffer(),s.bindVertexArray(this.galaxyVao),s.bindBuffer(s.ARRAY_BUFFER,this.galaxyVbo),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,28,0),s.enableVertexAttribArray(1),s.vertexAttribPointer(1,3,s.FLOAT,!1,28,12),s.enableVertexAttribArray(2),s.vertexAttribPointer(2,1,s.FLOAT,!1,28,24),this.quadVao=s.createVertexArray(),this.quadVbo=s.createBuffer(),s.bindVertexArray(this.quadVao),s.bindBuffer(s.ARRAY_BUFFER,this.quadVbo),s.bufferData(s.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),s.STATIC_DRAW),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,2,s.FLOAT,!1,8,0),this.flashVao=s.createVertexArray(),this.flashVbo=s.createBuffer(),s.bindVertexArray(this.flashVao),s.bindBuffer(s.ARRAY_BUFFER,this.flashVbo),s.bufferData(s.ARRAY_BUFFER,this.flashData.byteLength,s.DYNAMIC_DRAW),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,24,0),s.enableVertexAttribArray(1),s.vertexAttribPointer(1,3,s.FLOAT,!1,24,12),s.bindVertexArray(null)}triggerMergerFlashes(i){if(i.length===0)return;const s=performance.now();for(let o=0;o<i.length;o++){const l=i[o];this.activeFlashes.length>=128&&this.activeFlashes.shift(),this.activeFlashes.push({x:l.x,y:l.y,z:l.z,birthMs:s,scale:l.scale,isBH:l.isBH?1:0})}}rebuildReferenceGrid(i){if(Math.abs(i-this.lastGridRadius)<.01)return;this.lastGridRadius=i;const s=this.gl,o=[],l=[.5,1,1.5,2],d=96;for(const M of l){const m=i*M,f=M===1?.24:.11;for(let c=0;c<d;c++){const S=c/d*Math.PI*2,g=(c+1)/d*Math.PI*2;o.push(m*Math.cos(S),m*Math.sin(S),0,f,m*Math.cos(g),m*Math.sin(g),0,f)}}const p=i*2;for(let M=0;M<4;M++){const m=M*Math.PI/4,f=Math.cos(m)*p,c=Math.sin(m)*p;o.push(-f,-c,0,.09,f,c,0,.09)}this.gridVertexCount=o.length/4,s.bindVertexArray(this.gridVao),s.bindBuffer(s.ARRAY_BUFFER,this.gridVbo),s.bufferData(s.ARRAY_BUFFER,new Float32Array(o),s.STATIC_DRAW),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,16,0),s.enableVertexAttribArray(1),s.vertexAttribPointer(1,1,s.FLOAT,!1,16,12),s.bindVertexArray(null)}createTarget(i,s){const o=this.gl,l=o.createTexture();o.bindTexture(o.TEXTURE_2D,l),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),this.useHalfFloat?o.texImage2D(o.TEXTURE_2D,0,o.RGBA16F,i,s,0,o.RGBA,o.HALF_FLOAT,null):o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,i,s,0,o.RGBA,o.UNSIGNED_BYTE,null);const d=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,d),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,l,0);const p=o.checkFramebufferStatus(o.FRAMEBUFFER);if(o.bindFramebuffer(o.FRAMEBUFFER,null),p!==o.FRAMEBUFFER_COMPLETE)throw new Error(`Framebuffer incomplete: status ${p}`);return{fbo:d,tex:l,width:i,height:s}}deleteTarget(i){i&&(this.gl.deleteFramebuffer(i.fbo),this.gl.deleteTexture(i.tex))}resize(){const i=Math.min(window.devicePixelRatio||1,2),s=Math.max(1,this.canvas.clientWidth),o=Math.max(1,this.canvas.clientHeight),l=Math.max(1,Math.round(s*i)),d=Math.max(1,Math.round(o*i));if(l!==this.width||d!==this.height||i!==this.dpr){this.width=l,this.height=d,this.dpr=i,this.canvas.width=l,this.canvas.height=d,this.hdrDisplayScreen&&this.useHalfFloat&&this.tryConfigureHdrDrawingBuffer(l,d),this.deleteTarget(this.sceneTarget),this.deleteTarget(this.bloomA),this.deleteTarget(this.bloomB),this.sceneTarget=this.createTarget(l,d);const p=Math.max(1,l>>2),M=Math.max(1,d>>2);this.bloomA=this.createTarget(p,M),this.bloomB=this.createTarget(p,M)}return{width:this.width,height:this.height,aspect:this.width/this.height}}render(i,s,o,l,d,p,M=0,m=!0,f=!0){const c=this.gl;(!this.sceneTarget||!this.bloomA||!this.bloomB)&&this.resize();const S=this.sceneTarget,g=this.bloomA,w=this.bloomB,R=Math.max(.02,d/32);m&&(c.bindBuffer(c.ARRAY_BUFFER,this.galaxyVbo),s>this.allocatedParticles&&(c.bufferData(c.ARRAY_BUFFER,s*7*4,c.DYNAMIC_DRAW),this.allocatedParticles=s),c.bufferSubData(c.ARRAY_BUFFER,0,i.subarray(0,s*7))),f&&p&&M>0&&(c.bindBuffer(c.ARRAY_BUFFER,this.trailVbo),M>this.allocatedTrailVerts&&(this.allocatedTrailVerts=Math.max(M,4096),c.bufferData(c.ARRAY_BUFFER,this.allocatedTrailVerts*7*4,c.DYNAMIC_DRAW)),c.bufferSubData(c.ARRAY_BUFFER,0,p.subarray(0,M*7))),c.bindFramebuffer(c.FRAMEBUFFER,S.fbo),c.viewport(0,0,S.width,S.height),c.disable(c.DEPTH_TEST),c.clearColor(0,0,0,1),c.clear(c.COLOR_BUFFER_BIT),c.enable(c.BLEND),c.blendFunc(c.SRC_ALPHA,c.ONE),c.useProgram(this.bgProgram),c.uniformMatrix4fv(this.uBgViewProj,!1,o),c.uniform1f(this.uBgDpr,this.dpr),c.uniform1f(this.uBgWorldScale,R),c.bindVertexArray(this.bgVao),c.drawArrays(c.POINTS,0,this.bgCount),l.showReferenceGrid&&(this.rebuildReferenceGrid(d),c.useProgram(this.gridProgram),c.uniformMatrix4fv(this.uGridViewProj,!1,o),c.bindVertexArray(this.gridVao),c.drawArrays(c.LINES,0,this.gridVertexCount)),M>0&&(c.useProgram(this.trailProgram),c.uniformMatrix4fv(this.uTrailViewProj,!1,o),c.bindVertexArray(this.trailVao),c.drawArrays(c.LINES,0,M)),c.useProgram(this.galaxyProgram),c.uniformMatrix4fv(this.uGalViewProj,!1,o),c.uniform1f(this.uGalViewportH,S.height),c.uniform1f(this.uGalStarSize,l.starSize),c.uniform1f(this.uGalWorldScale,R);const B=s<=25?2.2:s<=1e3?1.55:Math.min(1.5,Math.max(.55,Math.sqrt(5e4/s)));c.uniform1f(this.uGalParticleScale,B);const P=(this.hdrSwapchainActive||this.hdrDisplayScreen)&&l.hdrDisplay;if(c.uniform1f(this.uGalHdrBoost,P?2.4:1),c.bindVertexArray(this.galaxyVao),c.drawArrays(c.POINTS,0,s),this.activeFlashes.length>0){const A=performance.now(),C=520;let y=0;for(let T=0;T<this.activeFlashes.length;T++){const F=this.activeFlashes[T],I=A-F.birthMs;if(I>=C)continue;this.activeFlashes[y]=F;const z=y*6;this.flashData[z]=F.x,this.flashData[z+1]=F.y,this.flashData[z+2]=F.z,this.flashData[z+3]=Math.min(1,Math.max(0,I/C)),this.flashData[z+4]=F.scale,this.flashData[z+5]=F.isBH,y++}this.activeFlashes.length=y,y>0&&(c.useProgram(this.flashProgram),c.uniformMatrix4fv(this.uFlashViewProj,!1,o),c.uniform1f(this.uFlashViewportH,S.height),c.uniform1f(this.uFlashStarSize,l.starSize),c.uniform1f(this.uFlashParticleScale,B),c.uniform1f(this.uFlashWorldScale,R),c.uniform1f(this.uFlashHdrBoost,P?2.4:1),c.bindVertexArray(this.flashVao),c.bindBuffer(c.ARRAY_BUFFER,this.flashVbo),c.bufferSubData(c.ARRAY_BUFFER,0,this.flashData.subarray(0,y*6)),c.drawArrays(c.POINTS,0,y))}if(c.disable(c.BLEND),c.bindVertexArray(this.quadVao),l.bloomStrength>.001){c.bindFramebuffer(c.FRAMEBUFFER,g.fbo),c.viewport(0,0,g.width,g.height),c.useProgram(this.brightProgram),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,S.tex),c.uniform1i(this.uBrightScene,0),c.drawArrays(c.TRIANGLE_STRIP,0,4),c.useProgram(this.blurProgram);for(let A=0;A<2;A++)c.bindFramebuffer(c.FRAMEBUFFER,w.fbo),c.bindTexture(c.TEXTURE_2D,g.tex),c.uniform1i(this.uBlurTex,0),c.uniform2f(this.uBlurDir,1/g.width,0),c.drawArrays(c.TRIANGLE_STRIP,0,4),c.bindFramebuffer(c.FRAMEBUFFER,g.fbo),c.bindTexture(c.TEXTURE_2D,w.tex),c.uniform1i(this.uBlurTex,0),c.uniform2f(this.uBlurDir,0,1/g.height),c.drawArrays(c.TRIANGLE_STRIP,0,4)}else c.bindFramebuffer(c.FRAMEBUFFER,g.fbo),c.viewport(0,0,g.width,g.height),c.clearColor(0,0,0,1),c.clear(c.COLOR_BUFFER_BIT);c.bindFramebuffer(c.FRAMEBUFFER,null),c.viewport(0,0,this.width,this.height),c.useProgram(this.compositeProgram),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,S.tex),c.uniform1i(this.uCompScene,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,g.tex),c.uniform1i(this.uCompBloom,1),c.uniform1f(this.uCompExposure,l.exposure),c.uniform1f(this.uCompBloomStrength,l.bloomStrength);const b=this.hdrSwapchainActive?l.hdrDisplay?1:2:0;c.uniform1f(this.uCompHdrOutput,b),c.drawArrays(c.TRIANGLE_STRIP,0,4),c.bindVertexArray(null)}isHdrActive(){return this.hdrSwapchainActive}tryConfigureHdrDrawingBuffer(i,s){var l;const o=this.gl;if(typeof o.drawingBufferStorage!="function"){this.hdrSwapchainActive=!1;return}try{const d=this.canvas;(l=d.configureHighDynamicRange)==null||l.call(d,{mode:"extended"}),o.drawingBufferStorage(this.gl.RGBA16F,i,s),this.hdrSwapchainActive=this.gl.getError()===this.gl.NO_ERROR}catch{this.hdrSwapchainActive=!1}}dispose(){const i=this.gl;this.deleteTarget(this.sceneTarget),this.deleteTarget(this.bloomA),this.deleteTarget(this.bloomB),i.deleteBuffer(this.bgVbo),i.deleteVertexArray(this.bgVao),i.deleteBuffer(this.gridVbo),i.deleteVertexArray(this.gridVao),i.deleteBuffer(this.trailVbo),i.deleteVertexArray(this.trailVao),i.deleteBuffer(this.galaxyVbo),i.deleteVertexArray(this.galaxyVao),i.deleteBuffer(this.quadVbo),i.deleteVertexArray(this.quadVao),i.deleteBuffer(this.flashVbo),i.deleteVertexArray(this.flashVao),i.deleteProgram(this.bgProgram),i.deleteProgram(this.gridProgram),i.deleteProgram(this.trailProgram),i.deleteProgram(this.galaxyProgram),i.deleteProgram(this.flashProgram),i.deleteProgram(this.brightProgram),i.deleteProgram(this.blurProgram),i.deleteProgram(this.compositeProgram)}}function kr(h){return{adaptiveTimestep:h.adaptiveTimestep,shortRangeP3M:h.shortRangeP3M,relativisticGR:h.relativisticGR,corotatingFrame:h.corotatingFrame,mergersEnabled:h.mergersEnabled,mergeRadiusKpc:h.mergeRadiusKpc,trailDurationFrac:h.trailDurationFrac,colorMode:h.colorMode,showTrails:h.showTrails}}class P0{constructor(i,s,o){v(this,"worker");v(this,"disposed",!1);v(this,"config");v(this,"regime");v(this,"count");v(this,"selectedBodyIdx",null);v(this,"latestStats",null);v(this,"latestSelectedBody",null);v(this,"renderBuf",null);v(this,"trailBuf",null);v(this,"trailVertCount",0);v(this,"pendingParticlesUpload",!1);v(this,"pendingTrailsUpload",!1);v(this,"pendingFlashes",[]);v(this,"spareRenderBuf",null);v(this,"spareTrailBuf",null);v(this,"tickInFlight",!1);v(this,"simRateCounter",new Hs(0));v(this,"nextPickId",1);v(this,"pickResolvers",new Map);v(this,"onStats");v(this,"onSelectedBody");this.config={...i},this.regime=gi(this.config),this.count=this.regime.effectiveBodies,this.worker=new Worker(new URL(""+new URL("simWorker-CPZHDFyg.js",import.meta.url).href,import.meta.url),{type:"module"}),this.worker.onmessage=d=>{this.disposed||this.handleMessage(d.data)};const l={type:"init",config:this.config,visual:kr(s),cameraDir:o};this.tickInFlight=!0,this.worker.postMessage(l)}handleMessage(i){var s,o,l;if(i.type==="frame"){if(this.tickInFlight=!1,i.stepped&&this.simRateCounter.tick(performance.now(),400),this.count=i.count,this.regime=i.regime,this.latestSelectedBody=i.selectedBody,this.selectedBodyIdx=i.selectedBody?i.selectedBody.index:null,(s=this.onSelectedBody)==null||s.call(this,i.selectedBody),i.stats&&(this.latestStats=i.stats,(o=this.onStats)==null||o.call(this,i.stats)),i.flashes.length>0)for(let d=0;d<i.flashes.length;d++)this.pendingFlashes.length<128&&this.pendingFlashes.push(i.flashes[d]);i.particlesUpdated&&i.renderBuf&&(this.renderBuf&&this.renderBuf.buffer!==i.renderBuf.buffer&&(this.spareRenderBuf=this.renderBuf.buffer),this.renderBuf=i.renderBuf,this.pendingParticlesUpload=!0),i.trailsUpdated&&(this.trailVertCount=i.trailVertCount,i.trailBuf?(this.trailBuf&&this.trailBuf.buffer!==i.trailBuf.buffer&&(this.spareTrailBuf=this.trailBuf.buffer),this.trailBuf=i.trailBuf,this.pendingTrailsUpload=!0):this.trailVertCount=0);return}if(i.type==="pickResult"){this.count=i.count,this.latestSelectedBody=i.selectedBody,this.selectedBodyIdx=i.selectedBody?i.selectedBody.index:null,(l=this.onSelectedBody)==null||l.call(this,i.selectedBody),i.trailsUpdated&&i.trailBuf&&(this.trailBuf&&this.trailBuf.buffer!==i.trailBuf.buffer&&(this.spareTrailBuf=this.trailBuf.buffer),this.trailBuf=i.trailBuf,this.trailVertCount=i.trailVertCount,this.pendingTrailsUpload=!0);const d=this.pickResolvers.get(i.requestId);d&&(this.pickResolvers.delete(i.requestId),d({pickedIdx:i.pickedIdx,selectedBody:i.selectedBody}))}}getSimFps(i=performance.now()){return this.simRateCounter.peek(i,800)}resetSimRate(i=performance.now()){this.simRateCounter.reset(i,0)}requestTick(i,s,o,l,d,p){if(this.disposed||this.tickInFlight)return!1;this.tickInFlight=!0;const M=[],m=this.spareRenderBuf??void 0,f=this.spareTrailBuf??void 0;m&&(M.push(m),this.spareRenderBuf=null),f&&(M.push(f),this.spareTrailBuf=null);const c={type:"tick",playing:i,timeStepScale:s,fpsSmoothed:o,visual:kr(l),cameraDir:d,wantStats:p,spareRenderBuf:m,spareTrailBuf:f};return this.worker.postMessage(c,M),!0}reset(i,s,o){this.config={...i},this.regime=gi(this.config),this.count=this.regime.effectiveBodies,this.selectedBodyIdx=null,this.latestSelectedBody=null,this.simRateCounter.reset(performance.now(),0),this.tickInFlight=!0;const l={type:"reset",config:this.config,visual:kr(s),cameraDir:o};this.worker.postMessage(l)}stepOnce(i,s,o,l){if(this.disposed)return;this.tickInFlight=!0;const d=[],p=this.spareRenderBuf??void 0,M=this.spareTrailBuf??void 0;p&&(d.push(p),this.spareRenderBuf=null),M&&(d.push(M),this.spareTrailBuf=null);const m={type:"stepOnce",timeStepScale:i,fpsSmoothed:s,visual:kr(o),cameraDir:l,spareRenderBuf:p,spareTrailBuf:M};this.worker.postMessage(m,d)}updateVisualProps(i,s,o){if(this.disposed)return;const l={type:"setVisual",props:i,visual:kr(s),cameraDir:o};this.worker.postMessage(l)}clearSelection(i,s){if(this.selectedBodyIdx=null,this.latestSelectedBody=null,this.disposed)return;const o={type:"clearSelection",visual:kr(i),cameraDir:s};this.worker.postMessage(o)}addStar(i,s,o,l,d,p,M,m,f,c,S){if(this.disposed)return;this.tickInFlight=!0;const g={type:"addStar",x:i,y:s,z:o,vx:l,vy:d,vz:p,massMultiplier:M,isBlackHole:m,fpsSmoothed:f,visual:kr(c),cameraDir:S};this.worker.postMessage(g)}addStarCluster(i,s,o,l,d,p,M,m,f,c,S){if(this.disposed)return;this.tickInFlight=!0;const g={type:"addStarCluster",x:i,y:s,z:o,vx:l,vy:d,vz:p,clusterCount:M,totalMassMultiplier:m,fpsSmoothed:f,visual:kr(c),cameraDir:S};this.worker.postMessage(g)}pickBodyAtScreen(i,s,o,l,d,p,M){const m=this.nextPickId++;return new Promise(f=>{this.pickResolvers.set(m,f);const c={type:"pickBody",requestId:m,clientX:i,clientY:s,rect:{left:o.left,top:o.top,width:o.width,height:o.height},viewProj:new Float32Array(l),hitRadiusPx:d,visual:kr(p),cameraDir:M};this.worker.postMessage(c)})}predictTrajectory(i,s,o,l,d,p,M=32){var b;const m=this.regime.G,f=this.regime.radiusPhys,c=this.regime.baryonMass,S=Math.max(.15*f,((b=this.latestStats)==null?void 0:b.halfMassRadius)||.5*f),g=m*this.regime.dmWeight*this.config.darkMatterRatio*c,w=.72*f,R=.25*(f/32),B=(A,C,y)=>{const T=A*A+C*C+y*y,F=Math.sqrt(T+R*R),I=F+S;let z=-(m*c)/(I*I*F);if(g>0){const N=F+w;z+=-g/(N*N*F)}return[A*z,C*z,y*z]},P=this.regime.tDyn*.95/Math.max(1,M);return Ka([i,s,o],[l,d,p],B,P,M)}consumeFlashes(){if(this.pendingFlashes.length===0)return[];const i=this.pendingFlashes;return this.pendingFlashes=[],i}dispose(){this.disposed=!0,this.pickResolvers.clear(),this.worker.terminate()}}function R0(h,i){return h.starCount===i.starCount&&h.particleCount===i.particleCount&&h.cloudRadius===i.cloudRadius&&h.initialSpin===i.initialSpin&&h.turbulence===i.turbulence&&h.clumpiness===i.clumpiness&&h.darkMatterRatio===i.darkMatterRatio&&h.gasCooling===i.gasCooling&&h.cloudFlattening===i.cloudFlattening&&h.massDistribution===i.massDistribution&&h.massRatioMax===i.massRatioMax&&h.imfSlope===i.imfSlope&&(h.morphology??"cloud")===(i.morphology??"cloud")&&h.seed===i.seed}const b0=(Va+gt*2)*2*7,zn=[{kind:"star",label:"Star (1×)",mult:1,title:"Standard star (1× average mass)"},{kind:"heavy",label:"Giant (25×)",mult:25,title:"Massive blue giant (25× mass)"},{kind:"black-hole",label:"Black Hole (10k×)",mult:1e4,title:"Relativistic black hole with photon ring (10,000× mass)"},{kind:"cluster",label:"Cluster (120)",mult:60,title:"Gravitationally bound 120-star mini cluster"}];function k0(){const h=Oe.useRef(null),i=Oe.useRef(null),s=Oe.useRef(null),o=Oe.useRef(null),l=Oe.useRef(null),d=Oe.useRef(null),p=Oe.useRef(new Float32Array(Ut.particleCount*7)),M=Oe.useRef(new Float32Array(b0)),[m,f]=Oe.useState(Ut),[c,S]=Oe.useState(Ut),[g,w]=Oe.useState("milky-way"),[R,B]=Oe.useState(!1),[P,b]=Oe.useState(Oh),[A,C]=Oe.useState(!0),[y,T]=Oe.useState(1),[F,I]=Oe.useState(!0),[z,N]=Oe.useState(!1),[Y,K]=Oe.useState("star"),[W,X]=Oe.useState(null),[q,H]=Oe.useState(null),[D,V]=Oe.useState(!1),[_,j]=Oe.useState(null),G=Oe.useRef(null),[k,U]=Oe.useState(()=>({timeValue:0,timeUnit:"Myr",baseDt:1.5,maxTrailDuration:9e3,epochDuration:1500,phase:"Protogalactic Cloud",fps:60,starCount:Ut.starCount,particleCount:Ut.particleCount,starsPerBody:Ut.starCount/Ut.particleCount,solverMode:"pm",backend:"webgl2",adaptiveFactor:1,regimeKind:"galaxy",lengthUnit:"kpc",diskFlatness:.45,halfMassRadius:18,peakRotationKmS:120,angularMomentumZ:0,massMin:1,massMax:12,massMedian:1.5,massRatioActual:12,massHistogram:new Array(16).fill(0),rotationCurve:new Array(16).fill(0),rotationCurveKeplerian:new Array(16).fill(0),virialRatio:1,totalEnergy:0,energyDriftPct:0,mergedCount:0})),Q=Oe.useRef(A);Q.current=A;const te=Oe.useRef(y);te.current=y;const J=Oe.useRef(P);J.current=P;const ne=Oe.useRef(z);ne.current=z;const oe=Oe.useRef(Y);oe.current=Y;const le=Oe.useRef(null),pe=Oe.useMemo(()=>!R0(c,m),[c,m]),me=Oe.useCallback(()=>{var ie,se,ye,Pe,Me;(ie=i.current)==null||ie.selectBody(null),(ye=s.current)==null||ye.clearSelection(J.current,((se=l.current)==null?void 0:se.forwardDir)??[0,0,-1]),(Pe=o.current)==null||Pe.selectBody(null),(Me=l.current)==null||Me.setLockedTarget(null),H(null)},[]),ae=Oe.useCallback((ie,se=!0)=>{var he,we,Le,Ne,rt;(he=l.current)==null||he.setLockedTarget(null),H(null);const ye=i.current;if(ye){const Ze=ye.regime.radiusPhys;ye.reset(ie),se&&Math.abs(ye.regime.radiusPhys-Ze)>.05&&((we=l.current)==null||we.setPreset("oblique",ye.regime.radiusPhys)),f({...ie}),U(ye.getLatestStats(60));return}const Pe=s.current;if(Pe){const Ze=Pe.regime.radiusPhys;Pe.reset(ie,J.current,((Le=l.current)==null?void 0:Le.forwardDir)??[0,0,-1]),se&&Math.abs(Pe.regime.radiusPhys-Ze)>.05&&((Ne=l.current)==null||Ne.setPreset("oblique",Pe.regime.radiusPhys)),f({...ie});return}const Me=o.current;if(!Me)return;const xe=Me.regime.radiusPhys;Me.reset(ie),p.current.length<Me.count*7&&(p.current=new Float32Array(Me.count*7)),se&&Math.abs(Me.regime.radiusPhys-xe)>.05&&((rt=l.current)==null||rt.setPreset("oblique",Me.regime.radiusPhys)),f({...ie}),U(Me.getStats(60))},[]),ue=Oe.useCallback(()=>{ae(c,pe)},[c,pe,ae]),Se=Oe.useCallback((ie,se)=>{S(ye=>({...ye,[ie]:se})),w(null)},[]),be=Oe.useCallback(()=>{R&&S(ie=>(ae(ie,!0),ie))},[R,ae]),Ce=Oe.useCallback(ie=>{const se={...c,starCount:ie,morphology:void 0};ie===2?(se.darkMatterRatio=0,se.gasCooling=0,se.clumpiness=0,se.cloudFlattening=0,se.turbulence=.05):ie<=25?(se.darkMatterRatio=0,se.gasCooling=0,se.clumpiness=0):ie<=1e5?(se.darkMatterRatio=0,se.gasCooling=0):c.starCount<=1e5&&c.darkMatterRatio===0&&(se.darkMatterRatio=Ut.darkMatterRatio,se.gasCooling=Ut.gasCooling,se.clumpiness=Ut.clumpiness,se.cloudFlattening=Ut.cloudFlattening),S(se),w(null),ae(se,!0)},[c,ae]),Fe=Oe.useCallback(ie=>{var Me,xe;const se=Oa.find(he=>he.id===ie);if(!se)return;const ye={...Ut,...se.config};w(se.id),S(ye),ae(ye,!1);const Pe=((Me=i.current??s.current??o.current)==null?void 0:Me.regime.radiusPhys)??ye.cloudRadius;(xe=l.current)==null||xe.setPreset("oblique",Pe)},[ae]),ke=Oe.useCallback(()=>{var xe,he;const ie=i.current;if(ie){C(!1);const we=ie.regime.dtPhys*te.current;ie.stepBatch(we,1),U(Le=>ie.getLatestStats(Le.fps)),ie.pollStats(60,U),ie.selectedBodyIdx!==null&&ie.pollSelectedBody(Le=>{var Ne;(Ne=l.current)==null||Ne.setLockedTarget(Le.worldPos),H(Le)});return}const se=s.current;if(se){C(!1),se.stepOnce(te.current,60,J.current,((xe=l.current)==null?void 0:xe.forwardDir)??[0,0,-1]);return}const ye=o.current;if(!ye)return;C(!1);const Pe=ye.regime.dtPhys*te.current;ye.step(Pe),ye.mergersEnabled&&ye.count>128&&ye.resolveMergers(),U(we=>ye.getStats(we.fps));const Me=ye.getSelectedBodyInfo();Me&&((he=l.current)==null||he.setLockedTarget(Me.worldPos),H(Me))},[]),Ie=Oe.useCallback((ie,se)=>{var ye,Pe,Me,xe;if(ie==="adaptiveTimestep"){const he=!!se;o.current&&(o.current.adaptiveTimestep=he),i.current&&(i.current.adaptiveTimestep=he)}else if(ie==="shortRangeP3M"){const he=!!se;o.current&&(o.current.shortRangeP3M=he),i.current&&(i.current.shortRangeP3M=he)}else if(ie==="relativisticGR"){const he=!!se;o.current&&(o.current.relativisticGR=he),i.current&&(i.current.relativisticGR=he)}else if(ie==="corotatingFrame"){const he=!!se;o.current&&(o.current.corotatingFrame=he),(ye=l.current)==null||ye.setCorotate(he)}else if(ie==="mergersEnabled"){const he=!!se;o.current&&(o.current.mergersEnabled=he),i.current&&(i.current.mergersEnabled=he)}else if(ie==="mergeRadiusKpc"){const he=Number(se);o.current&&(o.current.mergeRadiusKpc=he),i.current&&(i.current.mergeRadiusKpc=he)}else if(ie==="trailDurationFrac"){const he=Number(se);(Pe=o.current)==null||Pe.setTrailDurationFrac(he),(Me=i.current)==null||Me.setTrailDurationFrac(he)}if(s.current){const he={...J.current,[ie]:se};s.current.updateVisualProps({[ie]:se},he,((xe=l.current)==null?void 0:xe.forwardDir)??[0,0,-1])}b(he=>({...he,[ie]:se}))},[]),Ve=Oe.useCallback(ie=>{var ye,Pe;const se=((ye=i.current??s.current??o.current)==null?void 0:ye.regime.radiusPhys)??32;(Pe=l.current)==null||Pe.setPreset(ie,se)},[]);return Oe.useEffect(()=>{const ie=h.current;if(!ie)return;const se=new u0;l.current=se;let ye=!1,Pe=0;return(async()=>{const xe=await Ja.create(ie,Ut,()=>ye);if(ye){xe==null||xe.dispose();return}if(xe){i.current=xe,xe.setTrailDurationFrac(J.current.trailDurationFrac),xe.shortRangeP3M=J.current.shortRangeP3M,xe.relativisticGR=J.current.relativisticGR,xe.mergersEnabled=J.current.mergersEnabled,xe.mergeRadiusKpc=J.current.mergeRadiusKpc,V(xe.isHdrActive()),se.setPreset("oblique",xe.regime.radiusPhys),U(xe.getLatestStats(60));let De=performance.now(),Be=De,tt=De;const Xe=new Hs(60);let ve=2,Ge=6;const $e=_e=>{if(ye)return;const He=Math.min(.08,Math.max(.001,(_e-De)/1e3));De=_e;const qe=Xe.tick(_e,400),Ke=Ia("direct",xe.count,te.current,!0),xt=Ia("pm",xe.count,te.current,!0);if(Ge=Math.min(Ge,Ke),ve=Math.min(ve,xt),He<.019?(ve=Math.min(xt,Math.max(ve+1,Math.ceil(ve*1.25))),Ge=Math.min(Ke,Math.max(Ge+2,Math.ceil(Ge*1.25)))):He>.028&&(ve=Math.max(1,Math.floor(ve*.65)),Ge=Math.max(1,Math.floor(Ge*.65))),Q.current){xe.adaptiveTimestep=J.current.adaptiveTimestep;const dt=xe.regime.dtPhys*te.current,ht=xe.regime.solverMode==="direct"?Ge:ve;xe.stepBatch(dt,ht)}if(xe.selectedBodyIdx!==null){xe.pollSelectedBody(ht=>{se.setLockedTarget(ht.worldPos)});const dt=xe.getSelectedBodyInfo();dt&&se.setLockedTarget(dt.worldPos)}const{aspect:St}=xe.resize(),qt=J.current;se.update(He,qt.autoOrbit,St),xe.render(se,qt);const Mt=G.current;if(Mt){const dt=xe.getSelectedBodyInfo(),ht=dt?se.worldToScreen(dt.worldPos[0],dt.worldPos[1],dt.worldPos[2],{width:ie.clientWidth,height:ie.clientHeight}):null;ht?(Mt.style.opacity="1",Mt.style.transform=`translate3d(${ht.x}px, ${ht.y}px, 0) translate(-50%, -50%)`):Mt.style.opacity="0"}_e-Be>150?(Be=_e,xe.pollStats(qe,U)):_e-tt>85&&(tt=_e,U(xe.getLatestStats(qe)),xe.selectedBodyIdx!==null&&H(xe.getSelectedBodyInfo())),Pe=requestAnimationFrame($e)};Pe=requestAnimationFrame($e);return}let he;try{he=new B0(ie),d.current=he,V(he.isHdrActive())}catch(De){j(De instanceof Error?De.message:"Failed to initialize WebGPU or WebGL2");return}if(typeof Worker<"u"){const De=new P0(Ut,J.current,se.forwardDir);s.current=De,se.setPreset("oblique",De.regime.radiusPhys);let Be=performance.now(),tt=Be,Xe=Be,ve=Q.current;const Ge=new Hs(60);De.onStats=_e=>{if(ye)return;const He=performance.now(),qe=Ge.peek(He),Ke=Q.current?De.getSimFps(He):0;U({..._e,fps:qe,simFps:Q.current&&Ke>0?Ke:void 0}),De.selectedBodyIdx!==null&&H(De.latestSelectedBody)},De.onSelectedBody=_e=>{!ye&&_e&&se.setLockedTarget(_e.worldPos)};const $e=_e=>{if(ye)return;const He=Math.min(.08,Math.max(.001,(_e-Be)/1e3));Be=_e;const qe=Ge.tick(_e,400),Ke=Q.current;Ke!==ve&&(ve=Ke,De.resetSimRate(_e),Ke||U(Ct=>({...Ct,fps:qe,simFps:void 0})));const xt=J.current,St=De.latestSelectedBody;St&&se.setLockedTarget(St.worldPos);const{aspect:qt}=he.resize();se.update(He,xt.autoOrbit,qt);const Mt=G.current;if(Mt){const Ct=St?se.worldToScreen(St.worldPos[0],St.worldPos[1],St.worldPos[2],{width:ie.clientWidth,height:ie.clientHeight}):null;Ct?(Mt.style.opacity="1",Mt.style.transform=`translate3d(${Ct.x}px, ${Ct.y}px, 0) translate(-50%, -50%)`):Mt.style.opacity="0"}const dt=De.consumeFlashes();dt.length>0&&he.triggerMergerFlashes(dt),De.renderBuf&&(he.render(De.renderBuf,De.count,se.viewProj,xt,De.regime.radiusPhys,De.trailBuf??void 0,De.trailVertCount,De.pendingParticlesUpload,De.pendingTrailsUpload),De.pendingParticlesUpload=!1,De.pendingTrailsUpload=!1);const ht=Ke&&_e-tt>85;if(De.requestTick(Ke,te.current,qe,xt,se.forwardDir,ht)&&ht&&(tt=_e),_e-Xe>250){Xe=_e;const Ct=Ke?De.getSimFps(_e):0;U($t=>({...$t,fps:qe,simFps:Ke&&Ct>0?Ct:void 0}))}Pe=requestAnimationFrame($e)};Pe=requestAnimationFrame($e);return}const we=new Rp(Ut);o.current=we,we.setTrailDurationFrac(J.current.trailDurationFrac),we.shortRangeP3M=J.current.shortRangeP3M,we.relativisticGR=J.current.relativisticGR,we.corotatingFrame=J.current.corotatingFrame,we.mergersEnabled=J.current.mergersEnabled,we.mergeRadiusKpc=J.current.mergeRadiusKpc,se.setPreset("oblique",we.regime.radiusPhys),U(we.getStats(60));let Le=performance.now(),Ne=Le;const rt=new Hs(60);let Ze=0;const vt=De=>{if(ye)return;const Be=Math.min(.08,Math.max(.001,(De-Le)/1e3));Le=De;const tt=rt.tick(De,400);if(Q.current){we.adaptiveTimestep=J.current.adaptiveTimestep;const qe=we.regime.dtPhys*te.current,Ke=Ia(we.regime.solverMode,we.count,te.current,!1),xt=performance.now();let St=0;do we.step(qe),St++;while(St<Ke&&performance.now()-xt<12);we.mergersEnabled&&we.count>128&&(we.count<=1e5||++Ze%3===0)&&we.resolveMergers()}const Xe=we.getSelectedBodyInfo();Xe&&se.setLockedTarget(Xe.worldPos);const{aspect:ve}=he.resize(),Ge=J.current;se.update(Be,Ge.autoOrbit,ve);const $e=G.current;if($e){const qe=Xe?se.worldToScreen(Xe.worldPos[0],Xe.worldPos[1],Xe.worldPos[2],{width:ie.clientWidth,height:ie.clientHeight}):null;qe?($e.style.opacity="1",$e.style.transform=`translate3d(${qe.x}px, ${qe.y}px, 0) translate(-50%, -50%)`):$e.style.opacity="0"}p.current.length<we.count*7&&(p.current=new Float32Array(we.count*7)),we.packRenderBuffer(p.current,Ge.colorMode,se.forwardDir);const _e=we.packTrailBuffer(M.current,Ge.trailDurationFrac*we.regime.maxTrailDuration,Ge.showTrails),He=we.consumeMergerFlashes();He.length>0&&he.triggerMergerFlashes(He),he.render(p.current,we.count,se.viewProj,Ge,we.regime.radiusPhys,M.current,_e),De-Ne>85&&(Ne=De,U(we.getStats(tt)),we.selectedBodyIdx!==null&&H(we.getSelectedBodyInfo())),Pe=requestAnimationFrame(vt)};Pe=requestAnimationFrame(vt)})(),()=>{var xe,he,we;ye=!0,cancelAnimationFrame(Pe),(xe=i.current)==null||xe.dispose(),i.current=null,(he=s.current)==null||he.dispose(),s.current=null,(we=d.current)==null||we.dispose(),d.current=null}},[]),Oe.useEffect(()=>{const ie=h.current;if(!ie)return;let se=!1,ye=!1,Pe=0,Me=0,xe=0,he=0,we=0,Le=0;const Ne=Be=>{if(xe=Be.clientX,he=Be.clientY,we=Be.button,Le=0,ne.current&&Be.button===0){const tt=l.current,Xe=i.current??s.current??o.current;if(!tt||!Xe)return;const ve=ie.getBoundingClientRect(),Ge=tt.screenToWorldOnPlane(Be.clientX,Be.clientY,ve),$e=Xe.predictTrajectory(Ge[0],Ge[1],Ge[2],0,0,0,28),_e=[{x:Be.clientX,y:Be.clientY}];for(let qe=0;qe<$e.length;qe+=3){const Ke=tt.worldToScreen($e[qe],$e[qe+1],$e[qe+2],ve);Ke&&_e.push({x:ve.left+Ke.x,y:ve.top+Ke.y})}const He={startX:Be.clientX,startY:Be.clientY,currX:Be.clientX,currY:Be.clientY,startWorld:Ge,currWorld:Ge,vx:0,vy:0,vz:0,speedKmS:0,isStationary:!0,previewPoints:_e};le.current=He,X(He),ie.setPointerCapture(Be.pointerId);return}se=!0,ye=Be.button===2&&!ne.current||Be.shiftKey,Pe=Be.clientX,Me=Be.clientY,l.current&&(l.current.isInteracting=!0),ie.setPointerCapture(Be.pointerId)},rt=Be=>{if(le.current){const ve=l.current,Ge=i.current??s.current??o.current;if(!ve||!Ge)return;const $e=ie.getBoundingClientRect(),_e=ve.screenToWorldOnPlane(Be.clientX,Be.clientY,$e),He=le.current,Ke=Math.hypot(Be.clientX-He.startX,Be.clientY-He.startY)<4,xt=1.4/Math.max(1e-6,Ge.regime.tDyn),St=Ke?0:(_e[0]-He.startWorld[0])*xt,qt=Ke?0:(_e[1]-He.startWorld[1])*xt,Mt=Ke?0:(_e[2]-He.startWorld[2])*xt,dt=Math.hypot(St,qt,Mt)*Ge.regime.velToKmS,ht=Ge.predictTrajectory(He.startWorld[0],He.startWorld[1],He.startWorld[2],St,qt,Mt,32),sr=[{x:He.startX,y:He.startY}];for(let $t=0;$t<ht.length;$t+=3){const qi=ve.worldToScreen(ht[$t],ht[$t+1],ht[$t+2],$e);qi&&sr.push({x:$e.left+qi.x,y:$e.top+qi.y})}const Ct={...He,currX:Be.clientX,currY:Be.clientY,currWorld:_e,vx:St,vy:qt,vz:Mt,speedKmS:dt,isStationary:Ke,previewPoints:sr};le.current=Ct,X(Ct);return}if(!se||!l.current)return;Le=Math.max(Le,Math.hypot(Be.clientX-xe,Be.clientY-he));const tt=Be.clientX-Pe,Xe=Be.clientY-Me;Pe=Be.clientX,Me=Be.clientY,ye?l.current.pan(tt,Xe):l.current.orbit(-tt*.0065,Xe*.0055)},Ze=Be=>{var Xe;if(le.current){const ve=le.current;le.current=null,X(null),ie.hasPointerCapture(Be.pointerId)&&ie.releasePointerCapture(Be.pointerId);const Ge=zn.find(_e=>_e.kind===oe.current)??zn[0],$e=i.current;if($e)Ge.kind==="cluster"?$e.addStarCluster(ve.startWorld[0],ve.startWorld[1],ve.startWorld[2],ve.vx,ve.vy,ve.vz,120,Ge.mult):$e.addStar(ve.startWorld[0],ve.startWorld[1],ve.startWorld[2],ve.vx,ve.vy,ve.vz,Ge.mult,{isBlackHole:Ge.kind==="black-hole"}),U(_e=>$e.getLatestStats(_e.fps));else if(s.current){const _e=s.current,He=((Xe=l.current)==null?void 0:Xe.forwardDir)??[0,0,-1];Ge.kind==="cluster"?_e.addStarCluster(ve.startWorld[0],ve.startWorld[1],ve.startWorld[2],ve.vx,ve.vy,ve.vz,120,Ge.mult,60,J.current,He):_e.addStar(ve.startWorld[0],ve.startWorld[1],ve.startWorld[2],ve.vx,ve.vy,ve.vz,Ge.mult,Ge.kind==="black-hole",60,J.current,He)}else if(o.current){const _e=o.current;Ge.kind==="cluster"?_e.addStarCluster(ve.startWorld[0],ve.startWorld[1],ve.startWorld[2],ve.vx,ve.vy,ve.vz,120,Ge.mult):_e.addStar(ve.startWorld[0],ve.startWorld[1],ve.startWorld[2],ve.vx,ve.vy,ve.vz,Ge.mult,{isBlackHole:Ge.kind==="black-hole"}),U(He=>_e.getStats(He.fps))}return}const tt=se&&we===0&&!ye&&!ne.current&&Le<5&&Math.hypot(Be.clientX-xe,Be.clientY-he)<5;if(se=!1,l.current&&(l.current.isInteracting=!1),ie.hasPointerCapture(Be.pointerId)&&ie.releasePointerCapture(Be.pointerId),tt&&l.current){const ve=l.current,Ge=ie.getBoundingClientRect(),$e=i.current;if($e)$e.pickBodyAtScreen(Be.clientX,Be.clientY,Ge,ve,22).then(_e=>{var He;_e!==null?($e.selectBody(_e),$e.pollSelectedBody(qe=>{var Ke;(Ke=l.current)==null||Ke.setLockedTarget(qe.worldPos),H(qe)})):$e.selectedBodyIdx!==null&&($e.selectBody(null),(He=l.current)==null||He.setLockedTarget(null),H(null))});else if(s.current)s.current.pickBodyAtScreen(Be.clientX,Be.clientY,Ge,ve.viewProj,22,J.current,ve.forwardDir).then(({pickedIdx:He,selectedBody:qe})=>{var Ke,xt;He!==null&&qe?((Ke=l.current)==null||Ke.setLockedTarget(qe.worldPos),H(qe)):((xt=l.current)==null||xt.setLockedTarget(null),H(null))});else if(o.current){const _e=o.current,He=_e.pickBodyAtScreen(Be.clientX,Be.clientY,Ge,ve.viewProj,22);if(He!==null){_e.selectBody(He);const qe=_e.getSelectedBodyInfo();qe&&(ve.setLockedTarget(qe.worldPos),H(qe))}else _e.selectedBodyIdx!==null&&(_e.selectBody(null),ve.setLockedTarget(null),H(null))}}},vt=Be=>{if(Be.preventDefault(),!l.current)return;const tt=Math.exp(Be.deltaY*.0011);l.current.zoom(tt)},De=Be=>Be.preventDefault();return ie.addEventListener("pointerdown",Ne),ie.addEventListener("pointermove",rt),ie.addEventListener("pointerup",Ze),ie.addEventListener("pointercancel",Ze),ie.addEventListener("wheel",vt,{passive:!1}),ie.addEventListener("contextmenu",De),()=>{ie.removeEventListener("pointerdown",Ne),ie.removeEventListener("pointermove",rt),ie.removeEventListener("pointerup",Ze),ie.removeEventListener("pointercancel",Ze),ie.removeEventListener("wheel",vt),ie.removeEventListener("contextmenu",De)}},[]),Oe.useEffect(()=>{const ie=se=>{var Pe;const ye=(Pe=se.target)==null?void 0:Pe.tagName;(ye==="INPUT"||ye==="SELECT"||ye==="TEXTAREA")&&(se.code!=="Space"||ye!=="INPUT"||se.target.type==="range")||(se.code==="Space"?(se.preventDefault(),C(Me=>!Me)):se.key==="r"||se.key==="R"?ue():se.key==="h"||se.key==="H"?I(Me=>!Me):se.key==="a"||se.key==="A"?N(Me=>!Me):se.key==="Escape"&&(le.current||ne.current?(le.current=null,X(null),N(!1)):me()))};return window.addEventListener("keydown",ie),()=>window.removeEventListener("keydown",ie)},[ue,me]),L.jsxs("div",{style:{position:"relative",width:"100vw",height:"100vh"},children:[L.jsx("canvas",{ref:h,style:{display:"block",width:"100%",height:"100%",cursor:z?"crosshair":"grab",touchAction:"none"}}),L.jsx("div",{ref:G,style:{position:"fixed",left:0,top:0,width:34,height:34,pointerEvents:"none",opacity:0,zIndex:12,willChange:"transform"},children:L.jsxs("svg",{width:"34",height:"34",viewBox:"0 0 34 34",children:[L.jsx("circle",{cx:"17",cy:"17",r:"13",fill:"none",stroke:"#38bdf8",strokeWidth:"1.4",strokeDasharray:"5 4",opacity:"0.92"}),L.jsx("circle",{cx:"17",cy:"17",r:"6",fill:"none",stroke:"#fbbf24",strokeWidth:"1.2",opacity:"0.85"}),L.jsx("line",{x1:"17",y1:"0",x2:"17",y2:"5",stroke:"#38bdf8",strokeWidth:"1.4"}),L.jsx("line",{x1:"17",y1:"29",x2:"17",y2:"34",stroke:"#38bdf8",strokeWidth:"1.4"}),L.jsx("line",{x1:"0",y1:"17",x2:"5",y2:"17",stroke:"#38bdf8",strokeWidth:"1.4"}),L.jsx("line",{x1:"29",y1:"17",x2:"34",y2:"17",stroke:"#38bdf8",strokeWidth:"1.4"})]})}),q&&L.jsxs("div",{className:"hud-glass","data-testid":"selected-star-banner",style:{position:"fixed",bottom:112,left:F?"calc(50% - 166px)":"50%",transform:"translateX(-50%)",maxWidth:F?"calc(100vw - 364px)":"calc(100vw - 32px)",borderRadius:12,padding:"7px 12px",display:"flex",flexWrap:"wrap",alignItems:"center",gap:10,zIndex:23,borderColor:"rgba(56, 189, 248, 0.45)",whiteSpace:"nowrap"},children:[L.jsxs("span",{style:{display:"inline-flex",alignItems:"center",gap:6,fontSize:12,fontWeight:600,color:"#38bdf8"},children:[L.jsx(bh,{size:14}),"Following Star #",q.index+1]}),L.jsxs("span",{className:"font-mono-num",style:{fontSize:11.5,color:"#cbd5e1"},children:[q.speedKmS.toFixed(q.speedKmS<20?1:0)," ","km/s · r = ",q.distFromOrigin.toFixed(1)," ",k.lengthUnit," ·"," ",(q.mass/Math.max(1e-18,k.massMedian)).toFixed(2),"× mass ·"," ",P.corotatingFrame?"Corotating":"Co-moving"]}),L.jsxs("button",{type:"button",className:`hud-btn ${P.corotatingFrame?"hud-btn-active":""}`,onClick:()=>Ie("corotatingFrame",!P.corotatingFrame),title:"Rotate camera and orbital trails with this star's orbital angular motion (reveals L4/L5 Lagrange & spiral patterns)",style:{padding:"3px 9px",fontSize:11,borderRadius:7},children:[L.jsx(Eh,{size:12}),L.jsx("span",{children:"Corotate"})]}),L.jsxs("button",{type:"button",className:"hud-btn",onClick:me,title:"Stop following star and return camera target (Esc)",style:{padding:"3px 9px",fontSize:11,borderRadius:7,borderColor:"rgba(248, 113, 113, 0.35)",color:"#fca5a5"},children:[L.jsx(jc,{size:12}),L.jsx("span",{children:"Unfollow"})]})]}),W&&L.jsxs("svg",{style:{position:"fixed",inset:0,width:"100vw",height:"100vh",pointerEvents:"none",zIndex:15},children:[L.jsxs("defs",{children:[L.jsx("marker",{id:"launch-arrow-head",markerWidth:"8",markerHeight:"8",refX:"6",refY:"3.5",orient:"auto",children:L.jsx("polygon",{points:"0 0, 8 3.5, 0 7",fill:"#fbbf24"})}),L.jsxs("radialGradient",{id:"launch-star-glow",cx:"50%",cy:"50%",r:"50%",children:[L.jsx("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:"1"}),L.jsx("stop",{offset:"45%",stopColor:"#38bdf8",stopOpacity:"0.85"}),L.jsx("stop",{offset:"100%",stopColor:"#38bdf8",stopOpacity:"0"})]})]}),L.jsx("circle",{cx:W.startX,cy:W.startY,r:18,fill:"url(#launch-star-glow)"}),L.jsx("circle",{cx:W.startX,cy:W.startY,r:4.5,fill:"#ffffff",stroke:"#38bdf8",strokeWidth:1.5}),W.previewPoints.length>1&&L.jsx("polyline",{fill:"none",stroke:Y==="black-hole"?"#f59e0b":"#38bdf8",strokeWidth:1.8,strokeDasharray:"5 4",strokeLinecap:"round",opacity:.78,points:W.previewPoints.map(ie=>`${ie.x.toFixed(1)},${ie.y.toFixed(1)}`).join(" ")}),!W.isStationary&&L.jsxs(L.Fragment,{children:[L.jsx("line",{x1:W.startX,y1:W.startY,x2:W.currX,y2:W.currY,stroke:"#38bdf8",strokeWidth:2.2,markerEnd:"url(#launch-arrow-head)"}),L.jsx("line",{x1:W.currX,y1:W.currY,x2:W.currX+(W.currX-W.startX)*.45,y2:W.currY+(W.currY-W.startY)*.45,stroke:"#fbbf24",strokeWidth:1.2,strokeDasharray:"4 4",opacity:.55})]})]}),W&&L.jsx("div",{className:"hud-glass font-mono-num",style:{position:"fixed",left:Math.min(window.innerWidth-190,W.currX+16),top:Math.max(16,W.currY-18),padding:"4px 9px",borderRadius:8,fontSize:11.5,fontWeight:600,color:"#f8fafc",pointerEvents:"none",zIndex:16,whiteSpace:"nowrap"},children:(()=>{const ie=zn.find(se=>se.kind===Y)??zn[0];return W.isStationary?`0 km/s (drop) · ${ie.label}`:`${W.speedKmS.toFixed(W.speedKmS<20?1:0)} km/s · ${ie.label}`})()}),L.jsxs("button",{type:"button",className:`hud-btn hud-glass ${z?"hud-btn-primary":""}`,onClick:()=>N(ie=>!ie),title:"Click & drag on space to add stars (A)",style:{position:"fixed",top:16,right:126,padding:"8px 12px",zIndex:25},children:[z?L.jsx(jc,{size:15}):L.jsx(Fh,{size:15}),L.jsx("span",{children:z?"Done Adding":"Add Star"})]}),z&&L.jsxs("div",{className:"hud-glass",style:{position:"fixed",bottom:q?162:112,left:F?"calc(50% - 166px)":"50%",transform:"translateX(-50%)",maxWidth:F?"calc(100vw - 364px)":"calc(100vw - 32px)",borderRadius:12,padding:"7px 12px",display:"flex",flexWrap:"wrap",alignItems:"center",gap:10,zIndex:22},children:[L.jsx("span",{style:{fontSize:11.5,color:"#e2e8f0",fontWeight:500},children:"Click & drag to launch star · Right-drag to orbit"}),L.jsxs("div",{style:{display:"flex",alignItems:"center",gap:4},children:[L.jsx("span",{style:{fontSize:11,color:"#94a3b8",marginRight:2},children:"Spawn:"}),zn.map(ie=>L.jsx("button",{type:"button",className:`hud-btn ${Y===ie.kind?"hud-btn-active":""}`,onClick:()=>K(ie.kind),title:ie.title,style:{padding:"3px 8px",fontSize:11,borderRadius:6},children:ie.label},ie.kind))]})]}),_&&L.jsxs("div",{className:"hud-glass",style:{position:"fixed",top:"50%",left:"50%",transform:"translate(-50%, -50%)",padding:20,borderRadius:12,maxWidth:420,color:"#fca5a5",zIndex:40},children:[L.jsx("strong",{children:"GPU Renderer Unavailable"}),L.jsx("p",{style:{margin:"8px 0 0",fontSize:13,color:"#cbd5e1"},children:_})]}),L.jsx(mp,{stats:k,effectiveDt:k.baseDt*y,hudVisible:F,onToggleHud:()=>I(ie=>!ie)}),L.jsx(op,{stats:k,hudVisible:F}),F&&L.jsxs(L.Fragment,{children:[L.jsx(sp,{draftConfig:c,activePresetId:g,autoApplyOnRelease:R,visualConfig:P,maxTrailDuration:k.maxTrailDuration,timeUnit:k.timeUnit,activeBodies:k.particleCount,backend:k.backend,hdrActive:D,onUpdateDraft:Se,onReleaseSlider:be,onQuickSetStarCount:Ce,onSelectPreset:Fe,onToggleAutoApply:B,onUpdateVisual:Ie}),L.jsx(cp,{playing:A,timeValue:k.timeValue,timeUnit:k.timeUnit,baseDt:k.baseDt,epochDuration:k.epochDuration,regimeKind:k.regimeKind,timeStepScale:y,autoOrbit:P.autoOrbit,hasPendingChanges:pe,onTogglePlay:()=>C(ie=>!ie),onStepOnce:ke,onReset:ue,onChangeTimeStepScale:T,onSelectCameraPreset:Ve,onToggleAutoOrbit:()=>Ie("autoOrbit",!P.autoOrbit)})]})]})}vh.createRoot(document.getElementById("root")).render(L.jsx(Oe.StrictMode,{children:L.jsx(k0,{})}));
