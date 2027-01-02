/* version = "20270103-010147"
   menu.js: the shared engine for restaurant menus that come from a Google Sheet.
   Each restaurant has its own folder with index.html and config.js. Manual: README.md
   Includes: QR Code Generator for JavaScript, Copyright (c) 2009 Kazuhiko Arase, MIT License */
(() => {
"use strict";
const SELF = document.currentScript?.src || "";
(()=>{var v=function(w,x){let s=w,l=j[x],e=null,t=0,u=null,p=[],y={},h=function(r,c){t=s*4+17,e=(function(n){let f=new Array(n);for(let i=0;i<n;i+=1){f[i]=new Array(n);for(let g=0;g<n;g+=1)f[i][g]=null}return f})(t),a(0,0),a(t-7,0),a(0,t-7),k(),P(),R(r,c),s>=7&&E(r),u==null&&(u=$(s,l,p)),m(u,c)},a=function(r,c){for(let n=-1;n<=7;n+=1)if(!(r+n<=-1||t<=r+n))for(let f=-1;f<=7;f+=1)c+f<=-1||t<=c+f||(0<=n&&n<=6&&(f==0||f==6)||0<=f&&f<=6&&(n==0||n==6)||2<=n&&n<=4&&2<=f&&f<=4?e[r+n][c+f]=!0:e[r+n][c+f]=!1)},_=function(){let r=0,c=0;for(let n=0;n<8;n+=1){h(!0,n);let f=O.getLostPoint(y);(n==0||r>f)&&(r=f,c=n)}return c},P=function(){for(let r=8;r<t-8;r+=1)e[r][6]==null&&(e[r][6]=r%2==0);for(let r=8;r<t-8;r+=1)e[6][r]==null&&(e[6][r]=r%2==0)},k=function(){let r=O.getPatternPosition(s);for(let c=0;c<r.length;c+=1)for(let n=0;n<r.length;n+=1){let f=r[c],i=r[n];if(e[f][i]==null)for(let g=-2;g<=2;g+=1)for(let A=-2;A<=2;A+=1)g==-2||g==2||A==-2||A==2||g==0&&A==0?e[f+g][i+A]=!0:e[f+g][i+A]=!1}},E=function(r){let c=O.getBCHTypeNumber(s);for(let n=0;n<18;n+=1){let f=!r&&(c>>n&1)==1;e[Math.floor(n/3)][n%3+t-8-3]=f}for(let n=0;n<18;n+=1){let f=!r&&(c>>n&1)==1;e[n%3+t-8-3][Math.floor(n/3)]=f}},R=function(r,c){let n=l<<3|c,f=O.getBCHTypeInfo(n);for(let i=0;i<15;i+=1){let g=!r&&(f>>i&1)==1;i<6?e[i][8]=g:i<8?e[i+1][8]=g:e[t-15+i][8]=g}for(let i=0;i<15;i+=1){let g=!r&&(f>>i&1)==1;i<8?e[8][t-i-1]=g:i<9?e[8][15-i-1+1]=g:e[8][15-i-1]=g}e[t-8][8]=!r},m=function(r,c){let n=-1,f=t-1,i=7,g=0,A=O.getMaskFunction(c);for(let B=t-1;B>0;B-=2)for(B==6&&(B-=1);;){for(let M=0;M<2;M+=1)if(e[f][B-M]==null){let T=!1;g<r.length&&(T=(r[g]>>>i&1)==1),A(f,B-M)&&(T=!T),e[f][B-M]=T,i-=1,i==-1&&(g+=1,i=7)}if(f+=n,f<0||t<=f){f-=n,n=-n;break}}},Z=function(r,c){let n=0,f=0,i=0,g=new Array(c.length),A=new Array(c.length);for(let b=0;b<c.length;b+=1){let C=c[b].dataCount,L=c[b].totalCount-C;f=Math.max(f,C),i=Math.max(i,L),g[b]=new Array(C);for(let I=0;I<g[b].length;I+=1)g[b][I]=255&r.getBuffer()[I+n];n+=C;let Q=O.getErrorCorrectPolynomial(L),F=K(g[b],Q.getLength()-1).mod(Q);A[b]=new Array(Q.getLength()-1);for(let I=0;I<A[b].length;I+=1){let S=I+F.getLength()-A[b].length;A[b][I]=S>=0?F.getAt(S):0}}let B=0;for(let b=0;b<c.length;b+=1)B+=c[b].totalCount;let M=new Array(B),T=0;for(let b=0;b<f;b+=1)for(let C=0;C<c.length;C+=1)b<g[C].length&&(M[T]=g[C][b],T+=1);for(let b=0;b<i;b+=1)for(let C=0;C<c.length;C+=1)b<A[C].length&&(M[T]=A[C][b],T+=1);return M},$=function(r,c,n){let f=Y.getRSBlocks(r,c),i=G();for(let A=0;A<n.length;A+=1){let B=n[A];i.put(B.getMode(),4),i.put(B.getLength(),O.getLengthInBits(B.getMode(),r)),B.write(i)}let g=0;for(let A=0;A<f.length;A+=1)g+=f[A].dataCount;if(i.getLengthInBits()>g*8)throw"code length overflow. ("+i.getLengthInBits()+">"+g*8+")";for(i.getLengthInBits()+4<=g*8&&i.put(0,4);i.getLengthInBits()%8!=0;)i.putBit(!1);for(;!(i.getLengthInBits()>=g*8||(i.put(236,8),i.getLengthInBits()>=g*8));)i.put(17,8);return Z(i,f)};y.addData=function(r,c){c=c||"Byte";let n=null;switch(c){case"Numeric":n=V(r);break;case"Alphanumeric":n=q(r);break;case"Byte":n=z(r);break;case"Kanji":n=tt(r);break;default:throw"mode:"+c}p.push(n),u=null},y.isDark=function(r,c){if(r<0||t<=r||c<0||t<=c)throw r+","+c;return e[r][c]},y.getModuleCount=function(){return t},y.make=function(){if(s<1){let r=1;for(;r<40;r++){let c=Y.getRSBlocks(r,l),n=G();for(let i=0;i<p.length;i++){let g=p[i];n.put(g.getMode(),4),n.put(g.getLength(),O.getLengthInBits(g.getMode(),r)),g.write(n)}let f=0;for(let i=0;i<c.length;i++)f+=c[i].dataCount;if(n.getLengthInBits()<=f*8)break}s=r}h(!1,_())},y.createTableTag=function(r,c){r=r||2,c=typeof c>"u"?r*4:c;let n="";n+='<table style="',n+=" border-width: 0px; border-style: none;",n+=" border-collapse: collapse;",n+=" padding: 0px; margin: "+c+"px;",n+='">',n+="<tbody>";for(let f=0;f<y.getModuleCount();f+=1){n+="<tr>";for(let i=0;i<y.getModuleCount();i+=1)n+='<td style="',n+=" border-width: 0px; border-style: none;",n+=" border-collapse: collapse;",n+=" padding: 0px; margin: 0px;",n+=" width: "+r+"px;",n+=" height: "+r+"px;",n+=" background-color: ",n+=y.isDark(f,i)?"#000000":"#ffffff",n+=";",n+='"/>';n+="</tr>"}return n+="</tbody>",n+="</table>",n},y.createSvgTag=function(r,c,n,f){let i={};typeof arguments[0]=="object"&&(i=arguments[0],r=i.cellSize,c=i.margin,n=i.alt,f=i.title),r=r||2,c=typeof c>"u"?r*4:c,n=typeof n=="string"?{text:n}:n||{},n.text=n.text||null,n.id=n.text?n.id||"qrcode-description":null,f=typeof f=="string"?{text:f}:f||{},f.text=f.text||null,f.id=f.text?f.id||"qrcode-title":null;let g=y.getModuleCount()*r+c*2,A,B,M,T,b="",C;for(C="l"+r+",0 0,"+r+" -"+r+",0 0,-"+r+"z ",b+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',b+=i.scalable?"":' width="'+g+'px" height="'+g+'px"',b+=' viewBox="0 0 '+g+" "+g+'" ',b+=' preserveAspectRatio="xMinYMin meet"',b+=f.text||n.text?' role="img" aria-labelledby="'+U([f.id,n.id].join(" ").trim())+'"':"",b+=">",b+=f.text?'<title id="'+U(f.id)+'">'+U(f.text)+"</title>":"",b+=n.text?'<description id="'+U(n.id)+'">'+U(n.text)+"</description>":"",b+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',b+='<path d="',M=0;M<y.getModuleCount();M+=1)for(T=M*r+c,A=0;A<y.getModuleCount();A+=1)y.isDark(M,A)&&(B=A*r+c,b+="M"+B+","+T+C);return b+='" stroke="transparent" fill="black"/>',b+="</svg>",b},y.createDataURL=function(r,c){r=r||2,c=typeof c>"u"?r*4:c;let n=y.getModuleCount()*r+c*2,f=c,i=n-c;return ot(n,n,function(g,A){if(f<=g&&g<i&&f<=A&&A<i){let B=Math.floor((g-f)/r),M=Math.floor((A-f)/r);return y.isDark(M,B)?0:1}else return 1})},y.createImgTag=function(r,c,n){r=r||2,c=typeof c>"u"?r*4:c;let f=y.getModuleCount()*r+c*2,i="";return i+="<img",i+=' src="',i+=y.createDataURL(r,c),i+='"',i+=' width="',i+=f,i+='"',i+=' height="',i+=f,i+='"',n&&(i+=' alt="',i+=U(n),i+='"'),i+="/>",i};let U=function(r){let c="";for(let n=0;n<r.length;n+=1){let f=r.charAt(n);switch(f){case"<":c+="&lt;";break;case">":c+="&gt;";break;case"&":c+="&amp;";break;case'"':c+="&quot;";break;default:c+=f;break}}return c},W=function(r){r=typeof r>"u"?2:r;let n=y.getModuleCount()*1+r*2,f=r,i=n-r,g,A,B,M,T,b={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},C={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},L="";for(g=0;g<n;g+=2){for(B=Math.floor((g-f)/1),M=Math.floor((g+1-f)/1),A=0;A<n;A+=1)T="\u2588",f<=A&&A<i&&f<=g&&g<i&&y.isDark(B,Math.floor((A-f)/1))&&(T=" "),f<=A&&A<i&&f<=g+1&&g+1<i&&y.isDark(M,Math.floor((A-f)/1))?T+=" ":T+="\u2588",L+=r<1&&g+1>=i?C[T]:b[T];L+=`
`}return n%2&&r>0?L.substring(0,L.length-n-1)+Array(n+1).join("\u2580"):L.substring(0,L.length-1)};return y.createASCII=function(r,c){if(r=r||1,r<2)return W(c);r-=1,c=typeof c>"u"?r*2:c;let n=y.getModuleCount()*r+c*2,f=c,i=n-c,g,A,B,M,T=Array(r+1).join("\u2588\u2588"),b=Array(r+1).join("  "),C="",L="";for(g=0;g<n;g+=1){for(B=Math.floor((g-f)/r),L="",A=0;A<n;A+=1)M=1,f<=A&&A<i&&f<=g&&g<i&&y.isDark(B,Math.floor((A-f)/r))&&(M=0),L+=M?T:b;for(B=0;B<r;B+=1)C+=L+`
`}return C.substring(0,C.length-1)},y.renderTo2dContext=function(r,c){c=c||2;let n=y.getModuleCount();for(let f=0;f<n;f++)for(let i=0;i<n;i++)r.fillStyle=y.isDark(f,i)?"black":"white",r.fillRect(i*c,f*c,c,c)},y};v.stringToBytes=function(w){let x=[];for(let d=0;d<w.length;d+=1){let o=w.charCodeAt(d);x.push(o&255)}return x};v.createStringToBytes=function(w,x){let d=(function(){let s=nt(w),l=function(){let u=s.read();if(u==-1)throw"eof";return u},e=0,t={};for(;;){let u=s.read();if(u==-1)break;let p=l(),y=l(),h=l(),a=String.fromCharCode(u<<8|p),_=y<<8|h;t[a]=_,e+=1}if(e!=x)throw e+" != "+x;return t})(),o=63;return function(s){let l=[];for(let e=0;e<s.length;e+=1){let t=s.charCodeAt(e);if(t<128)l.push(t);else{let u=d[s.charAt(e)];typeof u=="number"?(u&255)==u?l.push(u):(l.push(u>>>8),l.push(u&255)):l.push(o)}}return l}};var D={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},j={L:1,M:0,Q:3,H:2},N={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},O=(function(){let w=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],x=1335,d=7973,o=21522,s={},l=function(e){let t=0;for(;e!=0;)t+=1,e>>>=1;return t};return s.getBCHTypeInfo=function(e){let t=e<<10;for(;l(t)-l(x)>=0;)t^=x<<l(t)-l(x);return(e<<10|t)^o},s.getBCHTypeNumber=function(e){let t=e<<12;for(;l(t)-l(d)>=0;)t^=d<<l(t)-l(d);return e<<12|t},s.getPatternPosition=function(e){return w[e-1]},s.getMaskFunction=function(e){switch(e){case N.PATTERN000:return function(t,u){return(t+u)%2==0};case N.PATTERN001:return function(t,u){return t%2==0};case N.PATTERN010:return function(t,u){return u%3==0};case N.PATTERN011:return function(t,u){return(t+u)%3==0};case N.PATTERN100:return function(t,u){return(Math.floor(t/2)+Math.floor(u/3))%2==0};case N.PATTERN101:return function(t,u){return t*u%2+t*u%3==0};case N.PATTERN110:return function(t,u){return(t*u%2+t*u%3)%2==0};case N.PATTERN111:return function(t,u){return(t*u%3+(t+u)%2)%2==0};default:throw"bad maskPattern:"+e}},s.getErrorCorrectPolynomial=function(e){let t=K([1],0);for(let u=0;u<e;u+=1)t=t.multiply(K([1,H.gexp(u)],0));return t},s.getLengthInBits=function(e,t){if(1<=t&&t<10)switch(e){case D.MODE_NUMBER:return 10;case D.MODE_ALPHA_NUM:return 9;case D.MODE_8BIT_BYTE:return 8;case D.MODE_KANJI:return 8;default:throw"mode:"+e}else if(t<27)switch(e){case D.MODE_NUMBER:return 12;case D.MODE_ALPHA_NUM:return 11;case D.MODE_8BIT_BYTE:return 16;case D.MODE_KANJI:return 10;default:throw"mode:"+e}else if(t<41)switch(e){case D.MODE_NUMBER:return 14;case D.MODE_ALPHA_NUM:return 13;case D.MODE_8BIT_BYTE:return 16;case D.MODE_KANJI:return 12;default:throw"mode:"+e}else throw"type:"+t},s.getLostPoint=function(e){let t=e.getModuleCount(),u=0;for(let h=0;h<t;h+=1)for(let a=0;a<t;a+=1){let _=0,P=e.isDark(h,a);for(let k=-1;k<=1;k+=1)if(!(h+k<0||t<=h+k))for(let E=-1;E<=1;E+=1)a+E<0||t<=a+E||k==0&&E==0||P==e.isDark(h+k,a+E)&&(_+=1);_>5&&(u+=3+_-5)}for(let h=0;h<t-1;h+=1)for(let a=0;a<t-1;a+=1){let _=0;e.isDark(h,a)&&(_+=1),e.isDark(h+1,a)&&(_+=1),e.isDark(h,a+1)&&(_+=1),e.isDark(h+1,a+1)&&(_+=1),(_==0||_==4)&&(u+=3)}for(let h=0;h<t;h+=1)for(let a=0;a<t-6;a+=1)e.isDark(h,a)&&!e.isDark(h,a+1)&&e.isDark(h,a+2)&&e.isDark(h,a+3)&&e.isDark(h,a+4)&&!e.isDark(h,a+5)&&e.isDark(h,a+6)&&(u+=40);for(let h=0;h<t;h+=1)for(let a=0;a<t-6;a+=1)e.isDark(a,h)&&!e.isDark(a+1,h)&&e.isDark(a+2,h)&&e.isDark(a+3,h)&&e.isDark(a+4,h)&&!e.isDark(a+5,h)&&e.isDark(a+6,h)&&(u+=40);let p=0;for(let h=0;h<t;h+=1)for(let a=0;a<t;a+=1)e.isDark(a,h)&&(p+=1);let y=Math.abs(100*p/t/t-50)/5;return u+=y*10,u},s})(),H=(function(){let w=new Array(256),x=new Array(256);for(let o=0;o<8;o+=1)w[o]=1<<o;for(let o=8;o<256;o+=1)w[o]=w[o-4]^w[o-5]^w[o-6]^w[o-8];for(let o=0;o<255;o+=1)x[w[o]]=o;let d={};return d.glog=function(o){if(o<1)throw"glog("+o+")";return x[o]},d.gexp=function(o){for(;o<0;)o+=255;for(;o>=256;)o-=255;return w[o]},d})(),K=function(w,x){if(typeof w.length>"u")throw w.length+"/"+x;let d=(function(){let s=0;for(;s<w.length&&w[s]==0;)s+=1;let l=new Array(w.length-s+x);for(let e=0;e<w.length-s;e+=1)l[e]=w[e+s];return l})(),o={};return o.getAt=function(s){return d[s]},o.getLength=function(){return d.length},o.multiply=function(s){let l=new Array(o.getLength()+s.getLength()-1);for(let e=0;e<o.getLength();e+=1)for(let t=0;t<s.getLength();t+=1)l[e+t]^=H.gexp(H.glog(o.getAt(e))+H.glog(s.getAt(t)));return K(l,0)},o.mod=function(s){if(o.getLength()-s.getLength()<0)return o;let l=H.glog(o.getAt(0))-H.glog(s.getAt(0)),e=new Array(o.getLength());for(let t=0;t<o.getLength();t+=1)e[t]=o.getAt(t);for(let t=0;t<s.getLength();t+=1)e[t]^=H.gexp(H.glog(s.getAt(t))+l);return K(e,0).mod(s)},o},Y=(function(){let w=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],x=function(s,l){let e={};return e.totalCount=s,e.dataCount=l,e},d={},o=function(s,l){switch(l){case j.L:return w[(s-1)*4+0];case j.M:return w[(s-1)*4+1];case j.Q:return w[(s-1)*4+2];case j.H:return w[(s-1)*4+3];default:return}};return d.getRSBlocks=function(s,l){let e=o(s,l);if(typeof e>"u")throw"bad rs block @ typeNumber:"+s+"/errorCorrectionLevel:"+l;let t=e.length/3,u=[];for(let p=0;p<t;p+=1){let y=e[p*3+0],h=e[p*3+1],a=e[p*3+2];for(let _=0;_<y;_+=1)u.push(x(h,a))}return u},d})(),G=function(){let w=[],x=0,d={};return d.getBuffer=function(){return w},d.getAt=function(o){let s=Math.floor(o/8);return(w[s]>>>7-o%8&1)==1},d.put=function(o,s){for(let l=0;l<s;l+=1)d.putBit((o>>>s-l-1&1)==1)},d.getLengthInBits=function(){return x},d.putBit=function(o){let s=Math.floor(x/8);w.length<=s&&w.push(0),o&&(w[s]|=128>>>x%8),x+=1},d},V=function(w){let x=D.MODE_NUMBER,d=w,o={};o.getMode=function(){return x},o.getLength=function(e){return d.length},o.write=function(e){let t=d,u=0;for(;u+2<t.length;)e.put(s(t.substring(u,u+3)),10),u+=3;u<t.length&&(t.length-u==1?e.put(s(t.substring(u,u+1)),4):t.length-u==2&&e.put(s(t.substring(u,u+2)),7))};let s=function(e){let t=0;for(let u=0;u<e.length;u+=1)t=t*10+l(e.charAt(u));return t},l=function(e){if("0"<=e&&e<="9")return e.charCodeAt(0)-48;throw"illegal char :"+e};return o},q=function(w){let x=D.MODE_ALPHA_NUM,d=w,o={};o.getMode=function(){return x},o.getLength=function(l){return d.length},o.write=function(l){let e=d,t=0;for(;t+1<e.length;)l.put(s(e.charAt(t))*45+s(e.charAt(t+1)),11),t+=2;t<e.length&&l.put(s(e.charAt(t)),6)};let s=function(l){if("0"<=l&&l<="9")return l.charCodeAt(0)-48;if("A"<=l&&l<="Z")return l.charCodeAt(0)-65+10;switch(l){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+l}};return o},z=function(w){let x=D.MODE_8BIT_BYTE,d=w,o=v.stringToBytes(w),s={};return s.getMode=function(){return x},s.getLength=function(l){return o.length},s.write=function(l){for(let e=0;e<o.length;e+=1)l.put(o[e],8)},s},tt=function(w){let x=D.MODE_KANJI,d=w,o=v.stringToBytes;(function(e,t){let u=o(e);if(u.length!=2||(u[0]<<8|u[1])!=t)throw"sjis not supported."})("\u53CB",38726);let s=o(w),l={};return l.getMode=function(){return x},l.getLength=function(e){return~~(s.length/2)},l.write=function(e){let t=s,u=0;for(;u+1<t.length;){let p=(255&t[u])<<8|255&t[u+1];if(33088<=p&&p<=40956)p-=33088;else if(57408<=p&&p<=60351)p-=49472;else throw"illegal char at "+(u+1)+"/"+p;p=(p>>>8&255)*192+(p&255),e.put(p,13),u+=2}if(u<t.length)throw"illegal char at "+(u+1)},l},J=function(){let w=[],x={};return x.writeByte=function(d){w.push(d&255)},x.writeShort=function(d){x.writeByte(d),x.writeByte(d>>>8)},x.writeBytes=function(d,o,s){o=o||0,s=s||d.length;for(let l=0;l<s;l+=1)x.writeByte(d[l+o])},x.writeString=function(d){for(let o=0;o<d.length;o+=1)x.writeByte(d.charCodeAt(o))},x.toByteArray=function(){return w},x.toString=function(){let d="";d+="[";for(let o=0;o<w.length;o+=1)o>0&&(d+=","),d+=w[o];return d+="]",d},x},et=function(){let w=0,x=0,d=0,o="",s={},l=function(t){o+=String.fromCharCode(e(t&63))},e=function(t){if(t<0)throw"n:"+t;if(t<26)return 65+t;if(t<52)return 97+(t-26);if(t<62)return 48+(t-52);if(t==62)return 43;if(t==63)return 47;throw"n:"+t};return s.writeByte=function(t){for(w=w<<8|t&255,x+=8,d+=1;x>=6;)l(w>>>x-6),x-=6},s.flush=function(){if(x>0&&(l(w<<6-x),w=0,x=0),d%3!=0){let t=3-d%3;for(let u=0;u<t;u+=1)o+="="}},s.toString=function(){return o},s},nt=function(w){let x=w,d=0,o=0,s=0,l={};l.read=function(){for(;s<8;){if(d>=x.length){if(s==0)return-1;throw"unexpected end of file./"+s}let u=x.charAt(d);if(d+=1,u=="=")return s=0,-1;if(u.match(/^\s$/))continue;o=o<<6|e(u.charCodeAt(0)),s+=6}let t=o>>>s-8&255;return s-=8,t};let e=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(t==43)return 62;if(t==47)return 63;throw"c:"+t};return l},rt=function(w,x){let d=w,o=x,s=new Array(w*x),l={};l.setPixel=function(p,y,h){s[y*d+p]=h},l.write=function(p){p.writeString("GIF87a"),p.writeShort(d),p.writeShort(o),p.writeByte(128),p.writeByte(0),p.writeByte(0),p.writeByte(0),p.writeByte(0),p.writeByte(0),p.writeByte(255),p.writeByte(255),p.writeByte(255),p.writeString(","),p.writeShort(0),p.writeShort(0),p.writeShort(d),p.writeShort(o),p.writeByte(0);let y=2,h=t(y);p.writeByte(y);let a=0;for(;h.length-a>255;)p.writeByte(255),p.writeBytes(h,a,255),a+=255;p.writeByte(h.length-a),p.writeBytes(h,a,h.length-a),p.writeByte(0),p.writeString(";")};let e=function(p){let y=p,h=0,a=0,_={};return _.write=function(P,k){if(P>>>k)throw"length over";for(;h+k>=8;)y.writeByte(255&(P<<h|a)),k-=8-h,P>>>=8-h,a=0,h=0;a=P<<h|a,h=h+k},_.flush=function(){h>0&&y.writeByte(a)},_},t=function(p){let y=1<<p,h=(1<<p)+1,a=p+1,_=u();for(let m=0;m<y;m+=1)_.add(String.fromCharCode(m));_.add(String.fromCharCode(y)),_.add(String.fromCharCode(h));let P=J(),k=e(P);k.write(y,a);let E=0,R=String.fromCharCode(s[E]);for(E+=1;E<s.length;){let m=String.fromCharCode(s[E]);E+=1,_.contains(R+m)?R=R+m:(k.write(_.indexOf(R),a),_.size()<4095&&(_.size()==1<<a&&(a+=1),_.add(R+m)),R=m)}return k.write(_.indexOf(R),a),k.write(h,a),k.flush(),P.toByteArray()},u=function(){let p={},y=0,h={};return h.add=function(a){if(h.contains(a))throw"dup key:"+a;p[a]=y,y+=1},h.size=function(){return y},h.indexOf=function(a){return p[a]},h.contains=function(a){return typeof p[a]<"u"},h};return l},ot=function(w,x,d){let o=rt(w,x);for(let t=0;t<x;t+=1)for(let u=0;u<w;u+=1)o.setPixel(u,t,d(u,t));let s=J();o.write(s);let l=et(),e=s.toByteArray();for(let t=0;t<e.length;t+=1)l.writeByte(e[t]);return l.flush(),"data:image/gif;base64,"+l},X=v,st=v.stringToBytes;window.makeQR=X;})();
const makeQR = window.makeQR;

