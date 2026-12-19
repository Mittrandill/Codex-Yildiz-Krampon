import {execFileSync} from 'node:child_process'
import {mkdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {coast} from './pixel-pack.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const home=process.env.YELBURNU_TOOLS||join(process.env.LOCALAPPDATA||'.','YildizKrampon','tools')
const tool=name=>join(home,'spritefusion-'+name+(process.platform==='win32'?'.exe':''))
const snapper=tool('pixel-snapper'),normals=tool('sprite-normals')
for(const p of [snapper,normals])if(!existsSync(p))throw Error('Araç bulunamadı '+p)
const run=(exe,args)=>execFileSync(exe,args,{stdio:'inherit',windowsHide:true})
const out=process.argv.includes('--apply')?'assets':'node_modules/.pixel-trial'
mkdirSync(join(out,'normals'),{recursive:true})
for(const [base,colors,size] of [['sokak',36,8],['forma',52,9.5]]){
  for(const [n,letter] of [['','a'],['2','b']]){
    run(snapper,['assets/piksel'+n+'.png',join(out,base+'-'+letter+'.png'),String(colors),'--pixel-size',String(size)])
  }
}
run(normals,['--normal-strength','1.1','--detail-strength','3.8','--shape-strength','1.25','--output-dir',join(out,'normals'),'--force',...coast.map(n=>'assets/coast/'+n+'.png')])
console.log('Piksel varlıkları',out)
