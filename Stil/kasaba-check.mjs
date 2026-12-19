import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from '../P0/node_modules/playwright-core/index.mjs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1440,height:908}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  await page.goto(new URL('kasaba.html?capture',import.meta.url).href)
  await page.waitForFunction(()=>window.lab,null,{timeout:8000})
  const click=selector=>page.locator(selector).click()
  const snap=name=>page.screenshot({path:'onizleme/'+name+'.png'})
  const move=id=>page.evaluate(id=>lab.move(lab.places.find(a=>a.id===id)),id)
  const step=dt=>page.evaluate(dt=>lab.advance(dt),dt)
  const paths=await page.evaluate(()=>{
    const {nav}=lab.world
    return {count:lab.places.length,people:new Set(lab.places.flatMap(p=>p.people.split(' · ')).filter(Boolean)).size,
      missing:lab.places.filter(a=>!nav.route(lab.p,a)).map(a=>a.id)}
  })
  console.log(paths)
  await snap('kasaba')
  await click('#open')
  await snap('harita')
  await page.locator('#search').fill('ipek')
  assert.equal(await page.locator('#results button').count(),2)
  await click('[data-id="bikes"]')
  await click('#go');await step(12)
  assert.match(await page.locator('#act').textContent(),/Bisikletçi.*İpek/)
  await page.keyboard.down('ArrowDown');await step(.2);await page.keyboard.up('ArrowDown')
  assert((await page.evaluate(()=>lab.p.y))>1250)
  await move('west')
  await page.keyboard.press('KeyE');await step(1)
  assert(await page.evaluate(()=>lab.ride.waiting))
  await page.keyboard.press('Escape');await step(.01)
  assert(await page.evaluate(()=>!lab.ride))
  await page.keyboard.press('KeyE');await step(21)
  assert(await page.evaluate(()=>lab.ride&&!lab.ride.waiting))
  await step(8);await snap('kasaba-tren')
  await step(7)
  assert(await page.evaluate(()=>!lab.ride&&lab.p.x===2820))
  await click('#act');await step(17)
  assert(await page.evaluate(()=>!lab.ride&&lab.p.x===1000))
  await snap('kasaba-gar')
  await page.evaluate(()=>{
    const {world,places}=lab
    for(const b of places){
      lab.move(places.find(p=>p.id==='home'))
      lab.start(b);lab.advance(45)
      if(lab.p.x!==b.x||lab.p.y!==b.y||!world.nav.free(b.x,b.y))throw Error('Unreachable '+b.name)
    }
    if(world.nav.free(1442,1950)||world.nav.free(702,480)||!world.nav.free(1560,480))throw Error('Collision')
  })
  for(const id of ['west','forest','square','pier','light','school','pitch','mill','pond','east','cave','cityflat','beach']){
    await move(id)
    await snap('kasaba-'+id)
  }
  assert.deepEqual(paths.missing,[])
  assert.equal(paths.people,32)
  await move('square')
  await page.keyboard.press('KeyE')
  await page.waitForURL('**/index.html#cinaralti')
  await page.locator('.town').click()
  await page.waitForFunction(()=>document.querySelector('#area')?.textContent==='Çınaraltı Meydanı',null,{timeout:5000})
  await page.setViewportSize({width:390,height:844})
  await click('#open')
  await page.locator('#search').fill('deniz')
  assert.equal(await page.locator('#results button').count(),3)
  await click('[data-id="pier"]');await click('#jump')
  assert.equal(await page.locator('#area').textContent(),'İskele')
  assert.deepEqual(errors,[])
  console.log('Address coverage, movement, round trip, return from square and mobile search OK')
  if(process.argv.includes('--clip')){
    await page.goto(new URL('kasaba.html?capture',import.meta.url).href)
    await page.waitForFunction(()=>window.lab)
    const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','pipe:0','-vf','scale=1280:720:flags=neighbor','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','onizleme/Kasaba.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
    const done=once(ff,'close')
    try{
      for(const [from,to,n] of [['home','square',104],['forest','pond',97],['west','train',133],['light',null,52],['pier',null,68]]){
        await move(from)
        if(to==='train'){
          await page.evaluate(()=>lab.advance(35-lab.time))
          await page.keyboard.press('KeyE')
        }else if(to)await page.evaluate(id=>lab.start(lab.places.find(a=>a.id===id)),to)
        for(let i=0;i<n;i++){
          const png=await page.evaluate(()=>{lab.advance(1/30);return document.querySelector('#game').toDataURL().split(',')[1]})
          if(!ff.stdin.write(Buffer.from(png,'base64')))await once(ff.stdin,'drain')
        }
      }
    }finally{ff.stdin.end();assert.equal((await done)[0],0)}
  }
}finally{await browser.close()}