/* ---- Words on the buttons, per language ---- */
const WORDS = {
en:{menu:"Menu",search:"Search the menu",searchThese:"Search these dishes",clear:"Clear search",cats:"Categories",close:"Close",share:"Share this menu",shareText:"Let your friends scan this code with their camera.",send:"Send the link",copy:"Copy the link",copied:"Link copied",sendFail:"Sending did not work. Copy the link instead.",copyHold:"Press and hold the link to copy it.",allergyLink:"Read about allergies",none:"Nothing found for “{q}”",offFilter:"Turn a filter off, or try another word.",tryWord:"Try one ingredient or another word.",filterNote:"You see only dishes marked {x}. Other dishes and drinks may not be marked, so please ask us.",and:"and",one:"1 result",many:"{n} results",sold:"Sold out",new:"New",popular:"Popular",more:"More",noMatch:"No dishes match these filters",noMatch2:"Turn one filter off to see more.",stale:"We could not load the newest version of the menu. Prices can be different. Please ask us.",noMenu:"The menu cannot be loaded now. Please ask us for the menu.",left:"Scroll categories left",right:"Scroll categories right",photo:"Show photo of {x}",inCat:"In {x}",available:"Available {x}",top:"{x}, go to the top",filters:"Filter dishes",lang:"Language",pw:"Enter the password to see this page",open:"Open",pwBad:"This password is not correct.",map:"Show on the map"},
nl:{menu:"Menu",search:"Zoek in het menu",searchThese:"Zoek in deze gerechten",clear:"Wis zoekopdracht",cats:"Categorieën",close:"Sluiten",share:"Deel dit menu",shareText:"Laat je vrienden deze code scannen met hun camera.",send:"Stuur de link",copy:"Kopieer de link",copied:"Link gekopieerd",sendFail:"Versturen is niet gelukt. Kopieer de link.",copyHold:"Houd de link ingedrukt om hem te kopiëren.",allergyLink:"Lees meer over allergieën",none:"Niets gevonden voor “{q}”",offFilter:"Zet een filter uit of probeer een ander woord.",tryWord:"Probeer één ingrediënt of een ander woord.",filterNote:"Je ziet alleen gerechten met de markering {x}. Andere gerechten en dranken zijn misschien niet gemarkeerd, dus vraag het ons.",and:"en",one:"1 resultaat",many:"{n} resultaten",sold:"Uitverkocht",new:"Nieuw",popular:"Populair",more:"Meer",noMatch:"Geen gerechten met deze filters",noMatch2:"Zet een filter uit om meer te zien.",stale:"We konden de nieuwste versie van het menu niet laden. Prijzen kunnen anders zijn. Vraag het ons.",noMenu:"Het menu kan nu niet worden geladen. Vraag ons om het menu.",left:"Categorieën naar links",right:"Categorieën naar rechts",photo:"Toon foto van {x}",inCat:"In {x}",available:"Verkrijgbaar {x}",top:"{x}, naar boven",filters:"Filter gerechten",lang:"Taal",pw:"Vul het wachtwoord in om deze pagina te zien",open:"Openen",pwBad:"Dit wachtwoord klopt niet.",map:"Toon op de kaart"},
de:{menu:"Speisekarte",search:"Gericht suchen",searchThese:"Diese Gerichte durchsuchen",clear:"Suche löschen",cats:"Kategorien",close:"Schließen",share:"Speisekarte teilen",shareText:"Lass deine Freunde diesen Code mit der Kamera scannen.",send:"Link senden",copy:"Link kopieren",copied:"Link kopiert",sendFail:"Senden hat nicht geklappt. Kopiere den Link.",copyHold:"Halte den Link gedrückt, um ihn zu kopieren.",allergyLink:"Mehr zu Allergien",none:"Nichts gefunden für „{q}“",offFilter:"Schalte einen Filter aus oder versuche ein anderes Wort.",tryWord:"Versuche eine Zutat oder ein anderes Wort.",filterNote:"Du siehst nur Gerichte mit der Kennzeichnung {x}. Andere Gerichte und Getränke sind vielleicht nicht gekennzeichnet. Bitte frag uns.",and:"und",one:"1 Ergebnis",many:"{n} Ergebnisse",sold:"Ausverkauft",new:"Neu",popular:"Beliebt",more:"Mehr",noMatch:"Keine Gerichte mit diesen Filtern",noMatch2:"Schalte einen Filter aus, um mehr zu sehen.",stale:"Wir konnten die neueste Version nicht laden. Preise können abweichen. Bitte frag uns.",noMenu:"Die Speisekarte kann gerade nicht geladen werden. Bitte frag uns danach.",left:"Kategorien nach links",right:"Kategorien nach rechts",photo:"Foto von {x} zeigen",inCat:"In {x}",available:"Erhältlich {x}",top:"{x}, nach oben",filters:"Gerichte filtern",lang:"Sprache",pw:"Gib das Passwort ein, um diese Seite zu sehen",open:"Öffnen",pwBad:"Dieses Passwort ist nicht richtig.",map:"Auf der Karte zeigen"},
th:{menu:"เมนู",search:"ค้นหาเมนู",searchThese:"ค้นหาในรายการนี้",clear:"ล้างคำค้นหา",cats:"หมวดหมู่",close:"ปิด",share:"แชร์เมนูนี้",shareText:"ให้เพื่อนสแกนคิวอาร์โค้ดนี้ด้วยกล้อง",send:"ส่งลิงก์",copy:"คัดลอกลิงก์",copied:"คัดลอกลิงก์แล้ว",sendFail:"ส่งไม่สำเร็จ กรุณาคัดลอกลิงก์แทน",copyHold:"กดค้างที่ลิงก์เพื่อคัดลอก",allergyLink:"ข้อมูลเรื่องการแพ้อาหาร",none:"ไม่พบ “{q}”",offFilter:"ปิดตัวกรองหรือลองคำอื่น",tryWord:"ลองค้นหาด้วยวัตถุดิบหรือคำอื่น",filterNote:"แสดงเฉพาะเมนูที่ระบุว่า {x} เมนูและเครื่องดื่มอื่นอาจไม่ได้ระบุไว้ กรุณาสอบถามพนักงาน",and:"และ",one:"พบ 1 รายการ",many:"พบ {n} รายการ",sold:"หมด",new:"ใหม่",popular:"ยอดนิยม",more:"อื่นๆ",noMatch:"ไม่มีเมนูที่ตรงกับตัวกรอง",noMatch2:"ปิดตัวกรองหนึ่งรายการเพื่อดูเพิ่มเติม",stale:"ไม่สามารถโหลดเมนูล่าสุดได้ ราคาอาจเปลี่ยนแปลง กรุณาสอบถามพนักงาน",noMenu:"ไม่สามารถโหลดเมนูได้ในขณะนี้ กรุณาขอเมนูจากพนักงาน",left:"เลื่อนหมวดหมู่ไปทางซ้าย",right:"เลื่อนหมวดหมู่ไปทางขวา",photo:"ดูรูป {x}",inCat:"ในหมวด {x}",available:"มีแบบ {x}",top:"{x} กลับไปด้านบน",filters:"กรองเมนู",lang:"ภาษา",pw:"กรุณาใส่รหัสผ่านเพื่อดูหน้านี้",open:"เปิด",pwBad:"รหัสผ่านไม่ถูกต้อง",map:"ดูบนแผนที่"},
zh:{menu:"菜单",search:"搜索菜单",searchThese:"在这些菜品中搜索",clear:"清除搜索",cats:"分类",close:"关闭",share:"分享菜单",shareText:"让朋友用相机扫描此二维码。",send:"发送链接",copy:"复制链接",copied:"链接已复制",sendFail:"发送失败，请复制链接。",copyHold:"长按链接进行复制。",allergyLink:"查看过敏信息",none:"没有找到“{q}”",offFilter:"请关闭一个筛选条件，或换一个词。",tryWord:"请尝试一种食材或换一个词。",filterNote:"这里只显示标有{x}的菜品。其他菜品和饮料可能没有标注，请咨询我们。",and:"和",one:"1 个结果",many:"{n} 个结果",sold:"已售完",new:"新品",popular:"人气",more:"更多",noMatch:"没有符合筛选条件的菜品",noMatch2:"关闭一个筛选条件以查看更多。",stale:"无法加载最新菜单，价格可能有变动，请咨询我们。",noMenu:"目前无法加载菜单，请向我们索取菜单。",left:"向左滚动分类",right:"向右滚动分类",photo:"查看{x}的照片",inCat:"分类：{x}",available:"可选 {x}",top:"{x}，回到顶部",filters:"筛选菜品",lang:"语言",pw:"请输入密码查看此页面",open:"打开",pwBad:"密码不正确。",map:"在地图上查看"},
fr:{menu:"Menu",search:"Chercher un plat",searchThese:"Rechercher dans ces plats",clear:"Effacer la recherche",cats:"Catégories",close:"Fermer",share:"Partager ce menu",shareText:"Laissez vos amis scanner ce code avec leur appareil photo.",send:"Envoyer le lien",copy:"Copier le lien",copied:"Lien copié",sendFail:"L'envoi n'a pas fonctionné. Copiez plutôt le lien.",copyHold:"Appuyez et maintenez le lien pour le copier.",allergyLink:"En savoir plus sur les allergies",none:"Rien trouvé pour « {q} »",offFilter:"Désactivez un filtre ou essayez un autre mot.",tryWord:"Essayez un ingrédient ou un autre mot.",filterNote:"Vous ne voyez que les plats marqués {x}. Les autres plats et boissons peuvent ne pas être signalés, merci de nous le demander.",and:"et",one:"1 résultat",many:"{n} résultats",sold:"Épuisé",new:"Nouveau",popular:"Populaire",more:"Plus",noMatch:"Aucun plat ne correspond à ces filtres",noMatch2:"Désactivez un filtre pour en voir davantage.",stale:"Nous n'avons pas pu charger la dernière version du menu. Les prix peuvent être différents. Veuillez nous demander.",noMenu:"Le menu ne peut pas être chargé pour le moment. Demandez-nous le menu.",left:"Faire défiler les catégories vers la gauche",right:"Faire défiler les catégories vers la droite",photo:"Afficher la photo : {x}",inCat:"Dans {x}",available:"Disponible {x}",top:"{x}, retour en haut",filters:"Filtrer les plats",lang:"Langue",pw:"Entrez le mot de passe pour voir cette page",open:"Ouvrir",pwBad:"Ce mot de passe n'est pas correct.",map:"Afficher sur la carte"},
es:{menu:"Menú",search:"Buscar en el menú",searchThese:"Buscar en estos platos",clear:"Borrar búsqueda",cats:"Categorías",close:"Cerrar",share:"Comparte este menú",shareText:"Deja que tus amigos escaneen este código con su cámara.",send:"Enviar el enlace",copy:"Copiar el enlace",copied:"Enlace copiado",sendFail:"No se pudo enviar. Copia el enlace.",copyHold:"Mantén pulsado el enlace para copiarlo.",allergyLink:"Más información sobre alergias",none:"No se encontró nada para “{q}”",offFilter:"Desactiva un filtro o prueba con otra palabra.",tryWord:"Prueba con un ingrediente u otra palabra.",filterNote:"Solo ves los platos marcados como {x}. Es posible que otros platos y bebidas no estén marcados, así que pregúntanos.",and:"y",one:"1 resultado",many:"{n} resultados",sold:"Agotado",new:"Nuevo",popular:"Popular",more:"Más",noMatch:"Ningún plato coincide con estos filtros",noMatch2:"Desactiva un filtro para ver más.",stale:"No pudimos cargar la versión más reciente del menú. Los precios pueden ser diferentes. Pregúntanos.",noMenu:"El menú no se puede cargar ahora. Pídenos el menú.",left:"Categorías a la izquierda",right:"Categorías a la derecha",photo:"Mostrar foto: {x}",inCat:"En {x}",available:"Disponible {x}",top:"{x}, volver arriba",filters:"Filtrar platos",lang:"Idioma",pw:"Introduce la contraseña para ver esta página",open:"Abrir",pwBad:"Esta contraseña no es correcta.",map:"Mostrar en el mapa"},
it:{menu:"Menu",search:"Cerca nel menù",searchThese:"Cerca tra questi piatti",clear:"Cancella ricerca",cats:"Categorie",close:"Chiudi",share:"Condividi questo menù",shareText:"Lascia che i tuoi amici scansionino questo codice con la loro fotocamera.",send:"Invia il link",copy:"Copia il link",copied:"Link copiato",sendFail:"L'invio non è riuscito. Copia il link.",copyHold:"Tieni premuto il link per copiarlo.",allergyLink:"Informazioni sulle allergie",none:"Nessun risultato per “{q}”",offFilter:"Disattiva un filtro o prova un'altra parola.",tryWord:"Prova un ingrediente o un'altra parola.",filterNote:"Vedi solo i piatti contrassegnati come {x}. Altri piatti e bevande potrebbero non essere contrassegnati, quindi chiedi a noi.",and:"e",one:"1 risultato",many:"{n} risultati",sold:"Esaurito",new:"Nuovo",popular:"Popolare",more:"Altro",noMatch:"Nessun piatto corrisponde a questi filtri",noMatch2:"Disattiva un filtro per vederne di più.",stale:"Non è stato possibile caricare la versione più recente del menù. I prezzi possono essere diversi. Chiedi a noi.",noMenu:"Il menù non può essere caricato ora. Chiedici il menù.",left:"Categorie a sinistra",right:"Categorie a destra",photo:"Mostra foto: {x}",inCat:"In {x}",available:"Disponibile {x}",top:"{x}, torna su",filters:"Filtra i piatti",lang:"Lingua",pw:"Inserisci la password per vedere questa pagina",open:"Apri",pwBad:"Questa password non è corretta.",map:"Mostra sulla mappa"},
ja:{menu:"メニュー",search:"メニューを検索",searchThese:"この中から検索",clear:"検索をクリア",cats:"カテゴリー",close:"閉じる",share:"このメニューをシェア",shareText:"友達にカメラでこのコードをスキャンしてもらいましょう。",send:"リンクを送る",copy:"リンクをコピー",copied:"リンクをコピーしました",sendFail:"送信できませんでした。リンクをコピーしてください。",copyHold:"リンクを長押ししてコピーします。",allergyLink:"アレルギーについて",none:"「{q}」は見つかりませんでした",offFilter:"フィルターをオフにするか、別の言葉をお試しください。",tryWord:"食材名や別の言葉をお試しください。",filterNote:"「{x}」と表示された料理のみを表示しています。他の料理や飲み物には表示がない場合がありますので、スタッフにお尋ねください。",and:"・",one:"1件",many:"{n}件",sold:"売り切れ",new:"新着",popular:"人気",more:"その他",noMatch:"条件に合う料理がありません",noMatch2:"フィルターを1つオフにしてください。",stale:"最新のメニューを読み込めませんでした。価格が異なる場合があります。スタッフにお尋ねください。",noMenu:"メニューを読み込めません。スタッフにメニューをお求めください。",left:"カテゴリを左にスクロール",right:"カテゴリを右にスクロール",photo:"{x}の写真を見る",inCat:"カテゴリー：{x}",available:"{x}あり",top:"{x}、ページの先頭へ",filters:"料理を絞り込む",lang:"言語",pw:"このページを表示するにはパスワードを入力してください",open:"開く",pwBad:"パスワードが正しくありません。",map:"地図上に表示"},
ko:{menu:"메뉴",search:"메뉴 검색",searchThese:"이 요리에서 검색",clear:"검색 지우기",cats:"카테고리",close:"닫기",share:"이 메뉴 공유",shareText:"친구가 카메라로 이 코드를 스캔할 수 있습니다.",send:"링크 보내기",copy:"링크 복사",copied:"링크가 복사되었습니다",sendFail:"전송하지 못했습니다. 링크를 복사하세요.",copyHold:"링크를 길게 눌러 복사하세요.",allergyLink:"알레르기 안내",none:"'{q}'에 대한 검색결과가 없습니다.",offFilter:"필터를 끄거나 다른 단어를 사용해 보세요.",tryWord:"한 가지 재료나 다른 단어를 사용해 보세요.",filterNote:"{x} 표시가 있는 요리만 보입니다. 다른 요리와 음료에는 표시가 없을 수 있으니 직원에게 문의해 주세요.",and:"및",one:"결과 1개",many:"결과 {n}개",sold:"품절",new:"신메뉴",popular:"인기",more:"기타",noMatch:"필터와 일치하는 요리가 없습니다",noMatch2:"더 보려면 필터 하나를 끄세요.",stale:"최신 메뉴를 불러올 수 없습니다. 가격이 다를 수 있으니 직원에게 문의해 주세요.",noMenu:"지금은 메뉴를 불러올 수 없습니다. 직원에게 메뉴를 요청해 주세요.",left:"카테고리를 왼쪽으로 스크롤",right:"카테고리를 오른쪽으로 스크롤",photo:"{x} 사진 보기",inCat:"카테고리: {x}",available:"선택 가능: {x}",top:"{x}, 맨 위로",filters:"요리 필터",lang:"언어",pw:"이 페이지를 보려면 비밀번호를 입력하세요",open:"열기",pwBad:"비밀번호가 올바르지 않습니다.",map:"지도에 표시"},
ru:{menu:"Меню",search:"Поиск в меню",searchThese:"Поиск среди этих блюд",clear:"Очистить поиск",cats:"Категории",close:"Закрыть",share:"Поделиться меню",shareText:"Друзья могут отсканировать этот код камерой.",send:"Отправить ссылку",copy:"Скопировать ссылку",copied:"Ссылка скопирована",sendFail:"Не удалось отправить. Скопируйте ссылку.",copyHold:"Нажмите и удерживайте ссылку, чтобы скопировать ее.",allergyLink:"Об аллергии",none:"Ничего не найдено по запросу «{q}»",offFilter:"Отключите фильтр или попробуйте другое слово.",tryWord:"Попробуйте название продукта или другое слово.",filterNote:"Вы видите только блюда с пометкой «{x}». Другие блюда и напитки могут быть не отмечены, поэтому спросите нас.",and:"и",one:"1 результат",many:"Результатов: {n}",sold:"Закончилось",new:"Новинка",popular:"Популярное",more:"Ещё",noMatch:"Нет блюд для этих фильтров",noMatch2:"Отключите один фильтр, чтобы увидеть больше.",stale:"Не удалось загрузить последнюю версию меню. Цены могут отличаться. Спросите нас.",noMenu:"Меню сейчас не загружается. Попросите меню у нас.",left:"Категории влево",right:"Категории вправо",photo:"Показать фото: {x}",inCat:"Категория: {x}",available:"Возможно: {x}",top:"{x}, наверх",filters:"Фильтр блюд",lang:"Язык",pw:"Введите пароль, чтобы увидеть эту страницу",open:"Открыть",pwBad:"Неверный пароль.",map:"Показать на карте"}
};
/* The warning with every automatic translation, and the allergy labels: written by hand, never translated automatically */
const AUTO = {
"en": [
"Automatic translation. Only the original menu ({x}) is binding. Do you have an allergy, want to be sure about something or have another question? We are happy to help!",
"Show the original menu",
"Translating…",
"The translation does not work now. You see the original menu."
],
"nl": [
"Automatisch vertaald. Alleen het originele menu ({x}) is bindend. Heb je een allergie, wil je iets zeker weten of heb je andere vragen? We helpen je graag!",
"Toon het originele menu",
"Bezig met vertalen…",
"De vertaling werkt nu niet. Je ziet het originele menu."
],
"de": [
"Automatisch übersetzt. Verbindlich ist nur die Originalkarte ({x}). Hast du eine Allergie, möchtest du etwas genau wissen oder hast du andere Fragen? Wir helfen dir gern!",
"Originalkarte zeigen",
"Wird übersetzt…",
"Die Übersetzung funktioniert gerade nicht. Du siehst die Originalkarte."
],
"th": [
"แปลโดยอัตโนมัติ เมนูต้นฉบับ ({x}) เท่านั้นที่ถือเป็นข้อมูลที่ถูกต้อง หากแพ้อาหาร ต้องการความแน่ใจ หรือมีคำถามอื่นๆ เรายินดีช่วยเหลือ!",
"ดูเมนูต้นฉบับ",
"กำลังแปล…",
"ไม่สามารถแปลได้ในขณะนี้ คุณกำลังดูเมนูต้นฉบับ"
],
"zh": [
"自动翻译，仅以原版菜单（{x}）为准。如果您有过敏、想确认某些信息或有其他问题，我们很乐意为您提供帮助！",
"查看原版菜单",
"正在翻译…",
"目前无法翻译，您看到的是原版菜单。"
],
"fr": [
"Traduction automatique. Seul le menu original ({x}) fait foi. Vous avez une allergie, un doute ou une autre question ? Nous vous aidons avec plaisir !",
"Voir le menu original",
"Traduction en cours…",
"La traduction ne fonctionne pas pour le moment. Vous voyez le menu original."
],
"es": [
"Traducción automática. Solo el menú original ({x}) es vinculante. ¿Tienes alguna alergia, quieres asegurarte de algo o tienes otras preguntas? ¡Te ayudamos con mucho gusto!",
"Ver el menú original",
"Traduciendo…",
"La traducción no funciona ahora. Ves el menú original."
],
"it": [
"Traduzione automatica. Fa fede solo il menù originale ({x}). Hai un'allergia, vuoi essere sicuro di qualcosa o hai altre domande? Ti aiutiamo volentieri!",
"Mostra il menù originale",
"Traduzione in corso…",
"La traduzione non funziona ora. Vedi il menù originale."
],
"ja": [
"自動翻訳です。正式な内容は原文メニュー（{x}）のみです。アレルギーのある方、確認したいことやご質問のある方は、お気軽にスタッフへお声がけください！",
"原文メニューを見る",
"翻訳中…",
"現在翻訳できません。原文メニューを表示しています。"
],
"ko": [
"자동 번역입니다. 원본 메뉴({x})만 효력이 있습니다. 알레르기가 있거나 확인하고 싶은 점, 다른 질문이 있으시면 기꺼이 도와드리겠습니다!",
"원본 메뉴 보기",
"번역 중…",
"지금은 번역할 수 없습니다. 원본 메뉴가 표시됩니다."
],
"ru": [
"Автоматический перевод. Действительно только оригинальное меню ({x}). У вас аллергия, хотите что-то уточнить или есть другие вопросы? Мы с радостью поможем!",
"Показать оригинальное меню",
"Перевод…",
"Перевод сейчас не работает. Вы видите оригинальное меню."
]
};
for (const l in AUTO) ["auto","orig","busy","trFail"].forEach((k, i) => { WORDS[l][k] = AUTO[l][i]; });
const LABELS = {"gluten-free": {"nl": "Glutenvrij", "de": "Glutenfrei", "th": "ไม่มีกลูเตน", "zh": "无麸质", "fr": "Sans gluten", "es": "Sin gluten", "it": "Senza glutine", "ja": "グルテンフリー", "ko": "글루텐 프리", "ru": "Без глютена"}, "nut-free": {"nl": "Zonder noten", "de": "Ohne Nüsse", "th": "ไม่มีถั่ว", "zh": "不含坚果", "fr": "Sans fruits à coque", "es": "Sin frutos secos", "it": "Senza frutta a guscio", "ja": "ナッツ不使用", "ko": "견과류 무첨가", "ru": "Без орехов"}, "vegan": {"nl": "Vegan", "de": "Vegan", "th": "วีแกน", "zh": "纯素", "fr": "Végan", "es": "Vegano", "it": "Vegano", "ja": "ヴィーガン", "ko": "비건", "ru": "Веган"}, "spicy": {"nl": "Pittig", "de": "Scharf", "th": "เผ็ด", "zh": "辣", "fr": "Épicé", "es": "Picante", "it": "Piccante", "ja": "辛い", "ko": "매운맛", "ru": "Острое"}};
const NAMES = {en:"English",nl:"Nederlands",de:"Deutsch",th:"ไทย",zh:"中文",fr:"Français",it:"Italiano",es:"Español",ja:"日本語",ko:"한국어",ru:"Русский"};

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const NS = "http://www.w3.org/2000/svg";
const svgUse = (id, cls) => { const s = document.createElementNS(NS,"svg"), u = document.createElementNS(NS,"use"); s.setAttribute("class",cls); s.setAttribute("aria-hidden","true"); u.setAttribute("href","#"+id); s.append(u); return s; };
const icon = id => svgUse(id, "ico");
function norm(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’‘]/g,"'"); }
const slug = s => norm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const txt = v => String(v ?? "").trim();

