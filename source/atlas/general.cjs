'use strict'
// 本地推演图。共用现有外廓，不向正式地图写入房间、编号或路线。
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
const mod={}
const src=es.buildSync({
 stdin:{contents:"import {oldHalls} from './dimensions.js';export const hall=oldHalls.general",resolveDir:path.resolve(__dirname,'..')},
 platform:'node',write:false,bundle:true,format:'cjs'
}).outputFiles[0].text
Function('module',src)(mod)
const hall=mod.exports.hall
const html=fs.readFileSync(path.join(__dirname,'general.html'),'utf8').replace('/*HALL*/',JSON.stringify(hall))
const out=path.resolve(__dirname,'../../outputs/综合楼·分层推测.html')
fs.mkdirSync(path.dirname(out),{recursive:true})
fs.writeFileSync(out,html)
console.log(out,hall)
