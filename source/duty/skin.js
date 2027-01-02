export const skin=`
:host{display:block;background:#f4f4ed;color:#173d37;--teal:#075e55;--deep:#13463e;--muted:#596f68;--line:#d9dfd5;--paper:#fffefa;--warm:#c85d37;--song:"Songti SC","Noto Serif CJK SC","STSong","SimSun",serif;font:15px/1.6 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;letter-spacing:normal;font-variant-numeric:tabular-nums;text-align:left;-webkit-user-select:text;user-select:text;container-type:inline-size}
*{box-sizing:border-box}
h1,h2,h3,p,dl,dd,figure{margin:0}
[hidden]{display:none!important}
a,button,summary{color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
a{text-decoration:none}
button{display:inline-flex;align-items:center;justify-content:center;gap:7px;color:var(--teal);font:inherit;font-weight:600;font-size:14px;line-height:1.25;border:0;background:none;padding:7px 12px;min-height:38px;border-radius:22px;touch-action:manipulation}
button:hover,.back:hover{background:#e9f0e9}
button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #c08233;outline-offset:2px}
button:disabled{cursor:default}
.shell{margin:auto;max-width:1076px;padding:0 clamp(15px,4vw,48px) 24px}
header,.brand,.back,.live,.heading,.tabs,.strip,.option,.sample,.barText,.zone{display:flex;align-items:center}
header,.strip,.option,.heading,.barText,.zone{justify-content:space-between;gap:12px}
:host([data-in-game]) header{position:sticky;top:0;z-index:10;background:#f4f4ed;border-bottom:1px solid var(--line);margin-bottom:10px;padding:10px 0}
header{padding:17px 0;color:var(--deep)}
.brand{gap:10px;font-size:14px;letter-spacing:1.5px;font-weight:540}
.brand span{font:bold 19px var(--song);letter-spacing:2px}
.brand i{height:14px;width:1px;background:#a1b3a7}
.back,header button{font-size:14px;font-weight:600;gap:7px;background:#fffefa;border:1px solid var(--line);border-radius:25px;padding:7px 16px}
header button b{font:24px/.78 system-ui}
header button{min-height:40px}
.banner{position:relative;isolation:isolate;overflow:hidden;min-height:191px;background:linear-gradient(116deg,#f6edcf 0,#f9eed5 40%,#d0e4db 100%);border-radius:20px 20px 0 0;display:flex;align-items:center}
.title{padding:29px 3.85%;z-index:1}
h1{font:800 clamp(30px,4.5vw,51px)/1.24 var(--song);letter-spacing:.09em;color:#163f34}
.live{gap:11px;margin-top:14px;font-weight:600;font-size:clamp(14px,1.62vw,17px);line-height:1.5}
.live i{width:8px;height:8px;border-radius:100%;background:#79837b;box-shadow:0 0 0 4px #25372713;margin-left:4px}
.live.connected i{background:#0a8167;box-shadow:0 0 0 4px #26936829}
.drawing{position:absolute;bottom:0;right:-2px;max-height:238px;width:74%;pointer-events:none}
.card,.metrics{background:var(--paper);border:1px solid #dde2d6;border-radius:16px;box-shadow:0 1px 2px #10342d05}
.metrics,.moments dl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.metrics{padding:21px 0 19px;border-radius:0 0 20px 20px}
.metrics div,.moments dl div{min-width:0;padding:0 16%;position:relative}
.metrics div+div:before,.moments dl div+div:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:1px;background:var(--line)}
dt,.explain,.interval,footer,.strip,.warning,.option{font-size:13px;color:var(--muted)}
dd{font:650 clamp(27px,3vw,34px)/1.32 system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.025em;color:var(--teal);margin-top:3px;overflow-wrap:anywhere}
.strip{padding:4px 2px}
.strip button{padding-right:8px;font-size:13px}
.strip[aria-busy=true] button svg{animation:spin .76s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.warning{padding:12px 18px;background:#fff1d9;color:#834220;border-radius:12px}
.option{padding:4px 10px 4px 16px;border-top:1px dashed #d1d6cb;border-bottom:1px dashed #d1d6cb}
.option button{font-size:13px;text-decoration:underline;text-underline-offset:3px}
.heading{margin:28px 0 13px}
.strip+.warning[hidden]+.heading{margin-top:10px}
h2{font:700 23px/1.4 var(--song);letter-spacing:.045em}
h3{font-size:16px;line-height:1.4;margin-bottom:18px;color:var(--deep)}
.tabs{gap:2px;background:#e5e9df;padding:3px;border-radius:30px}
.tabs button{font-size:13px;font-weight:550;color:#4e645e;padding:7px 15px;min-height:33px}
.tabs button[aria-pressed=true]{color:white;background:var(--teal);box-shadow:0 1px 3px #082a2224}
.card{padding:22px 26px}
.sample{gap:16px;flex-wrap:wrap;font-size:13px;color:#405b55}
.sample span:before{content:"";display:inline-block;width:9px;height:9px;border-radius:3px;margin:0 6px 0 0;background:#197e6f}
.sample .out:before{background:#e28b55}
.summary{font-size:15px;font-weight:650}
.plot{position:relative;height:154px;margin:26px 4px 25px 42px}
.slots,.axis{position:absolute;inset:0}
.slots{display:flex;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
.axis span{position:absolute;left:0;right:0;border-top:1px solid #e2e4da}
.axis span b{position:absolute;right:calc(100% + 10px);top:0;transform:translateY(-50%);font-weight:500;font-size:12px;color:#68776e}
.slot{display:flex;gap:min(8%,3px);flex:1;align-items:flex-end;height:100%;min-width:0;position:relative;padding:0;border-radius:3px}
.slot i{display:block;width:29%;max-width:23px;border-radius:4px 4px 0 0;background:#197e6f}
.slot i+i{background:#e28b55}
.slot[aria-pressed=true]{background:#0b7f6410;box-shadow:0 2px var(--teal)}
.slot span{position:absolute;left:50%;top:calc(100% + 9px);transform:translateX(-50%);font-size:12px;font-weight:500;white-space:nowrap;color:#596d63}
.slot:disabled:hover{background:none}
.slot:disabled span{color:#919a94}
.maparea{display:grid;grid-template-columns:44% 1fr;align-items:center;gap:4%;padding:0 0 10px}
.map{isolation:isolate;position:relative;border-radius:14px;background:#d7e4d2;width:100%;max-width:354px;margin:auto}
.map svg{display:block;width:100%;height:100%;position:absolute;inset:0;overflow:hidden;border-radius:inherit;opacity:.73;filter:saturate(.73)}
.pin{position:absolute;top:var(--y);left:var(--x);padding:0;min-height:0;width:30px;height:30px;transform:translate(-50%,-50%);background:none!important;z-index:1}
.pin:after{content:"";width:var(--diam);height:var(--diam);border-radius:30px;box-shadow:0 0 0 4px #fb862a42,0 1px 5px #783f27a3;border:2px solid white;background:#c96335}
.pin.dim:after{background:#6c9186;box-shadow:0 1px 3px #26493b4f}
.pin[aria-pressed=true]{z-index:2}
.pin[aria-pressed=true]:after{background:#02574a;box-shadow:0 0 0 5px #08584d3b,0 0 0 10px #f4e3ae8f}
.map .tip{position:absolute;top:12px;right:11px;background:#fffef9ef;z-index:3;box-shadow:0 2px 8px #1239271a;padding:5px 10px;border-radius:8px;font-size:12px;pointer-events:none}
.zones{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px}
.zone{border-radius:8px;font-size:14px;gap:4px;padding:9px 12px;border-bottom:1px solid #e8e9e3;font-weight:500;color:var(--deep)}
.zone b{color:var(--teal)}
.zone[aria-pressed=true]{background:#e5f0e6}
.moments{padding:21px 0}
.moments dd{font-size:14px;font-weight:500;color:var(--muted)}
.moments dd b{font:600 25px/1.4 system-ui;color:var(--deep)}
.columns{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.columns .card{display:flex;flex-direction:column}
.explain{padding-top:11px;line-height:1.7}
.columns .explain{margin-top:auto}
.row{display:grid;gap:13px;grid-template-columns:104px 1fr minmax(32px,auto);align-items:center;font-size:14px;margin:9px 0;line-height:1.6}
.row i,.row b{display:block;border-radius:6px;background:#e3e9e1;height:8px}
.row b{background:#2c8773}
.speed b{background:#d48254}
.row strong{text-align:right}
.help{margin:26px 0 0;border-block:1px solid #d6ddcf}
.help summary{font-weight:600;color:var(--teal);padding:16px 0}
.help p{font-size:14px;line-height:1.9;margin-bottom:15px;color:#425c52}
footer{text-align:center;margin:23px auto 5px;letter-spacing:.03em}
@container (max-width:830px){
 .card{padding:18px}
 .moments{padding-inline:0}
 .metrics div,.moments dl div{padding:0 12%}
 .banner{min-height:170px}
 .title{padding:18px 4%}
 .drawing{width:76%}
 .maparea{gap:16px}
 .zones{gap:2px 5px}
 .barText{align-items:flex-start;flex-wrap:wrap;gap:6px}
 .zone{padding:6px 8px}
}
@container (max-width:640px){
 .shell{padding:0 14px 12px}
 header{padding:12px 1px}
 .brand{gap:6px;font-size:12px;letter-spacing:.4px}
 .brand span{font-size:16px;letter-spacing:1px}
 .brand svg{width:18px}
 header button,.back{font-size:13px;min-height:35px;padding:6px 11px;gap:4px}
 .banner{align-items:flex-start;height:clamp(194px,45vw,235px);border-radius:16px 16px 0 0}
 .title{padding:20px 22px}
 .live{margin-top:6px}
 .drawing{width:107%;height:58%;right:-4%;max-height:140px}
 .metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 0;padding:17px 0 15px;border-radius:0 0 16px 16px}
 .metrics div,.moments dl div{padding:0 13%}
 .metrics div:nth-child(3):before,.moments dl div:nth-child(3):before{display:none}
 .strip{gap:3px}
 .strip button{padding:0;margin:0 1px 0 0;gap:4px;font-size:12px}
 .strip time{font-size:12px}
 .card{padding:16px 15px}
 .heading{gap:8px;flex-wrap:wrap;margin:22px 0 10px}
 h2{font-size:20px}
 .tabs{gap:1px;max-width:100%}
 .tabs button{padding:7px 11px;font-size:12px;min-height:32px}
 .summary{font-size:14px}
 .sample{gap:4px 10px;font-size:12px}
 .sample span:before{width:7px;height:7px;margin-right:4px}
 .plot{height:130px;margin:19px 3px 27px 26px}
 .slot span,.axis span b{font-size:10px}
 .axis span b{right:calc(100% + 5px)}
 .maparea{grid-template-columns:1fr;padding-bottom:4px}
 .zones{gap:1px 10px}
 .zone{font-size:13px}
 .map{max-width:311px}
 .moments{padding:13px 0}
 .moments dl{grid-template-columns:1fr 1fr;row-gap:11px}
 .columns{grid-template-columns:1fr;gap:12px}
 .columns h3{margin-bottom:8px}
 .row{font-size:13px}
 .explain,.interval,footer{font-size:12px}
}
@container (max-width:370px){
 .shell{padding:0 10px 11px}
 .brand svg,header button span{display:none}
 .title{padding:16px 13px}
 .metrics dt{font-size:12px}
 .tabs{display:grid;grid-auto-flow:column;width:100%}
 .tabs button{padding:6px 4px}
 .option{padding:5px 0}
 .strip{flex-wrap:wrap}
}
@media (prefers-reduced-motion:reduce){.strip button svg{animation:none!important}}

.banner[data-light=golden]{background:linear-gradient(125deg,#fff5df 15%,#ffdfad 58%,#c7b394)}
.banner[data-light=evening]{background:radial-gradient(ellipse at 75% 100%,#637988,transparent 60%),linear-gradient(135deg,#17313a 15%,#264957 68%,#35565e);color:#fff5dc}
.banner[data-light=evening] h1{color:#fff7dc}
.banner[data-light=evening] .live.connected i{background:#71edbc;box-shadow:0 0 14px #87fcbd}
.banner[data-light=evening] .drawing{filter:saturate(.8) brightness(.82)}
.pupil{animation:walkers 7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
@keyframes walkers{0%{transform:translate(-4px,0)}40%{transform:translate(1px,-1px)}60%{transform:translate(4px,0)}to{transform:translate(7px,-1px)}}
.switch,.paperView{scroll-margin-block-start:78px}
.switch{margin:23px 0 7px;border-bottom:1px solid #d2dbce}
.switch .tabs{gap:24px;background:none;border-radius:0;padding:0;justify-content:flex-start}
.switch .tabs button{border-radius:0;background:none;box-shadow:none;font-size:clamp(16px,2vw,19px);font-weight:660;border-bottom:3px solid transparent;margin-bottom:-1px;padding:10px 3px 14px}
.switch .tabs button[aria-pressed=true]{color:var(--teal);border-color:var(--teal);background:none;box-shadow:none}
.review>.heading{margin-top:18px}
.selfRanges{min-width:0}
.chapters{border-radius:19px;position:relative;overflow:hidden;color:#f9f4e1;background:radial-gradient(ellipse at 100% 100%,#2e7867,transparent 71%),#163f38;isolation:isolate}
.chapters[data-ink="1"]{background:linear-gradient(123deg,#293f54,#2e525f 65%,#516f74)}
.chapters[data-ink="2"]{background:linear-gradient(120deg,#5a3731,#83452e 69%,#99583c)}
.chapters:before,.chapters:after{content:"";position:absolute;z-index:-1;pointer-events:none}
.chapters:before{width:244px;height:244px;border-radius:50%;right:7%;top:83px;background:radial-gradient(circle at 44% 10%,#f2c586 0%,#c9965e 75%);box-shadow:0 0 0 2px #edd6a548,0 0 0 22px #edd6a516,0 0 0 48px #edd6a50e,0 0 0 80px #edd6a50a}
.chapters:after{width:55%;height:100%;right:0;bottom:0;background:linear-gradient(90deg,transparent,#183d36bb),linear-gradient(15deg,#0c302b,#327365);clip-path:polygon(0 100%,29% 91%,48% 78%,53% 79%,64% 66%,73% 65%,81% 58%,86% 62%,96% 51%,100% 49%,100% 100%)}
.chapters[data-ink="1"]:after{filter:hue-rotate(38deg)}
.chapters[data-ink="2"]:after{background:linear-gradient(24deg,#56352d,#ae5c3d)}
.chapter{padding:26px 34px 10px;min-height:225px;touch-action:pan-y}
.leafName{font-size:14px;color:#ffdda3;letter-spacing:2px;font-weight:600}
.chapter strong{display:block;width:70%;font:750 clamp(29px,4.5cqw,45px)/1.3 var(--song);margin:10px 0;letter-spacing:.02em}
.chapter .line,.chapter p{max-width:62%;line-height:1.8}
.chapter .line{font-size:15px;color:#fff6e4;min-height:50px}
.chapter p{font:650 clamp(16px,2cqw,19px)/1.65 var(--song);margin-top:6px}
.leafActions{display:flex;align-items:center;gap:10px;padding:13px 32px 24px}
.leafActions button,.printBtns button,.settings button,.atlas button[data-action=atlasPrint]{border:1px solid #c3d2c7;background:var(--paper);padding:10px 18px;font-weight:650}
.leafActions button:not([data-action=print]){color:white;font:28px/.85 system-ui;width:39px;height:39px;padding:0 0 4px;border-color:#ffffff63;background:#fff1}
.leafActions button:hover{background-color:#fff4}
.leafActions [data-action=print]{margin-left:auto;background:#fff6df;border:0}
.leafActions button[data-action=print]:hover{background:white}
.leafNumber{font:600 14px/1.5 system-ui;letter-spacing:1.5px}
.zone{background:linear-gradient(90deg,#dfebdd var(--portion),transparent var(--portion));position:relative}
.zone[aria-pressed=true]{color:var(--deep);box-shadow:inset 0 0 0 1.4px #12675e}
.provinceHero,.printBtns,.halves,.personalStops>div{display:flex;align-items:center;justify-content:space-between;gap:9px}
.provinceHero h3{font:700 clamp(18px,2cqw,22px)/1.56 var(--song)}
.globeSummary,.national p,.national figcaption,.settings p,.post small,.progress,.monthly{color:var(--muted);font-size:14px;line-height:1.8}
.atlas button[data-action=atlasPrint],.printBtns [data-action=download]{background:var(--teal);border-color:transparent;color:white;flex:none}
.atlas button:disabled,.printBtns button:disabled{opacity:.6}
.national{border-block:1px solid var(--line);margin:19px 0 9px}
.national summary{padding:12px 0;font-size:14px;font-weight:650;color:var(--teal)}
.national img{display:block;max-width:100%;height:auto;border:1px solid var(--line)}
.national figcaption a{color:var(--teal);text-decoration:underline;text-underline-offset:3px}
.national p{margin:0 0 12px}
.regionTable{display:grid;grid-template-columns:1fr 1fr;gap:28px}
table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{text-align:right;padding:10px 6px;border-bottom:1px solid #e6e8df}
th:first-child{text-align:left}
thead th{color:var(--muted);font-size:13px;font-weight:500}
tbody th{font-weight:620}
td:last-child{background:linear-gradient(90deg,#d4eae1 var(--fill),transparent 0) left bottom/100% 4px no-repeat;color:var(--teal)}
.visitor{margin-top:18px;border-radius:13px;display:flex;gap:15px;align-items:center;color:#fff4d8;background:#163945;padding:10px 14px;flex-wrap:wrap}
.visitor p{font-size:13px}
.visitor b{margin-left:auto;color:#ffe29f;font-weight:650}
.regionFoot{margin:12px 0 0}
.choices{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.choices button{display:grid;gap:3px;background:#fffefa;border-radius:12px;border:1px solid var(--line);justify-content:start;text-align:left;padding:12px 16px}
.choices button[aria-pressed=true]{background:#e3efe5;border-color:#438175;color:#144540}
.choices span{font-size:clamp(14px,1.8cqw,18px);font-family:var(--song);font-weight:700}
.post label{display:block;font-weight:650;margin:18px 0 7px}
.post textarea{resize:vertical;width:100%;height:83px;padding:12px 15px;font-family:inherit;font-size:16px;line-height:1.6;background:var(--paper);color:inherit;border:1px solid #9baea1;border-radius:11px}
.post textarea::placeholder{color:#587267}
.printBtns{margin:17px 0}
@container(min-width:680px){
 .paperView .printPreview{max-width:min(78%,648px)}
 .printBtns{max-width:648px;margin:17px auto 5px}
 .post:not([hidden])+.paperView .printBtns{justify-content:center}
}
.printPreview{display:block;max-width:100%;height:auto;margin:15px auto;box-shadow:0 4px 26px #1838301e;-webkit-user-select:auto;user-select:auto;-webkit-touch-callout:default;touch-action:auto}
.progress{text-align:center;padding:6px 0}
.divide{display:flex;height:14px;background:#dbe1d4;border-radius:10px;overflow:hidden}
.divide i:first-child{background:#257264}
.divide i+i{background:#d19459}
.halves{justify-content:start;gap:9%;margin:13px 0 19px}
.halves span{font-size:13px;color:var(--muted)}
.halves span:before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#dbe1d4;margin-right:6px}
.halves span:first-child:before{background:#257264}
.halves span:nth-child(2):before{background:#d19459}
.halves b{display:block;color:var(--deep);font-size:17px}
.journal dl{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px dashed #cad0c5;padding-top:14px}
.journal dd{font-size:21px}
.calendar h3{font-size:16px;margin:20px 0 5px}
.months{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));height:107px;gap:4px}
.months button{flex-direction:column;justify-content:flex-end;border-radius:4px;padding:2px;font-size:12px}
.months i{max-width:26px;width:70%;background:var(--teal);border-radius:6px 6px 1px 1px}
.months button[aria-pressed=true]{background:#f8edd7}
.months button[aria-pressed=true] i{background:#bd6643}
.months button[disabled]{opacity:.42}
.monthly{text-align:center;margin-top:9px}
.personalStops>div{margin:6px 0;background:linear-gradient(90deg,#e2eee1 var(--fill),#f6f6ec 0);padding:11px 13px;border-radius:6px;font-size:15px}
.personalStops strong{font-weight:640;text-align:right}
.settings{margin-top:20px}
.settings button{margin:11px 8px 0 0}
.settings [data-action=clear],.settings [data-action=clearNow]{color:#923e29}
.confirm{background:#fbedd8;padding:13px 16px;margin:14px 0 0;border-radius:12px}
@container(max-width:850px){
 .regionTable{grid-template-columns:1fr;gap:0}
 .regionTable table{table-layout:fixed}
 .regionTable table thead th:first-child{width:37%}
 .regionTable table thead th:last-child{width:35%}
 .regionTable table+table thead{visibility:collapse}
 .review .heading{flex-wrap:wrap}
 .chapters:before{width:193px;height:193px;right:3.5%;top:96px}
 .chapter{padding:24px 26px 5px}
 .chapter .line,.chapter p{max-width:64%}
 .leafActions{padding:14px 24px 21px}
}
@container(max-width:610px){
 .switch{margin-top:15px}
 .switch .tabs{display:flex;justify-content:space-between;gap:5px;padding:0 5px}
 .switch .tabs button{font-size:16px;padding:9px 4px 11px}
 .selfRanges,.selfRanges .tabs,.review>.heading>.tabs{width:100%}
 .selfRanges .tabs,.review>.heading>.tabs{display:flex}
 .selfRanges .tabs button,.review>.heading>.tabs button{flex:1 0 auto;padding:7px 3px;min-height:34px}
 .chapter{padding:19px 17px 7px;min-height:208px}
 .leafName{font-size:12px;letter-spacing:1px}
 .chapter strong{font-size:clamp(23px,7.1cqw,32px);width:78%}
 .chapter .line,.chapter p{max-width:100%;font-size:14px;line-height:1.7}
 .chapter .line{min-height:49px}
 .chapter p{font-size:15px}
 .leafActions{padding:11px 15px 18px;gap:8px}
 .leafActions button[data-action=print]{padding:9px 16px}
 .chapters:before{width:55px;height:55px;right:21px;top:28px;box-shadow:0 0 0 8px #fff2,0 0 0 17px #fff1}
 .chapters:after{height:50%;opacity:.6}
 .choices{gap:6px}
 .choices button{padding:9px 6px}
 .choices button span,.choices button small{font-size:13px}
 .choices button small{font-size:11px}
 .post small,.monthly,.progress,.settings p,.globeSummary{font-size:13px}
 .provinceHero{flex-wrap:wrap}
 .atlas [data-action=atlasPrint]{padding:9px 13px}
 .regionTable table{font-size:clamp(12px,3.7cqw,14px)}
 td,th{padding:11px 2px}
 .visitor{padding:12px;gap:7px}
 .visitor svg{width:48px;height:43px}
 .visitor p,.national summary,.national p,.national figcaption{font-size:12px}
 .visitor b{display:block;width:100%;padding-left:55px;font-size:13px}
 .halves{gap:3%;justify-content:space-between;align-items:flex-start}
 .halves span{font-size:12px;flex:1}
 .halves b,.personalStops>div{font-size:13px}
 .journal dl{grid-template-columns:1fr 1fr;row-gap:13px}
 .journal dd{font-size:18px}
 .settings button{padding:9px 12px}
}
@container(max-width:345px){
 .selfRanges .tabs button{font-size:11px;padding-inline:1px}
 .leafNumber{font-size:12px;letter-spacing:0}
 .leafActions{padding-inline:11px;gap:5px}
 .chapter strong{font-size:21px}
 .switch .tabs button{font-size:15px}
 .visitor b{padding:0}
 .choices{grid-template-columns:1fr 1fr}
}
@media(prefers-reduced-motion:reduce){.pupil{animation:none}}
`