/* ---- Settings: config.js goes over these standard values ---- */
let C = {};
const STANDARD = {
  name:"Menu", title:"", logo:"", heroPhotos:[], intro:"", notice:"", allergyLine:"", allergyTitle:"", filterWarning:"",
  price:{format:"{price}", decimals:0}, sheet:{id:"", menu:"Menu", categories:"Categories", photos:"Photos", info:"Info"}, live:true, snapshot:null,
  theme:{background:"#1b1b22", surface:"#282833", accent:"#ffb454", onAccent:"#1b1b22", heading:"", text:"#ffffff", muted:"#c6c6d0", line:"#55556a", alert:"#ff8d78"},
  fonts:{heading:"Fraunces:wght@700", body:"Figtree:wght@400..700"}, photoShape:"circle", ornament:"none",
  languages:["en"], autoTranslate:false, filters:[], share:true, map:"", legal:""
};
function setConfig(c){ C = {...STANDARD, ...c}; for (const k of ["price","sheet","theme","fonts"]) C[k] = {...STANDARD[k], ...(c[k] || {})}; if (!C.languages.length) C.languages = ["en"]; }
let lang = "en";
/* A text in config.js is one text, or one text per language: {en:"…", th:"…"} */
const base = () => C.languages[0];
const L = v => v && typeof v === "object" ? (v[lang] ?? tr(v[base()] ?? Object.values(v)[0] ?? "")) : tr(v ?? "");
/* Name of a filter: from config.js, else from the checked list above, else translated */
const F = f => f.label && typeof f.label === "object" && f.label[lang] ? f.label[lang] : LABELS[String(f.label && typeof f.label === "string" ? f.label : f.column).toLowerCase()]?.[lang] ?? L(f.label || f.column);

