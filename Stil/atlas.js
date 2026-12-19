import {homes,venues,hours} from '../P0/src/town.ts'
export const W=3360,H=2080, railY=480, tunnels=[560,1560,2440,3040], bridges=[624,1104,1600]
export const shore=x=>Math.round(1824+21*Math.sin(x/133)+9*Math.sin(x/51))
export const creek=y=>Math.round(2580+28*Math.sin(y/86))
export const trail=x=>Math.round(244+52*Math.sin(x/175)+19*Math.sin(x/59))
export const places=[], byId={}
const workers={}
function add(id,name,x,y,kind,form,people='',note=''){
  const v=venues.find(p=>p.id===id)
  const time=v&&v.to<1440?hours(v.from)+' – '+hours(v.to):id==='sell'?'07.00 – 17.00':id==='pitch'?'07.00 – 22.00':''
  const p={id,name:name||v.name[0],x,y,kind,form,people:people||workers[id]||'',time,note}
  places.push(p);byId[id]=p
}
// Addresses are doorsteps, including the apartments above the shops.
const lots=[[750,1240],[200,1000],[2040,1500],[490,1500],[1650,1500],[204,748],[2160,1000],[980,758],[1970,758],[2220,734],[464,1000],[2390,1240]]
homes.forEach(({id,names,family},i)=>{
  for(const [who,job] of family)workers[job]=[workers[job],who].filter(Boolean).join(' · ')
  add(id,names+' • Ev',...lots[i],'Evler','house',names)
})
add('home','Evimiz ve bahçe',980,1240,'Evler','house','Selin')
add('kids','Mimoza Apartmanı',740,756,'Evler','flat','Rüzgâr · Ekin · Duru')
add('girls','Salkım Apartmanı',740,993,'Evler','flat','Miray · Poyraz · Yasemin')
add('cityflat','Liman Lojmanları',2820,785,'Evler','flat','Tarık · Rana · Can · Lina')
add('cityhome','Kordon Apartmanı',3130,785,'Evler','flat','Esra · Nehir · Onur · Koray')
for(const [id,x,y,name,form='shop',who] of [
 ['farm',441,762,'Bostan','garden'],['school',1280,759,'Okul','civic'],['club',1750,751,'Belediye Tesisi','civic'],['wood',206,1240,'Marangoz'],
 ['bikes',467,1240],['boots',1760,994,'Krampon Atölyesi'],['tailor',982,994],
 ['diner',1220,1000],['radio',1460,987],['gym',1990,1000,'Spor Salonu','civic'],
 ['clinic',2220,1242,'Hastane','civic'],['lab',2340,1490,'Laboratuvar','civic'],
 ['market',230,1500,'Üretici Pazarı','market'],['bread',1010,1500,'Taş Fırın'],
 ['store',751,1495,'Bakkal'],['sell',1100,1733,'Balıkçı Kulübesi','hut'],
 ['academy',2850,1000,'Futbol Akademisi','civic','Tarık · Rana'],['office',3130,1000,'Kulüp Ofisi','civic','Esra · Nehir'],
 ['news',2830,1620,'Liman Gazetesi','shop','Onur'],['agent',3130,1620,'Menajerlik','shop','Koray']
])add(id,name,x,y,'İş yerleri',form,who)
add('square','Çınaraltı Meydanı',1350,1270,'Sosyal','fountain',workers.asya,'Çeşmenin yanındaki kayıp topu bul.')
add('pitch','Taş Saha',1790,1290,'Sosyal','pitch','Yasemin · Miray · Rüzgâr · Ekin · Duru · Poyraz')
add('stadium','Limankent Stadı',2990,1330,'Sosyal','pitch','Can · Lina')
add('water','Su Kulesi',2004,1240,'Doğa','water')
add('pier','İskele',1350,1920,'Doğa','pier','Deniz')
add('light','Fener Burnu',2390,1920,'Doğa','light')
add('beach','Kumluk Plajı',1930,1740,'Doğa','beach')
add('cave','Gece Mağarası',2260,trail(2260),'Doğa','cave','','Kuzey patikasının kıyısında.')
add('forest','Çamlıtepe Ormanı',940,trail(940),'Doğa','rest')
add('pond','Saklı Göl',1600,trail(1600),'Doğa','pond')
add('mill','Yel Değirmeni',255,trail(255),'Doğa','mill')
add('olive','Zeytinlik',332,1728,'Doğa','rest')
add('bay','Kordon',2990,1780,'Doğa','rest')
add('ridge','Seyir Tepesi',2900,trail(2900),'Doğa','rest')
add('bus','Otobüs Durağı',726,1732,'Ulaşım','bus')
add('west','Yelburnu İstasyonu',1000,567,'Ulaşım','station')
add('east','Limankent Garı',2820,567,'Ulaşım','station')
export function district(x,y){
  if(y<427)return x<645?'Değirmen Yolu':x<1320?'Çamlıtepe Ormanı':x<1950?'Saklı Göl':x<2640?'Mağara Patikası':'Seyir Tepesi'
  if(y<595)return x<2580?'Yelburnu İstasyonu':'Limankent Garı'
  if(x>creek(y))return y>1670?'Kordon':'Limankent'
  if(y>1640)return x<560?'Zeytinlik':x<920?'Durak Yolu':x<1620?'İskele':x<2210?'Kumluk Plajı':'Fener Burnu'
  if(y<863)return x<610?'Bostan':x<1560?'Okul Yolu':'Tesisler'
  if(x<605)return 'Ustalar Sokağı'
  if(x<1100)return y<1390?'Mimoza Mahallesi':'Çarşı'
  if(x>2100)return 'Sağlık Caddesi'
  if(y<1090)return x<1560?'Kahve Sokağı':'Atölyeler'
  return x<1560?'Çınaraltı Meydanı':'Taş Saha'
}
