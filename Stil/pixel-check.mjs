import {chromium} from '../P0/node_modules/playwright-core/index.mjs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readFileSync} from 'node:fs'
import {PNG} from 'pngjs'
import pixelmatch from 'pixelmatch'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('onizleme',{recursive:true})

const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 await page.goto(new URL('index.html?capture',import.meta.url).href)
 await page.waitForFunction(()=>window.lab && document.querySelector('time').textContent)
 const snap=async name=>page.locator('figure').screenshot({path:'onizleme/'+name+'-sonra.png'})
 await snap('saha')
 await page.keyboard.press('KeyM')
 await page.evaluate(()=>lab.draw())
 await snap('sokak')
 for(const name of ['saha','sokak']){
   const {data:a,width:w,height:h}=PNG.sync.read(readFileSync('onizleme/'+name+'-sonra.png'))
   const b=PNG.sync.read(readFileSync('onizleme/'+name+'-once.png'))
   assert.equal(w,1280);assert.equal(h,720)
   const changed=pixelmatch(a,b.data,null,w,h,{threshold:.1,includeAA:true})
   assert(changed>0)
   console.log(name,'changed',changed,'of',w*h)
   // The row of benches is below the action labels. A true 2x render must
   // replicate every source pixel to a uniform 2x2 square.
   let blocks=0
   for(let y=536;y<634;y+=2)for(let x=0;x<1280;x+=2){
     const i=(y*w+x)*4
     for(const j of [i+4,i+4*w,i+4*w+4])assert(a.subarray(i,i+4).equals(a.subarray(j,j+4)))
     blocks++
   }
   console.log(name,'uniform pixel blocks',blocks)
 }
 // Verify physical pixel sizing for a fractional viewport, also on a scaled desktop.
 for(const scale of [1,1.25,2]){
   const test=await browser.newPage({deviceScaleFactor:scale,viewport:{width:1452,height:982}})
   await test.goto(new URL('index.html?capture',import.meta.url).href)
   await test.waitForFunction(()=>document.querySelector('time').textContent)
   await test.click('#grid')
   const size=await test.locator('#pixels').boundingBox()
   assert(Math.abs(size.width*scale-640*Math.floor(1452*scale/640))<.04)
   assert(Math.abs(size.height*scale-360*Math.floor(1452*scale/640))<.04)
   await test.keyboard.press('KeyB')
   assert.equal((await test.locator('#pixels').boundingBox()).width,1452)
   await test.close()
 }
 if(process.argv.includes('--clip')){
   const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','png','-i','-','-c:v','libx264','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart','onizleme/Piksel.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
   const done=once(ff,'exit')
   const cdp=await page.context().newCDPSession(page)
   const clip={...await page.locator('figure').boundingBox(),scale:1}
   for(let i=0;i<390;i++){
     await page.evaluate(i=>{
       if(i===42)lab.setKey('KeyD',true)
       if(i===126)lab.setKey('ShiftLeft',true)
       if(i===198){lab.setKey('KeyD',false);lab.setKey('ShiftLeft',false)}
       if(i===242){lab.setKey('KeyM',true);lab.replay()}
       if(i<242)lab.walk(1/30)
       else if(i<257)lab.draw()
       else if(i<372)lab.advance(i>=287&&i<338?1:2)
       else lab.draw()
     },i)
     const {data}=await cdp.send('Page.captureScreenshot',{format:'png',clip,optimizeForSpeed:true})
     if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
   }
   ff.stdin.end()
   assert.equal((await done)[0],0)
 }
 for(const fps of [20,60,120]){
   await page.evaluate(fps=>{
     lab.reset()
     if(document.querySelector('#pixels').hidden)throw Error('Pixel scene hidden')
     if(!document.querySelector('main').classList.contains('walk'))lab.setKey('KeyM',true)
     for(const code of ['KeyA','KeyD']){
       lab.setKey(code,true);lab.setKey('ShiftLeft',true)
       for(let i=0;i<5*fps;i++)lab.walk(1/fps)
       lab.setKey(code,false);lab.setKey('ShiftLeft',false)
     }
     lab.walk(1/fps)
   },fps)
   assert.match(await page.locator('#streetAction').textContent(),/Taş Saha/)
 }
 assert.deepEqual(errors,[])
 console.log('Pixel capture, 2x blocks, DPR sizing and lane endpoints OK')
}finally{await browser.close()}