/* ---- Automatic translation with Google Translate ----
   Order: text from the sheet, for example "Item (th)", then the automatic translation, then the original text.
   Whole sentences are sent, not loose ingredients: loose words lose their meaning ("dates" becomes "appointments"). */
/* Menu words that Google translates wrongly ("Mains" becomes the mains electricity, "Shakes" becomes trembles): fixed by hand */
const DISHES = {"mains": {"nl": "Hoofdgerechten", "de": "Hauptgerichte", "fr": "Plats principaux", "es": "Platos principales", "it": "Piatti principali", "th": "อาหารจานหลัก", "zh": "主菜", "ja": "メイン料理", "ko": "메인 요리", "ru": "Основные блюда"},
"sides": {"nl": "Bijgerechten", "de": "Beilagen", "fr": "Accompagnements", "es": "Guarniciones", "it": "Contorni", "th": "เครื่องเคียง", "zh": "配菜", "ja": "サイドメニュー", "ko": "사이드 메뉴", "ru": "Гарниры"},
"side orders": {"nl": "Bijgerechten", "de": "Beilagen", "fr": "Accompagnements", "es": "Guarniciones", "it": "Contorni", "th": "เครื่องเคียง", "zh": "配菜", "ja": "サイドメニュー", "ko": "사이드 메뉴", "ru": "Гарниры"},
"shakes": {"nl": "Shakes", "de": "Shakes", "fr": "Shakes", "es": "Batidos", "it": "Frappè", "th": "เชค", "zh": "奶昔", "ja": "シェイク", "ko": "셰이크", "ru": "Шейки"},
"power shakes": {"nl": "Powershakes", "de": "Powershakes", "fr": "Power shakes", "es": "Batidos energéticos", "it": "Power shake", "th": "พาวเวอร์เชค", "zh": "能量奶昔", "ja": "パワーシェイク", "ko": "파워 셰이크", "ru": "Энергетические шейки"},
"power bowls": {"nl": "Power bowls", "de": "Power Bowls", "fr": "Power bowls", "es": "Power bowls", "it": "Power bowl", "th": "พาวเวอร์โบวล์", "zh": "能量碗", "ja": "パワーボウル", "ko": "파워볼", "ru": "Пауэр-боулы"},
"smoothie bowls": {"nl": "Smoothiebowls", "de": "Smoothie-Bowls", "fr": "Smoothie bowls", "es": "Smoothie bowls", "it": "Smoothie bowl", "th": "สมูทตี้โบวล์", "zh": "冰沙碗", "ja": "スムージーボウル", "ko": "스무디볼", "ru": "Смузи-боулы"},
"wraps": {"nl": "Wraps", "de": "Wraps", "fr": "Wraps", "es": "Wraps", "it": "Wrap", "th": "แรป", "zh": "卷饼", "ja": "ラップサンド", "ko": "랩", "ru": "Роллы в лепёшке"},
"hot wraps": {"nl": "Warme wraps", "de": "Warme Wraps", "fr": "Wraps chauds", "es": "Wraps calientes", "it": "Wrap caldi", "th": "แรปร้อน", "zh": "热卷饼", "ja": "ホットラップサンド", "ko": "따뜻한 랩", "ru": "Горячие роллы в лепёшке"},
"finger food": {"nl": "Fingerfood", "de": "Fingerfood", "fr": "Amuse-bouches", "es": "Para picar", "it": "Finger food", "th": "ของทานเล่น", "zh": "小吃", "ja": "フィンガーフード", "ko": "핑거푸드", "ru": "Закуски"},
"featured specials": {"nl": "Onze specials", "de": "Unsere Specials", "fr": "Nos spécialités du moment", "es": "Especiales de la casa", "it": "Le nostre specialità", "th": "เมนูพิเศษแนะนำ", "zh": "精选特色菜", "ja": "おすすめスペシャル", "ko": "추천 스페셜", "ru": "Особые блюда"},
"iced thai herbal drinks": {"nl": "Koude Thaise kruidendranken", "de": "Kalte thailändische Kräutergetränke", "fr": "Boissons thaïes glacées aux herbes", "es": "Bebidas tailandesas frías de hierbas", "it": "Bevande fredde thailandesi alle erbe", "th": "เครื่องดื่มสมุนไพรไทยเย็น", "zh": "冰泰式草本饮品", "ja": "タイのハーブアイスドリンク", "ko": "태국 허브 아이스 음료", "ru": "Холодные тайские травяные напитки"},
"vegetable rolls": {"nl": "Groenterolletjes", "de": "Gemüserollen", "fr": "Rouleaux aux légumes", "es": "Rollitos de verduras", "it": "Involtini di verdure", "th": "ปอเปี๊ยะผัก", "zh": "蔬菜卷", "ja": "野菜ロール", "ko": "채소 롤", "ru": "Овощные роллы"},
"potato fries": {"nl": "Friet", "de": "Pommes frites", "fr": "Frites", "es": "Patatas fritas", "it": "Patatine fritte", "th": "เฟรนช์ฟรายส์", "zh": "薯条", "ja": "フライドポテト", "ko": "감자튀김", "ru": "Картофель фри"},
"toasted bread and rice crackers": {"nl": "Geroosterd brood en rijstcrackers", "de": "Geröstetes Brot und Reiscracker", "fr": "Pain grillé et galettes de riz", "es": "Pan tostado y tortitas de arroz", "it": "Pane tostato e cracker di riso", "th": "ขนมปังปิ้งและข้าวเกรียบ", "zh": "烤面包和米饼", "ja": "トーストとライスクラッカー", "ko": "토스트와 쌀 크래커", "ru": "Поджаренный хлеб и рисовые крекеры"}};
const CODE = {zh:"zh-CN"}, known = {}, missing = new Set(), failed = {};
const isAuto = () => C.autoTranslate && lang !== base();
function book(l){ if (!known[l]) { known[l] = new Map(); failed[l] = new Set(); try { known[l] = new Map(JSON.parse(store(":tr2:" + l) || "[]")); } catch {} } return known[l]; }
function tr(s){ s = txt(s); if (!s || !isAuto() || !/\p{L}/u.test(s)) return s; const w = base() === "en" && DISHES[s.toLowerCase()]?.[lang]; if (w) return w; const t = book(lang).get(s); if (t) return t; if (!failed[lang].has(s)) missing.add(s); return s; }
async function ask(l, list){
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000), b = new URLSearchParams(); list.forEach(q => b.append("q", q));
  try { const r = await fetch(`https://translate.googleapis.com/translate_a/t?client=gtx&sl=${CODE[base()] || base()}&tl=${CODE[l] || l}&format=text`, {method:"POST", body:b, signal:ctl.signal, credentials:"omit"}); if (!r.ok) throw fail("translate", "HTTP " + r.status); const a = await r.json(); return list.map((_, i) => txt(Array.isArray(a[i]) ? a[i][0] : a[i])); }
  finally { clearTimeout(t); }
}
async function translate(l, list){
  const m = book(l), parts = []; let p = [], n = 0, errors = 0;
  for (const s of list) { if (p.length && (n + s.length > 3000 || p.length >= 50)) { parts.push(p); p = []; n = 0; } p.push(s); n += s.length; } if (p.length) parts.push(p);
  const one = async q => { let left = q; for (let k = 0; k < 2 && left.length; k++) { try { const a = await ask(l, left), miss = []; a.forEach((x, i) => x ? m.set(left[i], x) : miss.push(left[i])); left = miss; } catch (e) { if (k) { errors++; console.warn("[Menu] Translation: " + e.message); } } } left.forEach(s => failed[l].add(s)); };
  for (let i = 0; i < parts.length; i += 3) await Promise.all(parts.slice(i, i + 3).map(one));
  store(":tr2:" + l, JSON.stringify([...m])); return errors < parts.length;
}
let turn = 0;
async function render(){
  missing.clear(); const now = ++turn, l = lang, draws = () => { words(); if (DATA) { setData(DATA); drawInfo(); draw(); } };
  draws(); if (!missing.size) return;
  $("busy").textContent = T("busy"); const ok = await translate(l, [...missing]); if (now !== turn) return;
  $("busy").textContent = ok ? "" : T("trFail"); const y = scrollY; draws(); scrollTo({top:y, behavior:"instant"});
}
const T = (k, o = {}) => { let s = C.words?.[lang]?.[k] ?? WORDS[lang]?.[k] ?? WORDS.en[k]; for (const x in o) s = s.replace("{" + x + "}", o[x]); return s; };
const money = v => { const s = typeof v === "number" ? v.toLocaleString(lang === "th" ? "en" : lang, {minimumFractionDigits:Number.isInteger(v) && !C.price.decimals ? 0 : C.price.decimals, maximumFractionDigits:C.price.decimals || 2}) : txt(v); return s === "" ? "" : C.price.format.replace("{price}", s); };

