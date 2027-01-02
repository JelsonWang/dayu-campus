// On Pages, only cache this project's own standalone shell. Never cache third-party tiles or personal files.
const id="dy-campus-4245a719ecab64483627e45c-722a647f8c1a9d80fdc00a37456e42d48cd8b8f0ec309d0ec0edf13e82234fb0"
const revision=Number('1798879068600')
const prefix=id.slice(0,id.lastIndexOf('-')+1)
const index=new URL('index.html',self.registration.scope).href
const parts=[["standard-00.bin","c5c49d46a53a16211eb787c3a5c27d1f80edab64e5aa8318de4c1bab0142ac4b"],["standard-01.bin","d25b499c31aaad1ad3a34c28a33b642a3b5ab5f119b20c9184eb092170d659fd"],["standard-02.bin","e9f72fbd738a418b55c8bb5b6530bb9aa8483b20c641c5e555898f0e9b9105a0"],["standard-03.bin","f1e1d3f80e17c33cab9435e79916edbe452afdba795fe48e4902836fbf4d9e15"],["standard-04.bin","7d0ff8efd11a5d3ce755761cc5f44315d5c020c989c61dd392139bd82bf71279"],["standard-05.bin","aa608598576a2911edc5ffe30dd2035c82072fb966e29ce9de81256f3e4e21a8"],["standard-06.bin","52f566273f21a39be72a5bfd4e5168e925f8e3abd8243f2591279a9cdcfc60bb"],["standard-07.bin","fdf33ebd122bdf3b3872a4a07ab66530e1452bcc694fb87a42188019770e49ad"],["standard-08.bin","8f9100cee9932c0595c461f4505ad0aa0312726092d516218fe0b8ef04f2582f"],["standard-09.bin","6924689be2eaee5e101eb32e8030cc2fcc72b23e0380d646f8903d62ac91414d"],["standard-10.bin","433db8801eecaeef606f73aee502be36ac47f1001f87740d727737f4369dbe73"],["standard-11.bin","0dc1932403323cbb9403f082eb3f174cfd10faac9ff8e1f40d9e3aa185a1cc81"],["standard-12.bin","8cf1c40d62d09cf644aa5db3b4a1ebbf40c728c1e89240283c0247a915beb3f5"],["standard-13.bin","38a91ed0229591b65ceda9acbce8718880614d3c51b4ea2be7c9bd8b40b6f764"],["standard-14.bin","d8d41689ab71908389f51c8a2d8234f108e97c7b072c68bc14668150e9e51f61"],["standard-15.bin","b72779b71a940b2f7d1e0c7519dd3c658762ebf51c3ae2d70c71e1ede92b5841"],["standard-16.bin","f8ae63d0c8b7a77c3eaa813b9d7c8c06e88f33b6637f3b04bf398d51fba47daa"],["standard-17.bin","207986d9c5eb10052d53fa5e0b5aa916fc4a171580327dd20aa2f106db5a963e"],["standard-18.bin","94e757466b8eb109d946a613e484913286d6e8d60ac7a697bd5b648183564719"],["standard-19.bin","76c6be8ac7006638ad2cd013313c3f01cae0d7c9aca5c94a981149ac9878edde"],["standard-20.bin","2c5bad013c571e6e78aaea1d4d69e3976afcf9b56fa54b88f6532654bbf5e58b"],["standard-21.bin","c0b5068003e72e12ba5115d4bc36c9cc11953c6fdc41c3f07772be09cf790a46"],["standard-22.bin","3681f42d3f013a49167c00749b7d2c1df66b7f13338facd30a2c55bfa995ebc8"],["standard-23.bin","d70ba57d66c8e995975dd8ef511c02d9b624e77f247cc45bfd06768b836940f9"],["standard-24.bin","67cca0767ace8f577894d79649c53a23d7a16a858fa4580b4a22d1d3a4dc1237"],["standard-25.bin","af143eaac290bccea6116e6b973ca76a87e216fe9936312bb16ebcb8adc5ee9c"],["standard-26.bin","2cb8abb07593fc34d0050719f2c538c0f97fab44aa43200c8d2ee62acb41ae5a"],["standard-27.bin","ea0716dcfeb6a4ab2c37a3cd3d63a9e3a4f99e53f7c56d7d9c1288801da34e3b"],["standard-28.bin","3a30e986b065c5cd164ddf06dcf758cb1dff256f1467d17e3c28b5c092c15d48"],["standard-29.bin","ec9f82a5d13d5b98f880f5ea7c0d735a7517ab79ce7c570112b21c960c366f2b"],["standard-30.bin","2020753c8b69f77245cb6b57b6786e4c5d6e070ca5fe4f254816ec42c19a964d"],["standard-31.bin","6c399cd6c53d71177952c8b39b7009d4e8b8f9c117539013c7d21ad09792f1ea"],["standard-32.bin","5bd5ff3ec382573b7966b407aa39ee8c8daed58272f8d6ce4a8de253d2f1d167"],["standard-33.bin","bfc1d38d3000a1f8e0658bb7adc9124e9d34d1427a1e58a52eb8e9abe05d0ce5"],["standard-34.bin","84a1ff1fbe6d79c6c3c450c488cd88e8619cc2d397026daa574d63a91bddb2ed"],["standard-35.bin","763fa3e7271f64662eb1c04d96a1a1fdde4e545219a044bac124fdf77efe44d4"],["standard-36.bin","0a89a5485f83b0b82018233787df104606d62cf5dbf88b6b495779c6d563b77f"],["standard-37.bin","d479ce4ee4a7ac4134a364b80c77183e61646acae22235276954e71f5ff9f932"],["standard-38.bin","2af4c2196bf4ac72f52d481f4f30c0ea9efbdfdad4dac3259a3e46accfd76a34"],["standard-39.bin","a814c24dc81b791d01e4d3f7b2eb29836a2418411439f0e99db000a7671187a4"],["standard-40.bin","f9facefa3d903c5f8a5b5d6422dc395f2833f7aa6ef3fd0a8d425d6b705f286b"],["standard-41.bin","7dba547f4693e2c2c4e91b7010ec0e308482867a4e8a8dbd85370380fa141e85"],["standard-42.bin","27c5afce473d5eec49a68384f186f9fe5e8fbb78361e53d6fa68287b77ae3a99"],["standard-43.bin","5b86075462f877157093ada4a363bd6dc980c7382c366e6b34bbb48be4f29685"],["standard-44.bin","b2ec41c89c2845f028a5f97ed23871587e4eb20d9f654608fa26f7cba506a331"],["standard-45.bin","5ce38b09a0c228688de88572619da0f24db3841b4c0447c13cf5e296503e50a8"],["standard-46.bin","cfb3ce50e0ce6021862562fc40de3b31f2b8548da90ef5a2570357bdd4290276"],["standard-47.bin","5bd20700bef9ded39ac408a1514ff439a0911922ab88edcd9f79551472ae9907"],["standard-48.bin","ec71cfabbfa7df4de162d5c0e107df82359cead601b9cbd9cb86280e873f8b18"],["standard-49.bin","ae64914c4431b4fa5d07375f7d7c991d425077772e3466eab1f01bd1f55f4d66"],["standard-50.bin","7977819ba4fdf4c3e5097ee1c75a4bfcfa9c0ab5633fe5be1d52e58a93d95882"],["standard-51.bin","a71c4b18368e249030949de91c516709932ff8d0c1607a7be060ac97581901b5"],["standard-52.bin","f3e9eb4fa2f1e87bd979733a4cf77745c7367309505b49a875e6b78df4ee2ca0"],["standard-53.bin","f9bb7dcdb08248452ee5654706f55bb956091d4e81ec4b60a865e7bce781038d"],["standard-54.bin","9372ea9a3ce9840f0a41c218f01f535cd3f4adde4870ca42a37f89584036de44"],["standard-55.bin","a919a2c695558210fb7f619b3f2c2ef6594d75382e6497def1b9be6fe1ffd8a2"],["standard-56.bin","2a006715be177eaaa15c644bb3aae504bdadc616de2334fe119c47e8c7a2e9c2"],["standard-57.bin","a3c349ebd19bf09644498c9328b2821dc1222b776572c8709e8b7751672dd9e7"],["standard-58.bin","a72a39e3aed222495ca8bf74e05a0b5099882dfc2b402cb148c7446301699e76"],["standard-59.bin","bcf7262f48db3efb3f53fd7d1f97369c0cad36dfb00784f9d36eb8e848103aa1"],["standard-60.bin","3cf7d0870080b82cb5f20f003dc027235db930749b9eb2d3383e8a835a915ac9"],["standard-61.bin","079682bc69a48e19a42fd6fef10ed2742f6938412ed16ce2f0a63b8684691163"],["standard-62.bin","87da98568c022610b0bf11869cdb5d65f83bbec3db0cb7201b04f8aa57ca5cec"],["standard-63.bin","6fdc656dc8db69244112f7b498154decd03bc79830b9d8066c086eca9706f410"],["standard-64.bin","76fecf8423d00372c03195dd4a6f3a90a570415b6d8f23cf52c183ad394a7175"],["standard-65.bin","03abbae804b7c10bf337ac01010d2abe59fa04f59b54df7b072215dff25620ec"],["standard-66.bin","1e66afa24923144e7caa69ef62172b355aa396391ddd3098071de1d7ed62e6c8"],["standard-67.bin","74b1b712364336d19ec0c79a27f4db4e9a25be92c7d8778751175127c4ca39e0"],["standard-68.bin","2b5dd21641334d52ba213aa374a03748a1e283535ed955176c3bd845617ab5d3"],["standard-69.bin","be544b3f9436eab3d4fd7baaf5ce101cfb1b8a201ac949aaecf653cafdde4202"],["standard-70.bin","41177260d95f82386e197aaf825850b09c99e00e846c5168bfd0a92a287f6f43"],["standard-71.bin","df16bba0a462d8d8d099fd9e27db3035fafe2ce2ee73710ef0496aae48993aa6"],["standard-72.bin","9b36986ac8e9646b87bbb834ca258930a26a1b6214a3448c3f7f86363fc04162"],["standard-73.bin","bfb6fa5ee742bd098229d8cb7d76c0d87d8f2c7b119902015f9a311f860d836c"],["standard-74.bin","501f896ff93c7d0e6d196a94aa3f68a305db0f57270aed6d28de8af11ba9b7f7"],["standard-75.bin","0879dd727930bb7669bfed7a595b41fa52d2018de93ab04e09a29016ef5ee02a"],["standard-76.bin","454dc7e5a08fa37679d82050810407926f9c8a00f5269ceb3aa9243b62faa889"],["standard-77.bin","468de8077922ba6583e649437fa8947ff3e4718b1dc93d2e3b3a819413edd0f2"],["standard-78.bin","9b0978393595cfc66b7ff21892594125c341e2259210d8f0bcbc5abc46a24bb9"],["standard-79.bin","48e93a471a88998711da5ff3c0b4f71b3bb157762a7eb824e2dea7509178fcea"],["standard-80.bin","e3bb8f74c606fbcc0e504a8d49e98c2274fafd6847d8a9e281d2b49b6183c8df"],["standard-81.bin","fe52f4fd8108140b8570004353275c1409370fda9e205d6be0375d4150f7878e"],["standard-82.bin","de4f04f61b27bda4a04f874a28ec46a1d38e26cf9a117d28bca7a83760693d38"],["standard-83.bin","1c51f5e7ff586ff68b4e37a32bf9f3cbc4bad5d597e28c729ee138361bcafd2f"],["standard-84.bin","3139f96860c866a429b5477e44807ec5c3f9f5c535db9d04e0db4a77af4dcf17"],["standard-85.bin","c07b5bb9a200619f0b24987a960748dd25a2dfe5fc4ea40ce3ba3fcd354f827b"],["standard-86.bin","6e53bfda14237cbc64e1792ad8fa84b345b0087605404340c20a86675f304ac0"],["standard-87.bin","8667de02e288e7e262dfabfee3c06fc7da9cb03e08213f19640bf8f853b27c21"],["standard-88.bin","5e1e7e8cc156f8cbb58c9978becd9d98fd45b5defa02430229f190b2197babea"],["standard-89.bin","21cfb86366564e123f35026c4939d5c22b3e92d7ea7f49e41787fb9a89cd933e"],["standard-90.bin","675e7beb5cc7be80c5b7252df72ffedcfbcbce8d0edd3b2b86eb1f14f81f478b"],["standard-91.bin","9e6c0ea9070cab72c045b59b8cece700d056700af644d83f35ab12c8aca4c5e3"]]
const trust={"origin":"JelsonWang/dayu-campus/main","key":"MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE744cDmFUY10Q6HQJMSLlcDOLieLKs/R4W5Tr/o/U+Yha5j55UzS762wvV4TR16lq/V2fO9JhmQOh0dAiQj8yLA==","hash":"a505cefb05406e2c71aad0900d711027ce14cd52d2581d0386fa194af0d8508e"}
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
let publicKey
async function verifiedNext(ticket){
 const {payload,signature,entry}=ticket
 if(!trust||typeof payload!=='string'||payload.length>16000||typeof signature!=='string'||signature.length>256||
    !Number.isSafeInteger(entry?.bytes)||entry.bytes<1||entry.bytes>48*1024*1024||!/^[a-f0-9]{64}$/.test(entry.sha256)||
    typeof entry.signature!=='string'||entry.signature.length>256)return
 if(!publicKey)publicKey=await crypto.subtle.importKey('spki',raw(trust.key),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 const valid=(signature,data)=>crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},publicKey,raw(signature),data)
 const data=raw(payload)
 if(!await valid(signature,data))return
 const m=JSON.parse(new TextDecoder().decode(data))
 if(m.schema!=='dycampus.1'||m.origin!==trust.origin||!Number.isSafeInteger(m.revision)||m.revision<=revision)return
 const proof=new TextEncoder().encode(['dycampus.entry.1',payload,entry.bytes,entry.sha256].join('\n'))
 if(await valid(entry.signature,proof))return {...entry,revision:m.revision}
}
const isCampus=k=>k.startsWith(prefix)&&k!==id&&/^[a-f0-9]{64}$/.test(k.slice(prefix.length))
async function previous(){
 for(const key of (await caches.keys()).reverse().filter(isCampus)){
  const res=await caches.match(index,{cacheName:key})
  if(res&&await matches(res,key.slice(-64)))return res
 }
}
async function matches(res,hash,size){
 if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))return false
 const bytes=await res.clone().arrayBuffer()
 return (!size||bytes.byteLength===size)&&await digest(bytes)===hash
}
async function verify(res){
 if(!await matches(res,id.slice(-64)))throw Error('页面和缓存脚本版本不同')
}
let checked=false
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(id),saved=await cache.match(index)
 if(saved){
  await verify(saved)
  checked=true
 }else if(!await previous()){
  // 直接访问单文件时没有分段预存。已有旧版时等用户自行补齐，避免浏览器更新脚本就下载整包。
  const portable=new URL('dayu-campus.html',self.registration.scope)
  portable.searchParams.set('v',id.slice(-16))
  const res=await fetch(portable,{cache:'reload',credentials:'omit'})
  await verify(res)
  await cache.put(index,res)
  checked=true
 }
 await self.skipWaiting()
})()))
async function compact(){
 const saved=await caches.match(index,{cacheName:id})
 if(!saved)return
 if(!checked)await verify(saved)
 checked=true
 const keys=await caches.keys()
 await Promise.all(keys.filter(isCampus).map(k=>caches.delete(k)))
 const bucket='dayu-verified-parts-v1'
 if(!keys.includes(bucket))return
 // 只释放已经由完整离线页取代的同一版标准分段。保留轻量版、未完成的新版与其他站点的缓存。
 const cache=await caches.open(bucket)
 await Promise.all(parts.map(async ([file,hash])=>{
  const key=new URL('mobile/'+file,index).href
  const res=await cache.match(key)
  if(res?.headers.get('X-Dayu-Hash')===hash)await cache.delete(key)
 }))
}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await compact().catch(()=>{})
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{
 if(e.data?.type==='dy:offline-ready'&&e.data.revision===revision)e.waitUntil(compact().catch(()=>{}))
})
// 只在重新进入时查版本。慢网、离线和发布不同步时仍可打开已核验的校园。
// 校验清单、所属频道和与清单绑定的网页签名。CDN 尚未同步时继续用本地校园。
async function enter(request,saved){
 if(!revision||!trust)return saved||fetch(request)
 if(!self.navigator.onLine)return saved
 const controller=new AbortController()
 let timer=setTimeout(()=>controller.abort(),1400)
 const get=url=>fetch(url,{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'})
 try{
  const channel=new URL('channel.json',index)
  channel.searchParams.set('t',Math.floor(Date.now()/30000))
  const res=await get(channel)
  if(!res.ok)return saved
  const text=await res.text()
  if(text.length>20000)return saved
  const next=await verifiedNext(JSON.parse(text))
  if(!next)return saved
  clearTimeout(timer)
  timer=setTimeout(()=>controller.abort(),4500)
  const fresh=new URL(index)
  fresh.searchParams.set('rev',next.revision)
  const page=await get(fresh)
  return await matches(page,next.sha256,next.bytes)?page:saved
 }catch{return saved}
 finally{clearTimeout(timer)}
}
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url)
 url.search='';url.hash=''
 if(r.mode!=='navigate'||r.method!=='GET'||![self.registration.scope,index].includes(url.href))return
 e.respondWith((async()=>{
  const saved=await caches.match(index,{cacheName:id})
  if(saved&&await matches(saved,id.slice(-64)))return enter(r,saved)
  const last=await previous()
  if(last&&!self.navigator.onLine)return last
  try{
   const res=await fetch(r)
   if(!trust||await matches(res,trust.hash))return res
  }catch(error){if(last)return last;throw error}
  // 首次分段尚未存完，或浏览器刚好在换版。只接收与脚本同版或已签名的新入口。
  return await enter(r,last)||new Response('校园正在更新，请稍后重试。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})
 })())
})
