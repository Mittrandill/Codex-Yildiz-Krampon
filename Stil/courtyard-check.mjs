import {chromium} from '../P0/node_modules/playwright-core/index.mjs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const errors=[]
 const page=await browser.newPage({viewport:{width:1280,height:844}})
 page.on('pageerror',e=>errors.push(e))
 await page.goto(new URL('index.html?capture#cinaralti',import.meta.url).href)
 await page.waitForFunction(()=>window.lab&&document.querySelector('#streetAction').textContent)
 const fig=page.locator('figure'),bounds=await fig.boundingBox()
 const step=dt=>page.evaluate(dt=>{lab.walk(dt);return lab.street},dt)
 const click=(x,y)=>page.mouse.click(bounds.x+x*2,bounds.y+y*2)
 const key=code=>page.keyboard.press(code)
 const tip=()=>page.locator('#streetAction').textContent()
 const held=(key,down)=>down?page.keyboard.down(key):page.keyboard.up(key)
 // Exercise all headings, including the four diagonal pairs at both speeds.
 for(const sprint of [false,true]){
   if(sprint)await held('ShiftLeft',true)
   for(const [dir,keys] of ['D','DS','S','AS','A','AW','W','DW'].entries()){
     for(const k of keys)await held('Key'+k,true)
     const p=await step(.026)
     assert.equal(p.direction,dir)
     assert.equal(p.running,sprint)
     for(const k of keys)await held('Key'+k,false)
   }
   if(sprint)await held('ShiftLeft',false)
 }
 await held('KeyW',true)
 for(let i=0;i<20;i++)await step(1/20)
 const stopped=await step(1/20)
 assert(stopped.y>=239&&stopped.y<244&&!stopped.moving)
 await held('KeyW',false)
 await page.reload()
 await page.waitForFunction(()=>window.lab&&document.querySelector('#streetAction').textContent)
 await fig.screenshot({path:'onizleme/meydan.png'})
 const clip=process.argv.includes('--clip')
 let ff,done,cdp
 if(clip){
   ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','png','-i','-','-c:v','libx264','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart','onizleme/Cinaralti.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
   done=once(ff,'exit')
   cdp=await page.context().newCDPSession(page)
 }
 try{
   for(let i=0;i<405;i++){
     if(i===22)await click(502,249)
     if(i===96)assert.match(await tip(),/Top sende/)
     if(i===135)await key('KeyE')
     if(i===141)await click(169,165)
     if(i===165)await held('ShiftLeft',true)
     if(i===216)await held('ShiftLeft',false)
     if(i===246)assert.match(await tip(),/Kurtardın/)
     if(i===295)await key('KeyE')
     if(i===309)await click(238,275)
     if(i===357)await key('KeyT')
     if(i===365)await held('KeyD',true)
     const p=await step(1/30)
     if(i<357)assert(((p.x-320)/68)**2+((p.y-205)/34)**2>=1)
     if(i===305)assert.equal(p.quest,2)
     if(i===260)await fig.screenshot({path:'onizleme/deniz.png'})
     if(clip){
       const {data}=await cdp.send('Page.captureScreenshot',{format:'png',clip:{...bounds,scale:1},optimizeForSpeed:true})
       if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
     }
   }
 }finally{
   if(clip){ff.stdin.end();assert.equal((await done)[0],0)}
 }
 await held('KeyD',false)
 await page.click('#square')
 assert.equal((await step(1/30)).quest,2)
 await key('Digit1');await step(1/30)
 assert(await page.locator('#square').isHidden())
 await key('Digit2');await step(1/30)
 await key('KeyM')
 await page.evaluate(()=>lab.draw())
 assert.equal(await page.locator('time').textContent(),'1:30')
 assert.deepEqual(errors,[])
 // Native, unscaled poses from the same character renderer used by the game.
 const sheet=await browser.newPage({viewport:{width:1152,height:576}})
 await sheet.setContent('<style>body{margin:0;background:#755566}canvas{image-rendering:pixelated;width:1152px}</style><canvas width=576 height=288></canvas>')
 await sheet.addScriptTag({content:readFileSync('captain.js','utf8').replaceAll('export ','')})
 await sheet.evaluate(()=>{
   const c=document.querySelector('canvas').getContext('2d')
   for(let i=0;i<8;i++)for(let row=0;row<4;row++){
     captain(c,{direction:i,cycle:[0,0,.29,.56][row],running:row>1},i*72+36,61+row*72,row>0,0)
   }
 })
 await sheet.screenshot({path:'onizleme/yonler.png'})
 console.log('Eight directions, walk/run, collision, path, ball, return and style switching OK')
}finally{await browser.close()}