/* ---- Google Sheet ---- */
/* Every problem gets a clear type in the browser console: timeout, unreachable, structure or photo. */
const fail = (type, msg) => Object.assign(new Error(msg), {type});
const report = (e, what) => console.warn(`[Menu] ${what}: ${e.type || "unexpected"}: ${e.message}`);
/* Google returns the first tab when a tab name does not exist, so check the headers. */
function need(t, tab, heads){ const miss = heads.filter(h => !t.head.some(x => x.toLowerCase() === h.toLowerCase())); if (miss.length) throw fail("structure", `The tab ${tab} is missing or has no column ${miss.join(", ")}`); return t; }
async function sheet(id, name, tq){
  const p = new URLSearchParams({tqx:"out:json", headers:"1", sheet:name}); if (tq) p.set("tq", tq);
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?${p}`, {signal:ctl.signal, credentials:"omit"});
    if (!r.ok) throw fail("unreachable", "Google Sheets answered HTTP " + r.status);
    const s = await r.text(); let j;
    try { j = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); } catch { throw fail("unreachable", "No data received. Check that everyone with the link can view the sheet"); }
    if (j.status === "error") throw fail("structure", `${name}: ${j.errors?.[0]?.detailed_message || "Sheet error"}`);
    const all = j.table.cols.map(c => txt(c.label)), keep = all.map((h, i) => i).filter(i => all[i]);
    return {head:keep.map(i => all[i]), rows:j.table.rows.map(r => keep.map(i => r.c[i]?.v ?? "")).filter(r => r.some(v => v !== ""))};
  } catch (e) {
    if (e.type) throw e;
    if (e.name === "AbortError") throw fail("timeout", `No answer for the tab ${name} in 12 seconds`);
    if (e instanceof TypeError) throw fail("unreachable", navigator.onLine ? "Google Sheets cannot be reached, or the sheet is not shared" : "This device is offline");
    throw e;
  } finally { clearTimeout(t); }
}
/* More restaurants in one sheet: each has its own menu tab. In Categories and Info, the column Restaurant holds the name of that tab. Empty = all restaurants. */
function mine(t, tab){
  const at = t.head.findIndex(h => h.toLowerCase() === "restaurant"); if (at < 0) return t;
  const own = v => !txt(v) || txt(v).split(/[;,]/).some(x => norm(x.trim()) === norm(tab)), cut = r => r.filter((_, i) => i !== at);
  return {head:cut(t.head), rows:t.rows.filter(r => own(r[at])).map(cut), shared:true};
}
async function loadLive(s){
  let [menu, cats, info] = await Promise.all([sheet(s.id, s.menu), sheet(s.id, s.categories), sheet(s.id, s.info)]);
  need(menu, s.menu, ["Category","Item","Price"]); need(cats, s.categories, ["Category","Group"]); need(info, s.info, ["Title","Text"]);
  cats = mine(cats, s.menu); info = mine(info, s.menu);
  if (cats.shared) {   // a renamed tab gives the dishes of the first restaurant: stop when most categories are unknown
    const known = new Set(cats.rows.map(r => txt(r[0]))), at = menu.head.findIndex(h => h.toLowerCase() === "category");
    if (menu.rows.length && menu.rows.filter(r => known.has(txt(r[at]))).length < menu.rows.length / 2) throw fail("structure", `The tab ${s.menu} is missing, or its categories are not in the tab ${s.categories} for this restaurant`);
  }
  return {menu, cats:{head:cats.head, rows:cats.rows}, info:{head:info.head, rows:info.rows}};
}
/* Reads a column. "Item (th)" is the Thai text of "Item". An empty translation shows the normal text. */
function reader(t){
  const at = {}; t.head.forEach((h, i) => { at[h.toLowerCase()] ??= i; });
  const raw = (r, n) => { const i = at[n.toLowerCase()]; return i === undefined ? "" : r[i]; };
  const own = (r, n) => txt(raw(r, `${n} (${lang})`));
  return {raw, own, plain:(r, n) => own(r, n) || txt(raw(r, n)), get:(r, n) => own(r, n) || tr(raw(r, n)), all:(r, n) => t.head.map((h, i) => h.toLowerCase() === n.toLowerCase() || h.toLowerCase().startsWith(n.toLowerCase() + " (") ? txt(r[i]) : "").join(" ")};
}

/* ---- State ---- */
let DATA = null, items = [], cats = [], info = [], current = "";
const filter = {}, photos = new Map(), waiting = new Map();
const isYes = v => /^(yes|ja|y|x|true|1)$/i.test(v), isNo = v => /^(no|nee|nein|n|false|0)$/i.test(v);
function setData(d){
  DATA = d; const m = reader(d.menu), k = reader(d.cats), n = reader(d.info);
  items = d.menu.rows.filter(r => txt(m.raw(r,"Item")) && !isNo(txt(m.raw(r,"Show")))).map(r => {
    const o = {sold:/^sold ?out$/i.test(txt(m.raw(r,"Show"))), cat:txt(m.raw(r,"Category")), name:m.get(r,"Item"), second:m.plain(r,"Second name") || m.plain(r,"Thai name"), orig:txt(m.raw(r,"Item")), origDesc:txt(m.raw(r,"Description")), desc:m.get(r,"Description"), price:m.raw(r,"Price"), l1:m.get(r,"Price label"), p2:m.raw(r,"Price 2"), l2:m.get(r,"Price 2 label"), tag:txt(m.raw(r,"Tag")), opts:m.own(r,"Options") ? m.own(r,"Options").split(";").map(txt).filter(Boolean) : txt(m.raw(r,"Options")).split(";").map(tr).filter(Boolean), photo:txt(m.raw(r,"Photo")), marks:{}};
    C.filters.forEach(f => { const v = txt(m.raw(r, f.column)); o.marks[f.column] = !v || isNo(v) ? null : {yes:isYes(v), text:isYes(v) ? "" : m.get(r, f.column), full:norm(v).includes(norm(f.column))}; });
    if (o.second === o.name) o.second = ""; if (lang === base() || o.orig === o.name) o.orig = ""; if (!o.orig) o.origDesc = "";
    o.key = norm(["Item","Second name","Thai name"].map(x => m.all(r, x)).join(" ") + " " + o.name);
    o.hay = norm([o.key, m.all(r,"Description"), o.cat, o.tag, m.all(r,"Options"), m.all(r,"Price label"), m.all(r,"Price 2 label"), o.name, o.desc, o.opts.join(" ")].join(" "));
    return o;
  });
  const used = new Set(items.map(i => i.cat));
  cats = d.cats.rows.filter(r => used.has(txt(k.raw(r,"Category")))).map(r => ({key:txt(k.raw(r,"Category")), name:k.get(r,"Category"), group:k.get(r,"Group") || T("more"), intro:k.get(r,"Intro text")}));
  const known = new Set(cats.map(c => c.key)); used.forEach(x => { if (!known.has(x)) cats.push({key:x, name:x || T("more"), group:T("more"), intro:""}); });
  const ids = new Set(); cats.forEach((c, i) => { c.id = slug(c.key) || "category-" + (i + 1); if (ids.has(c.id)) c.id += "-" + (i + 1); ids.add(c.id); });
  const nameOf = new Map(cats.map(c => [c.key, c.name])); items.forEach(i => { i.catName = nameOf.get(i.cat); i.hay += " " + norm(i.catName); });
  /* the price column is as wide as the longest price, and closes when there are no prices */
  const long = Math.max(0, ...items.map(i => Math.max(money(i.price).length, money(i.p2).length) * 10)); document.documentElement.style.setProperty("--pw", long ? Math.max(56, Math.ceil(long) + 12) + "px" : "0px");
  info = d.info.rows.filter(r => txt(n.raw(r,"Text"))).map(r => ({key:txt(n.raw(r,"Title")), title:n.get(r,"Title"), text:n.own(r,"Text") || txt(n.raw(r,"Text")).split(/\n+/).map(tr).join("\n"), orig:txt(n.raw(r,"Text"))}));
}

/* ---- Photos: loaded in small groups when they come near the screen ---- */
function toSrc(v){
  v = String(v || "").trim();
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(v) || /^https:\/\//i.test(v) || /^(?!.*:)[^<>"]+\.(jpe?g|png|webp|gif)$/i.test(v)) return v;
  const b = v.replace(/\s+/g,"");
  if (/^(0x|\\x)?(ffd8ff|89504e47|52494646|47494638)[0-9a-f]+$/i.test(b)) {           // real hex code
    const h = b.replace(/^(0x|\\x)/i,""); let s = ""; for (let i = 0; i + 1 < h.length; i += 2) s += String.fromCharCode(parseInt(h.substr(i,2),16));
    return toSrc(btoa(s));
  }
  const type = b.startsWith("/9j/") ? "jpeg" : b.startsWith("iVBOR") ? "png" : b.startsWith("UklGR") ? "webp" : b.startsWith("R0lGOD") ? "gif" : "";
  return type ? `data:image/${type};base64,${b}` : null;
}
function putPhoto(box, name){
  const src = photos.get(name);
  if (src === null) { box.remove(); return; }
  const im = el("img"); im.alt = ""; im.decoding = "async"; im.onerror = () => { report(fail("photo", `The code of "${name}" is damaged`), "Photo"); photos.set(name, null); box.remove(); }; im.src = src; box.replaceChildren(im);
}
let queue = new Set(), timer = 0;
function wantPhoto(box, name){
  if (!photos.has(name) && /\.(jpe?g|png|webp|gif)$/i.test(name)) photos.set(name, toSrc(name));   // the column Photo may also hold a file name or web address
  if (!C.live && !photos.has(name)) photos.set(name, null);
  if (photos.has(name)) return putPhoto(box, name);
  if (waiting.has(name)) { waiting.get(name).push(box); return; }
  waiting.set(name, [box]); queue.add(name);
  clearTimeout(timer); timer = setTimeout(flush, 60);
}
function flush(){
  const names = [...queue]; queue.clear();
  for (let i = 0; i < names.length; i += 8) fetchPhotos(names.slice(i, i + 8), 0);
}
async function fetchPhotos(names, attempt){
  try {
    const q = names.map(n => n.includes("'") ? `A="${n.replace(/"/g,"")}"` : `A='${n}'`).join(" or ");
    const {rows} = need(await sheet(C.sheet.id, C.sheet.photos, "select A,B where " + q), C.sheet.photos, ["Photo","Code"]);
    rows.forEach(r => { const n = String(r[0]).trim(); if (!photos.get(n)) { const src = toSrc(r[1]); if (!src) report(fail("photo", `The code of "${n}" is not a photo`), "Photo"); photos.set(n, src); } });
    names.forEach(n => { if (!photos.has(n)) { report(fail("photo", `"${n}" is not in the tab ${C.sheet.photos}`), "Photo"); photos.set(n, null); } });
  } catch (e) {
    if (attempt < 2 && e.type !== "structure") return setTimeout(() => fetchPhotos(names, attempt + 1), 1500 * (attempt + 1));
    report(e, "Photos not loaded");
    names.forEach(n => { (waiting.get(n) || []).forEach(b => b.remove()); waiting.delete(n); });
    return;
  }
  names.forEach(n => { (waiting.get(n) || []).forEach(b => putPhoto(b, n)); waiting.delete(n); });
}
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); wantPhoto(e.target, e.target.dataset.photo); } }), {rootMargin:"900px 0px"});


