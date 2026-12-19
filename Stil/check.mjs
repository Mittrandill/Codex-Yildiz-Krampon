import {chromium} from '../P0/node_modules/playwright-core/index.mjs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('onizleme',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:844}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e);console.log(e)})
 page.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text());console.log(msg.text())}})
 await page.goto(new URL('index.html?capture',import.meta.url).href)
 await page.waitForFunction(()=>window.lab && document.querySelector('time').textContent)
 await page.evaluate(()=>{lab.setKey('KeyD',true);lab.advance(23);lab.setKey('KeyD',false);lab.setKey('KeyL',true);lab.advance(9);lab.setKey('KeyL',false);lab.advance(21)})
 const pos=()=>page.evaluate(()=>[lab.match.tick,lab.match.ball.x,lab.match.ball.z,lab.match.stats.shots])
 const first=await pos()
 console.log('Position',first)
 for(let i=0;i<3;i++){
   await page.keyboard.press('Digit'+(i+1))
   await page.evaluate(()=>lab.draw())
   if(i===0){
     await page.waitForFunction(()=>lab.fieldLoaded)
     await page.evaluate(()=>lab.draw())
     await page.keyboard.press('KeyV')
     await page.evaluate(()=>lab.draw())
     await page.locator('figure').screenshot({path:'onizleme/yakin.jpg',quality:95})
     await page.keyboard.press('KeyV')
     await page.evaluate(()=>lab.draw())
   }
   if(i===2){await page.waitForTimeout(1200);await page.evaluate(()=>lab.draw())}
   await page.waitForTimeout(150)
   assert.deepEqual(await pos(),first)
   await page.locator('figure').screenshot({path:'onizleme/'+['arcade','piksel','iskele'][i]+'.jpg',quality:95})
   if(i===2){
     await page.keyboard.press('KeyV')
     await page.evaluate(()=>lab.draw())
     await page.locator('figure').screenshot({path:'onizleme/iskele-yakin.jpg',quality:95})
     await page.keyboard.press('KeyV')
   }
   await page.keyboard.press('KeyM')
   await page.evaluate(()=>lab.draw())
   assert.equal(await page.locator('nav button').nth(i).getAttribute('aria-pressed'),'true')
   await page.keyboard.press('KeyM')
   await page.evaluate(()=>lab.draw())
   assert.equal(await page.locator('nav button').nth(i).getAttribute('aria-pressed'),'true')
   assert.deepEqual(await pos(),first)
   await page.keyboard.press('KeyC')
   await page.locator('#art').evaluate(img=>img.decode())
   await page.keyboard.press('KeyC')
 }
 assert.equal(errors.length,0)
 assert.equal(first[3],1)
 await page.evaluate(()=>{lab.reset();lab.switchStyle(0);lab.setKey('KeyJ',true);lab.advance(4);lab.setKey('KeyJ',false);lab.advance(26)})
 assert.equal(await page.evaluate(()=>lab.match.stats.passes),1)
 const old=await pos()
 await page.keyboard.press('KeyG')
 await page.evaluate(()=>lab.advance(150))
 assert.equal(await page.evaluate(()=>lab.match.score[0]),1)
 await page.keyboard.press('KeyG')
 assert.deepEqual(await pos(),old)
 const live=await browser.newPage({viewport:{width:1366,height:768}})
 live.on('pageerror',e=>errors.push(e))
 await live.goto(new URL('index.html',import.meta.url).href)
 await live.waitForFunction(()=>document.querySelector('time').textContent)
 await live.click('#mode')
 await live.locator('figure').screenshot({path:'onizleme/mahalle.jpg',quality:95})
 for(const i of [0,2,1]){
   await live.locator('nav button').nth(i).click()
   await live.waitForTimeout(i===2?1800:250)
   assert.equal(await live.locator('#mode').textContent(),'Maça dön')
   if(i!==1)await live.locator('figure').screenshot({path:'onizleme/mahalle-'+(i===0?'arcade':'3b')+'.jpg',quality:95})
 }
 await live.keyboard.down('KeyD')
 await live.waitForFunction(()=>document.querySelector('#streetAction').textContent.includes('Asya'))
 await live.keyboard.up('KeyD')
 await live.keyboard.press('KeyE')
 await live.waitForFunction(()=>document.querySelector('#streetAction').textContent.includes('Duvar pası'))
 for(const i of [1,3,2]){
   await live.keyboard.press('Digit'+i)
   assert.match(await live.locator('#streetAction').textContent(),/Duvar pası/)
 }
 await live.keyboard.press('KeyE')
 await live.click('#mode')
 await live.keyboard.press('KeyV')
 await live.waitForFunction(()=>document.querySelector('#place').textContent.includes('Yağmur'))
 await live.keyboard.press('KeyV')
 await live.keyboard.down('KeyD')
 await live.waitForFunction(()=>document.querySelector('time').textContent==='1:29')
 await live.keyboard.up('KeyD')
 await live.click('#pause')
 await live.waitForSelector('.overlay:visible')
 await live.click('#video')
 await live.waitForFunction(()=>document.querySelector('video').currentTime>.1)
 await live.click('#back')
 await live.click('.resume')
 await live.click('#demo')
 await live.waitForFunction(()=>document.querySelector('#score').textContent==='1 – 0')
 await live.click('#demo')
 await live.waitForFunction(()=>document.querySelector('#score').textContent==='0 – 0')
 assert.equal(errors.length,0)
 await live.close()
 const street=await browser.newPage({viewport:{width:1200,height:800}})
 street.on('pageerror',e=>errors.push(e))
 await street.goto(new URL('index.html#mahalle-1',import.meta.url).href)
 await street.waitForFunction(()=>document.querySelector('#streetAction').textContent.length>0)
 await street.click('#video')
 await street.waitForFunction(()=>document.querySelector('video').src.endsWith('Yelburnu.mp4')&&document.querySelector('video').currentTime>.1)
 await street.click('#back')
 for(const i of [1,2,3]){
   await street.evaluate(i=>location.hash='mahalle-'+i,i)
   await street.waitForFunction(i=>document.querySelectorAll('nav button')[i-1].getAttribute('aria-pressed')==='true',i)
 }
 const bounds=await street.locator('#scene').boundingBox()
 await street.mouse.click(bounds.x+bounds.width*1478/1600,bounds.y+bounds.height*307/900)
 await street.waitForFunction(()=>!document.querySelector('main').classList.contains('walk'))
 assert.equal(await street.locator('nav button').nth(2).getAttribute('aria-pressed'),'true')
 assert.equal(await street.locator('time').textContent(),'1:30')
 await street.close()
 assert.equal(errors.length,0)
 console.log('Shot, pass, styles, concept and rendering OK')
 if(process.argv.includes('--video'))for(const walking of [true,false]){
   const name=walking?'Yelburnu':'Yildiz-Krampon'
   const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','onizleme/'+name+'.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
   const done=once(ff,'exit')
   const clip=await page.locator('figure').boundingBox()
   const session=await page.context().newCDPSession(page)
   for(let i=0;i<3;i++){
     if(walking){
       await page.evaluate(i=>{
         lab.switchStyle(i);lab.setKey('KeyM',true)
         lab.setKey('KeyA',true);lab.walk(12);lab.walk(1.7);lab.setKey('KeyA',false)
         lab.setKey('KeyD',true);lab.walk(1.7);lab.setKey('KeyD',false);lab.walk(.2)
       },i)
     }else await page.evaluate(i=>{lab.reset();lab.switchStyle(i);lab.replay();lab.draw()},i)
     for(let k=0;k<(walking?150:115);k++){
       if(walking)await page.evaluate(k=>{
         if(k===12)lab.setKey('KeyD',true)
         if(k===131)lab.setKey('KeyD',false)
         lab.walk(1/30)
       },k)
       else await page.evaluate(n=>lab.advance(n),k>=30&&k<81?1:2)
       const frame=await session.send('Page.captureScreenshot',{format:'jpeg',quality:94,clip:{...clip,scale:1},optimizeForSpeed:true})
       const bytes=Buffer.from(frame.data,'base64')
       if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
       if(!walking&&k===58)writeFileSync('onizleme/gol-'+(i+1)+'.jpg',bytes)
     }
     if(walking)await page.keyboard.press('KeyM')
     console.log('Recorded',name,i+1)
   }
   ff.stdin.end()
   assert.equal((await done)[0],0)
 }
}finally{await browser.close()}
