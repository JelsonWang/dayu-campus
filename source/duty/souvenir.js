import {readyPrint,footer} from '../camera/print.js'
import {saveMedia} from '../save-media.js'
import {source} from '../bulletin/photos.js'
import {makePaper} from './paper.js'
export async function makeSouvenir(state){
 await readyPrint()
 const {blob,name}=await makePaper(state,key=>source({key}),footer)
 return {blob,name,save:()=>saveMedia(blob,name)}
}