/* ---- Search ---- */
function near1(a, b){                       // true when a and b differ by at most one edit
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++d > 1) return false;
    if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
  }
  return d + (a.length - i) + (b.length - j) <= 1;
}
function find(list, q){
  const w = norm(q).split(/\s+/).filter(Boolean);
  let hit = list.filter(i => w.every(x => i.hay.includes(x)));
  if (!hit.length) hit = list.filter(i => { const ws = i.hay.split(/[^\p{L}\p{N}]+/u); return w.every(x => i.hay.includes(x) || (x.length > 3 && ws.some(y => near1(x, y)))); });
  const score = i => w.every(x => i.key.includes(x)) ? 0 : 1;
  return hit.map((i, n) => [score(i), n, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
function lit(node, text, words){
  if (!words.length) { node.append(text); return; }
  const n = [...text].map(c => norm(c)); let flat = "", map = [];
  n.forEach((c, i) => { for (const ch of c) { flat += ch; map.push(i); } });
  const chars = [...text], on = new Array(chars.length).fill(false);
  words.forEach(w => { for (let p = flat.indexOf(w); p >= 0; p = flat.indexOf(w, p + 1)) for (let k = p; k < p + w.length; k++) on[map[k]] = true; });
  for (let i = 0; i < chars.length;) { let j = i; while (j < chars.length && on[j] === on[i]) j++; const s = chars.slice(i, j).join(""); node.append(on[i] ? el("mark", "", s) : s); i = j; }
}


/* ---- Draw ---- */
function tags(i){
  const t = el("div","tags"), add = (x, ic, cls) => { const s = el("span", cls || ""); if (ic) s.append(icon(ic)); s.append(x); t.append(s); };
  if (i.sold) add(T("sold"), "", "sold");
  const labels = i.tag.split(/[;,]/).map(txt).filter(Boolean), hot = x => /^(new|popular)$/i.test(x);
  labels.filter(hot).forEach(x => add(T(x.toLowerCase()), "", "hot"));
  C.filters.forEach(f => { const v = i.marks[f.column], n = F(f); if (v) add(v.yes ? n : v.full ? T("available", {x:v.text}) : `${n} (${v.text})`, f.icon || "check"); });
  labels.filter(x => !hot(x)).forEach(x => add(tr(x)));
  return t.childNodes.length ? t : null;
}
const two = i => txt(i.p2) !== "";
const priceText = i => two(i) ? `${money(i.price)}–\u200b${money(i.p2)}` : money(i.price);
function pair(i){ const p = el("p","desc pair"); p.append(el("b","",money(i.price)), " " + i.l1, el("br"), el("b","",money(i.p2)), " " + i.l2); return p; }
function dish(i, words, withCat){
  const d = el("article","dish" + (i.sold ? " off" : "")), pr = el("div","price");
  if (two(i)) pr.append(el("small","",priceText(i))); else pr.textContent = priceText(i);
  const b = el("div"), h = el("h3"); lit(h, i.name, words);
  if (i.second) { h.append(" "); const t = el("span","second"); lit(t, i.second, words); h.append(t); }
  b.append(h);
  if (i.orig) b.append(el("p","orig",i.orig));
  if (withCat) b.append(el("p","desc", T("inCat", {x:i.catName})));
  if (i.desc) { const p = el("p","desc"); lit(p, i.desc, words); b.append(p); }
  if (two(i)) b.append(pair(i)); else if (i.l1) b.append(el("p","desc",i.l1));
  if (i.opts.length) { const u = el("ul","opts"); i.opts.forEach(o => { const li = el("li"); lit(li, o, words); u.append(li); }); b.append(u); }
  const t = tags(i); if (t) b.append(t);
  d.append(pr, b);
  if (i.photo && photos.get(i.photo) !== null) { const pic = el("button","pic"); pic.dataset.photo = i.photo; pic.setAttribute("aria-label", T("photo", {x:i.name})); pic.onclick = () => showPhoto(i); d.append(pic); near.observe(pic); }
  return d;
}
function plate(src, alt, cls){ const p = el("div","plate " + (cls || "")), im = el("img"); if (C.ornament === "star") p.append(svgUse("star","star")); im.src = src; im.alt = alt; p.append(im); return p; }
function showPhoto(i){
  const src = photos.get(i.photo); if (!src) return;
  const h = el("h2","",i.name); h.id = "phT"; const kids = [plate(src, i.name), h]; if (i.orig) kids.push(el("p","orig",i.orig)); kids.push(el("p","big",priceText(i)));
  if (i.desc) kids.push(el("p","desc",i.desc)); if (two(i)) kids.push(pair(i)); const t = tags(i); if (t) kids.push(t);
  if (i.origDesc && i.origDesc !== i.desc) kids.push(el("p","orig more",i.origDesc));
  $("phIn").replaceChildren(...kids); open($("photo"));
}
function draw(){
  near.disconnect();
  const q = $("q").value.trim(), words = norm(q).split(/\s+/).filter(Boolean), menu = $("menu"), on = C.filters.filter(f => filter[f.column]);
  const list = items.filter(i => on.every(f => i.marks[f.column]));
  $("clear").hidden = !q; $("note").hidden = !on.length; $("q").placeholder = T(on.length ? "searchThese" : "search");
  if (on.length) $("note").replaceChildren(...[T("filterNote", {x:on.map(f => lang === "de" ? F(f) : F(f).toLowerCase()).join(" " + T("and") + " ")}), L(C.filterWarning)].filter(Boolean).map(x => el("p","",x)));
  menu.replaceChildren(); if (!q) $("status").textContent = "";
  const empty = (a, b) => { const e = el("div","empty"); e.append(el("strong","",a), b); menu.append(e); };
  if (q) {
    const hit = find(list, q); $("status").textContent = hit.length === 1 ? T("one") : T("many", {n:hit.length});
    if (hit.length) { const s = el("section","found"), l = el("div","list"); hit.forEach(i => l.append(dish(i, words, true))); s.append(l); menu.append(s); }
    else empty(T("none", {q}), T(on.length ? "offFilter" : "tryWord"));
  } else {
    cats.forEach(c => {
      const its = list.filter(i => i.cat === c.key); if (!its.length) return;
      const s = el("section"); s.id = c.id; s.dataset.cat = c.id; s.append(el("h2","head",c.name)); if (c.intro) s.append(el("p","intro",c.intro));
      const l = el("div","list"); its.forEach(i => l.append(dish(i, words, false))); s.append(l); menu.append(s);
    });
    if (!menu.childNodes.length && items.length) empty(T("noMatch"), T("noMatch2"));
  }
  nav(); spy(); arrows(); document.fonts?.ready.then(arrows);
}
function nav(){
  const shown = new Set([...$("menu").querySelectorAll("section[data-cat]")].map(s => s.dataset.cat)), use = cats.filter(c => $("q").value.trim() || shown.has(c.id));
  $("chips").replaceChildren(...use.map(c => { const b = el("button","",c.name); b.dataset.cat = c.id; b.onclick = () => go(c.id); return b; }));
  const groups = new Map(); use.forEach(c => { if (!groups.has(c.group)) groups.set(c.group, []); groups.get(c.group).push(c); });
  $("catList").replaceChildren(...[...groups].flatMap(([g, cs]) => { const d = el("div","grid"); cs.forEach(c => { const b = el("button","",c.name); b.onclick = () => { shut($("cats"), true); go(c.id); }; d.append(b); }); return [el("h3","",g), d]; }));
  current = "";
}
function drawInfo(){
  const f = $("info"), a = info.find(r => C.allergyTitle ? r.key === C.allergyTitle : /allerg/i.test(r.key)), lines = s => String(s).split(/\n+/).map(txt).filter(Boolean); f.replaceChildren();
  info.forEach(r => { f.append(el("h2","head",r.title)); lines(r.text).forEach(x => f.append(el("p","",x))); });
  const link = (t, h) => { const l = el("a","link",t); l.href = h; return l; }, p = el("p","links"); if (C.map) p.append(link(T("map"), C.map)); if (C.legal) p.append(link("Legal", C.legal)); if (p.childNodes.length) f.append(p);
  f.hidden = !f.childNodes.length; $("openAllergy").hidden = !a; if (a) { $("alT").textContent = a.title; $("alText").replaceChildren(...lines(a.text).map(x => el("p","",x)), ...(isAuto() && a.orig !== a.text ? [el("h3","",langName(base())), ...lines(a.orig).map(x => el("p","orig",x))] : [])); }
}

/* ---- Move through the menu ---- */
function go(name){
  if ($("q").value) { $("q").value = ""; draw(); }
  const s = document.getElementById(name); if (!s) return;
  history.replaceState(null, "", "#" + s.id);
  s.scrollIntoView({block:"start", behavior:"instant"}); spy();
}
function spy(){
  const line = $("bar").offsetHeight + 48; let now = "";
  for (const s of $("menu").querySelectorAll("section[data-cat]")) { if (s.getBoundingClientRect().top <= line) now = s.dataset.cat; else break; }
  if (now === current) return; current = now;
  for (const b of $("chips").children) {
    if (b.dataset.cat === now) { b.setAttribute("aria-current","true"); $("chips").scrollTo({left: b.offsetLeft - ($("chips").clientWidth - b.offsetWidth) / 2}); } else b.removeAttribute("aria-current");
  }
}
/* Left and right arrows of the category row */
function arrows(){ const c = $("chips"), max = c.scrollWidth - c.clientWidth; $("prev").disabled = c.scrollLeft <= 2; $("next").disabled = c.scrollLeft >= max - 20; $("prev").hidden = $("next").hidden = max <= 20; }

/* ---- Sheets; the phone's back button closes them ---- */
function open(d){ history.pushState({sheet:1}, ""); d.showModal(); document.documentElement.style.overflow = "hidden"; }
function shut(d, stay){ if (!d.open) return; d.close(); document.documentElement.style.overflow = ""; if (history.state?.sheet) { if (stay) history.replaceState(null, ""); else history.back(); } }
addEventListener("popstate", () => document.querySelectorAll("dialog[open]").forEach(d => { d.close(); document.documentElement.style.overflow = ""; }));

function toTop(){ const top = $("main").getBoundingClientRect().top + scrollY - $("bar").offsetHeight; if (scrollY > top) scrollTo({top, behavior:"instant"}); }

/* ---- Page ---- */
const SVG = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="star" viewBox="0 0 100 100"><path d="M50 2 93 27V73L50 98 7 73V27Z"/><path d="M50 2 93 27V73L50 98 7 73V27Z" transform="rotate(30 50 50)"/><path d="M50 6 89 28.500V71.500L50 94 11 71.500V28.500Z" transform="rotate(15 50 50)" opacity=".6"/><path d="M50 6 89 28.500V71.500L50 94 11 71.500V28.500Z" transform="rotate(45 50 50)" opacity=".6"/></symbol>
  <symbol id="gf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500"/><path d="M12 19V7M12 9.500c-2 0-3-1-3-3 2 0 3 1 3 3Zm0 0c2 0 3-1 3-3-2 0-3 1-3 3Zm0 4c-2 0-3-1-3-3 2 0 3 1 3 3Zm0 0c2 0 3-1 3-3-2 0-3 1-3 3ZM4.600 4.600l14.800 14.800"/></symbol>
  <symbol id="nf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500"/><path d="M8.200 6.800c1.600-1.600 3.800-1.200 4.600.6.500 1.100 1.100 1.700 2.200 2.200 2.600 1 3.600 3.700 2 5.600-1.900 2-4.800 1.200-5.800-1.400-.4-1-1-1.700-2-2.200-2-.9-2.400-3.300-1-4.800ZM19.400 4.600 4.600 19.400"/></symbol>
<symbol id="spicy" viewBox="0 0 24 24"><path d="M14 6c4 1 5 5 3 9-2 4-7 6-13 5 5-1 7-4 7-8 0-3 1-5 3-6Zm0 0c0-2 1-3 3-3.500"/></symbol>
<symbol id="leaf" viewBox="0 0 24 24"><path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15Zm0 0 8-8"/></symbol>
<symbol id="check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m7.500 12.500 3 3 6-7"/></symbol></defs></svg>`;
const KEEP = "menu:" + location.pathname;
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(KEEP + k); if (v === null) localStorage.removeItem(KEEP + k); else localStorage.setItem(KEEP + k, v); } catch { return null; } };
function style(c){
  const t = {...STANDARD.theme, ...(c.theme || {})}, r = document.documentElement.style, f = {...STANDARD.fonts, ...(c.fonts || {})};
  for (const [k, v] of Object.entries({ink:t.background, lift:t.surface, gold:t.accent, on:t.onAccent, head:t.heading || t.accent, white:t.text, soft:t.muted, line:t.line, red:t.alert})) r.setProperty("--" + k, v);
  const fam = x => x.split(":")[0]; r.setProperty("--fh", `"${fam(f.heading)}"`); r.setProperty("--fb", `"${fam(f.body)}"`);
  const fs = [f.heading, f.body]; if ((c.languages || []).includes("th")) { fs.push("Noto Sans Thai:wght@400..700"); r.setProperty("--fx", '"Noto Sans Thai"'); }
  const l = el("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + [...new Set(fs)].map(x => "family=" + x.replace(/ /g,"+")).join("&") + "&display=swap"; document.head.append(l);
  let m = document.querySelector("meta[name=theme-color]"); if (!m) { m = el("meta"); m.name = "theme-color"; document.head.append(m); } m.content = t.background;
  document.documentElement.classList.toggle("square", c.photoShape === "rounded");
}
let cssDone = null;
const css = () => cssDone ??= new Promise(done => { const l = el("link"); l.rel = "stylesheet"; l.href = new URL("menu.css?v=20270103-010147", SELF || location.href).href; l.onload = l.onerror = done; document.head.append(l); });

function build(){
  const X = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg>`, dlg = (id, t, inner) => `<dialog id="${id}"${t ? ` aria-labelledby="${t}"` : ""}><button class="x">${X}</button><div class="in"${id === "photo" ? ' id="phIn"' : ""}>${inner}</div></dialog>`;
  document.body.insertAdjacentHTML("afterbegin", SVG + `
<header class="hero" id="hero"><div id="brand"></div><h1 class="head" id="h1"></h1><div class="plates" id="plates" aria-hidden="true" hidden></div></header>
<div class="lead"><div id="intro"></div><p><span id="alLine"></span> <button class="link" id="openAllergy" hidden></button></p></div>
<div class="bar" id="bar"><div class="search" role="search"><button class="home" id="home"></button><div class="field"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.500" cy="8.500" r="6.500"/><path d="m13.500 13.500 5 5"/></svg><input id="q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="clear" id="clear" hidden>×</button></div></div>
<div class="strip"><button class="arrow prev" id="prev" disabled><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3 6 10l7 7"/></svg></button><nav class="chips" id="chips"></nav><button class="arrow next" id="next"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 3 7 7-7 7"/></svg></button></div></div>
<main id="main"><div class="note" id="binding" hidden><p></p><button class="link"></button></div><p class="status" id="busy" role="status" aria-live="polite"></p><div class="note" id="notice" hidden></div><p class="status" id="stale" role="status"></p><div class="filters" id="filters" role="group"></div><p class="status" id="status" role="status" aria-live="polite"></p><div class="note" id="note" hidden></div><div id="menu"></div></main>
<footer id="info"></footer>
<div class="dock"><button class="fab" id="fab"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 4h16M2 10h16M2 16h10"/></svg><span></span></button><button class="fab round" id="openLang" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><path d="M2.500 12h19M12 2.500c3 2.600 4.200 6 4.200 9.500s-1.200 6.900-4.200 9.500c-3-2.600-4.200-6-4.200-9.500s1.200-6.900 4.200-9.500Z"/></svg></button><button class="fab round" id="openShare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3M17 21h-3M21 21h-.01"/></svg></button></div>`
  + dlg("cats","catsT",'<h2 class="head" id="catsT"></h2><div id="catList"></div>') + dlg("allergy","alT",'<h2 class="head" id="alT"></h2><div id="alText"></div>')
  + dlg("langDlg","lgT",'<h2 class="head" id="lgT"></h2><div class="grid" id="langList"></div>') + dlg("bindDlg","bdT",'<h2 class="head" id="bdT"></h2><p id="bdText"></p><div class="row"><button class="btn main" id="bdOk">OK</button><button class="btn" id="bdOrig"></button></div>') + dlg("share","shT",'<h2 class="head" id="shT"></h2><p class="desc" id="shText"></p><div id="qr" role="img"></div><p class="url" id="shUrl"></p><div class="row"><button class="btn main" id="shSend"></button><button class="btn" id="shCopy"></button></div><p class="desc" id="shMsg" role="status" aria-live="polite"></p>') + dlg("photo","phT",""));
  const logo = () => { if (!C.logo) return el("span","name",C.name); const i = el("img","logo"); i.src = C.logo; i.alt = C.name; return i; };
  $("brand").append(logo()); $("home").append(logo()); if ($("home").firstChild.alt) $("home").firstChild.alt = "";
  C.filters.forEach(f => { const b = el("button"); b.setAttribute("aria-pressed","false"); b.append(icon(f.icon || "check"), el("span")); b.onclick = () => { filter[f.column] = !filter[f.column]; b.setAttribute("aria-pressed", filter[f.column]); draw(); }; $("filters").append(b); });
  const hero = C.heroPhotos.slice(0, 3); if (hero.length) { $("plates").hidden = false; const order = hero.length === 3 ? ["side","mid","side"] : hero.length === 2 ? ["side","side"] : ["mid"]; $("plates").append(...hero.map((h, n) => plate(h, "", order[n]))); }
  if (C.languages.length > 1) {
    $("openLang").hidden = false; $("openLang").onclick = () => open($("langDlg"));
    C.languages.forEach(c => { const b = el("button","",NAMES[c] || c); b.lang = c; b.onclick = () => { shut($("langDlg"), true); setLang(c); if (isAuto()) open($("bindDlg")); }; $("langList").append(b); });
    $("binding").lastChild.onclick = () => setLang(base());
    $("bdOk").onclick = () => shut($("bindDlg")); $("bdOrig").onclick = () => { shut($("bindDlg"), true); setLang(base()); };
  }
  $("openShare").hidden = !C.share;
  /* actions */
  document.querySelectorAll("dialog").forEach(d => { d.querySelector(".x").onclick = () => shut(d); d.addEventListener("cancel", e => { e.preventDefault(); shut(d); }); d.addEventListener("click", e => { if (e.target === d) shut(d); }); });
  $("fab").onclick = () => open($("cats")); $("openAllergy").onclick = () => open($("allergy"));
  $("home").onclick = () => { if ($("q").value) { $("q").value = ""; draw(); } history.replaceState(null, "", location.pathname + location.search); scrollTo({top:0, behavior:"instant"}); };
  const slide = d => $("chips").scrollBy({left:d * $("chips").clientWidth * .8, behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth"});
  $("prev").onclick = () => slide(-1); $("next").onclick = () => slide(1); $("chips").addEventListener("scroll", arrows, {passive:true}); addEventListener("resize", arrows);
  let tick = false; addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; spy(); }); } }, {passive:true});
  let typing = 0; $("q").addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(() => { draw(); toTop(); }, 90); });
  $("q").addEventListener("keydown", e => { if (e.key === "Enter") $("q").blur(); if (e.key === "Escape") { $("q").value = ""; draw(); } });
  $("clear").onclick = () => { $("q").value = ""; draw(); toTop(); $("q").focus(); };
  /* share: the QR code holds the address of this page, so it is also correct on another domain */
  const url = (location.origin + location.pathname).replace(/index\.html$/, "");
  $("openShare").onclick = () => {
    if (!$("qr").firstChild) { const q = makeQR(0, "M"); q.addData(url); q.make(); $("qr").innerHTML = q.createSvgTag({cellSize:4, margin:8, scalable:true}); $("shUrl").textContent = url.replace(/^https?:\/\//, "").replace(/\/$/, ""); }
    $("shMsg").textContent = ""; $("shSend").hidden = !navigator.share; open($("share"));
  };
  $("shSend").onclick = () => navigator.share({title:document.title, url}).catch(e => { if (e.name !== "AbortError") $("shMsg").textContent = T("sendFail"); });
  $("shCopy").onclick = async () => { try { await navigator.clipboard.writeText(url); $("shMsg").textContent = T("copied"); } catch { const g = document.createRange(); g.selectNodeContents($("shUrl")); getSelection().removeAllRanges(); getSelection().addRange(g); $("shMsg").textContent = T("copyHold"); } };
}
const langName = (c, to = lang) => { try { return new Intl.DisplayNames([to], {type:"language"}).of(c); } catch { return NAMES[c] || c; } };
function setLang(c){ lang = c; failed[c]?.clear(); store(":lang", c); $("busy").textContent = ""; render(); }
/* All fixed texts. Runs again when the guest chooses another language. */
function words(){
  document.documentElement.lang = lang; document.title = (typeof C.title === "string" ? C.title : L(C.title)) || `${C.name} menu`;
  const set = (id, t) => { $(id).textContent = t; }, lab = (id, t) => $(id).setAttribute("aria-label", t);
  set("h1", T("menu")); set("catsT", T("cats")); $("fab").lastChild.textContent = T("cats"); set("shT", T("share")); set("shText", T("shareText")); set("shSend", T("send")); set("shCopy", T("copy")); set("openAllergy", T("allergyLink")); set("alLine", L(C.allergyLine));
  lab("q", T("search")); lab("clear", T("clear")); lab("home", T("top", {x:C.name})); lab("chips", T("cats")); lab("prev", T("left")); lab("next", T("right")); lab("openShare", T("share")); lab("qr", T("share")); lab("filters", T("filters")); lab("openLang", T("lang") + (lang === "en" ? "" : " / Language")); set("lgT", T("lang"));
  [...$("langList").children].forEach(b => b.toggleAttribute("aria-current", b.lang === lang)); $("binding").hidden = !isAuto(); if (isAuto()) { $("binding").firstChild.textContent = T("auto", {x:langName(base())}); $("binding").lastChild.textContent = T("orig"); set("bdT", NAMES[lang] || lang); set("bdText", T("auto", {x:langName(base())})); set("bdOrig", T("orig")); }
  document.querySelectorAll(".x").forEach(x => x.setAttribute("aria-label", T("close")));
  $("intro").replaceChildren(...L(C.intro).split(/\n+/).filter(Boolean).map(x => el("p","",x))); $("notice").hidden = !L(C.notice); set("notice", L(C.notice));
  [...$("filters").children].forEach((b, i) => { b.lastChild.textContent = F(C.filters[i]); });
}

/* ---- Start ---- */
async function start(config){
  setConfig(config); style(config); await css();
  const wish = new URLSearchParams(location.search).get("lang"), saved = store(":lang"), has = c => C.languages.includes(c);
  lang = [wish, saved, ...(C.autoTranslate ? [] : navigator.languages || []).map(x => x.slice(0, 2).toLowerCase())].find(x => x && has(x)) || C.languages[0];
  if (!C.sheet.id || /PUT_/.test(C.sheet.id)) C.live = false;
  build(); render();
  let snap = C.snapshot; if (typeof snap === "string" && snap) snap = await fetch(snap).then(r => r.ok ? r.json() : null).catch(() => null);
  const show = d => { DATA = d; render(); };
  const jump = () => { if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:"instant"}); };
  if (snap) { show(snap); jump(); } else $("menu").innerHTML = '<div class="wait"></div>'.repeat(6);
  if (!C.live) { if (!snap) { $("menu").replaceChildren(); $("stale").textContent = T("noMenu"); } return; }
  try { const d = await loadLive(C.sheet); if (JSON.stringify(d) !== JSON.stringify(snap)) { const y = scrollY; show(d); if (snap) scrollTo({top:y, behavior:"instant"}); else jump(); } }
  catch (e) { report(e, "Live menu not loaded"); $("stale").textContent = T(snap ? "stale" : "noMenu"); if (!snap) $("menu").replaceChildren(); }
}

/* ---- Locked config.js (made with lock.html): AES-256-GCM, the password is not in the file ---- */
const b64 = { dec:s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), enc:b => { let s = ""; new Uint8Array(b).forEach(x => s += String.fromCharCode(x)); return btoa(s); } };
const derive = async (pw, salt, iter) => crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", salt, iterations:iter}, await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]), 256);
async function unlock(k, raw){ const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]); return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM", iv:b64.dec(k.iv)}, key, b64.dec(k.data))); }
async function lock(text, pw, pub){ const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000, key = await crypto.subtle.importKey("raw", await derive(pw, salt, iter), "AES-GCM", false, ["encrypt"]); return {...pub, salt:b64.enc(salt), iter, iv:b64.enc(iv), data:b64.enc(await crypto.subtle.encrypt({name:"AES-GCM", iv}, key, new TextEncoder().encode(text)))}; }
const run = text => { window.MENU_CONFIG = null; new Function(text)(); if (!window.MENU_CONFIG) throw new Error("config.js has no MENU_CONFIG"); return window.MENU_CONFIG; };
async function gate(k){
  setConfig(k); lang = (k.languages || ["en"])[0]; style(k); document.title = k.name || "Menu"; await css();
  const saved = store(":key"); if (saved) { let t = ""; try { t = await unlock(k, b64.dec(saved)); } catch { store(":key", null); } if (t) return start(run(t)); }
  const f = el("form","gate"), lb = el("label","",T("pw")), i = el("input"), b = el("button","btn main",T("open")), m = el("p"); m.setAttribute("role","alert"); i.type = "password"; i.id = "pw"; i.required = true; i.autocapitalize = "none"; i.autocomplete = "current-password"; lb.htmlFor = "pw"; f.append(el("h1","head",C.name), lb, i, b, m); document.body.append(f); i.focus();
  f.onsubmit = async e => { e.preventDefault(); b.disabled = true; m.textContent = ""; let raw, t; try { raw = await derive(i.value.trim(), b64.dec(k.salt), k.iter); t = await unlock(k, raw); } catch { m.textContent = T("pwBad"); b.disabled = false; i.select(); return; } store(":key", b64.enc(raw)); f.remove(); start(run(t)); };
}

window.MenuEngine = {sheet, need, loadLive, reader, toSrc, lock, unlock, derive, b64, makeQR, STANDARD};
if (window.MENU_LOCKED) gate(window.MENU_LOCKED); else if (window.MENU_CONFIG) start(window.MENU_CONFIG);
})();
