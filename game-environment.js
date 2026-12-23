// Процедурная детализация дома и автономные аварийные светильники.
// Декор визуальный; существующие коллизии карты не меняются.

const HOUSE_LIGHTS = [
 {id:'living2-lamp',room:'living2',x:300,y:170,radius:172,battery:100,enabled:false,label:'Настольная лампа'},
 {id:'living-lamp',room:'living',x:390,y:-270,radius:168,battery:100,enabled:false,label:'Переносной фонарь'},
 {id:'bathroom-lamp',room:'bathroom',x:410,y:-1110,radius:142,battery:100,enabled:false,label:'Аварийный светильник'},
 {id:'parents-lamp',room:'parents_bedroom',x:-330,y:-180,radius:165,battery:100,enabled:false,label:'Ночник'},
 {id:'bedroom-lamp',room:'my_bedroom',x:-420,y:350,radius:165,battery:100,enabled:false,label:'Настольная лампа'},
 {id:'kitchen-lamp',room:'kitchen',x:1180,y:-220,radius:170,battery:100,enabled:false,label:'Кухонный фонарь'},
 {id:'hall-lamp',room:'hall',x:400,y:800,radius:160,battery:100,enabled:false,label:'Дежурный светильник'}
];

const HOUSE_DECOR = {
 living:[
  ['plant',110,-120,1.1],['table',220,-270,1],['books',245,-285,.8],
  ['picture',160,-560,.9],['clock',620,-565,.8],['slippers',525,-85,.9]
 ],
 living2:[
  ['coffee',330,330,1.1],['books',320,315,.8],['plant',110,430,.9],
  ['picture',180,55,.9],['toy',470,475,1],['slippers',500,485,.9]
 ],
 bathroom:[
  ['sink',170,-1120,1],['toilet',650,-1010,.9],['laundry',650,-1300,.9],
  ['mirror',175,-1370,1],['towel',300,-1050,1]
 ],
 parents_bedroom:[
  ['wardrobe',-190,-440,1],['table',-470,-440,.9],['books',-470,-455,.7],
  ['picture',-170,-565,.9],['slippers',-280,-80,.9]
 ],
 my_bedroom:[
  ['desk',-570,160,1],['chair',-420,170,.9],['books',-570,115,.8],
  ['toy',-300,490,1.1],['bag',-90,480,1],['picture',-600,25,.9]
 ],
 kitchen:[
  ['kitchenTable',1110,-190,1],['fridge',1510,-440,1],['sink',930,-510,1],
  ['trash',1450,-100,.9],['plant',850,-90,.8],['dish',1100,-200,.7]
 ],
 hall:[
  ['shoeRack',620,740,1],['coatRack',150,740,1],['umbrella',190,980,1],
  ['boxes',690,1050,.9],['runner',400,940,1]
 ]
};

function houseRandom(seed){
 let n=seed>>>0;
 return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
}

function drawHouseWear(name,room){
 const rand=houseRandom((Object.keys(HOUSE_DECOR).indexOf(name)+1)*971);
 ctx.save();ctx.globalAlpha=.16;
 for(let i=0;i<64;i++){
  const x=room.x+20+rand()*(room.width-40),y=room.y+20+rand()*(room.height-40);
  ctx.strokeStyle=rand()>.5?'#d2b99a':'#17130f';ctx.lineWidth=.7+rand();
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4+rand()*16,y+(rand()-.5)*2);ctx.stroke();
 }
 ctx.restore();
}

function drawHouseTrim(room){
 const x=room.x+12,y=room.y+12,w=room.width-24,h=room.height-24;
 ctx.save();
 ctx.strokeStyle='rgba(20,15,12,.72)';ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);
 ctx.strokeStyle='rgba(174,145,111,.2)';ctx.lineWidth=1;ctx.strokeRect(x+4,y+4,w-8,h-8);
 ctx.fillStyle='rgba(13,10,8,.78)';ctx.fillRect(room.x+16,room.y+room.height-25,room.width-32,7);
 ctx.fillStyle='rgba(170,135,98,.3)';ctx.fillRect(room.x+16,room.y+room.height-25,room.width-32,1);
 for(const p of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){
  const g=ctx.createRadialGradient(p[0],p[1],1,p[0],p[1],72);
  g.addColorStop(0,'rgba(5,4,3,.38)');g.addColorStop(1,'rgba(5,4,3,0)');
  ctx.fillStyle=g;ctx.fillRect(p[0]-72,p[1]-72,144,144);
 }
 ctx.restore();
}

function drawHouseProp(type,x,y,scale){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineJoin='round';
 const shadow=(rx,ry,rw,rh)=>{ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(rx,ry,rw,rh,0,0,Math.PI*2);ctx.fill();};
 const rect=(x,y,w,h,c,stroke='#171411')=>{ctx.fillStyle=c;ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);};
 switch(type){
 case 'plant':
  shadow(0,16,24,7);rect(-16,-3,32,20,'#76503a');
  ctx.fillStyle='#263d2d';for(let i=0;i<7;i++){const a=i*Math.PI*2/7;ctx.beginPath();ctx.ellipse(Math.cos(a)*12,-17+Math.sin(a)*6,7,17,a,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#58714a';ctx.beginPath();ctx.ellipse(0,-27,6,13,0,0,Math.PI*2);ctx.fill();break;
 case 'table':case 'coffee':case 'kitchenTable':
  shadow(0,26,54,10);rect(-52,-8,104,13,'#68472f');rect(-43,5,7,34,'#493324');rect(36,5,7,34,'#493324');
  ctx.strokeStyle='#a27a55';ctx.beginPath();ctx.moveTo(-45,-3);ctx.lineTo(45,-3);ctx.stroke();break;
 case 'books':
  shadow(0,8,22,5);rect(-20,-8,40,7,'#6d3d32');rect(-16,-16,34,7,'#9a7951');rect(-12,-24,29,7,'#394b55');break;
 case 'picture':
  rect(-34,-23,68,46,'#5b3e2e');rect(-28,-17,56,34,'#58616a','#b39b78');
  ctx.fillStyle='#d0b38b';ctx.beginPath();ctx.arc(0,-2,8,0,Math.PI*2);ctx.fill();break;
 case 'clock':
  ctx.fillStyle='#33271e';ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d0c3a5';ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#29221b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-13);ctx.moveTo(0,0);ctx.lineTo(10,4);ctx.stroke();break;
 case 'slippers':
  shadow(0,9,25,6);for(const xx of [-13,13]){ctx.fillStyle='#5c4c42';ctx.beginPath();ctx.ellipse(xx,0,9,17,0,0,Math.PI*2);ctx.fill();}break;
 case 'toy':
  shadow(0,12,22,6);rect(-17,-5,34,13,'#9b3028');rect(-9,-13,18,9,'#d6c6a5');
  ctx.fillStyle='#171717';for(const xx of [-11,11]){ctx.beginPath();ctx.arc(xx,9,5,0,Math.PI*2);ctx.fill();}break;
 case 'sink':
  shadow(0,23,40,9);rect(-37,-5,74,19,'#8a8e88');rect(-30,-20,60,15,'#c3c6bd','#555b59');
  ctx.strokeStyle='#9da9a7';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(0,-32);ctx.quadraticCurveTo(0,-39,10,-39);ctx.stroke();break;
 case 'toilet':
  shadow(0,22,29,8);rect(-20,-24,40,29,'#b9bbb3','#5b5b55');ctx.fillStyle='#d5d6cd';
  ctx.beginPath();ctx.ellipse(0,4,24,18,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#777a74';ctx.stroke();break;
 case 'laundry':
  shadow(0,18,27,7);rect(-22,-22,44,40,'#6b5140');ctx.fillStyle='#c9c4b8';ctx.beginPath();ctx.ellipse(0,-22,21,7,0,0,Math.PI*2);ctx.fill();break;
 case 'mirror':
  rect(-30,-40,60,80,'#513b2c');const mg=ctx.createLinearGradient(-24,-34,24,34);mg.addColorStop(0,'#9eaaa9');mg.addColorStop(.5,'#46555a');mg.addColorStop(1,'#202a30');
  ctx.fillStyle=mg;ctx.fillRect(-24,-34,48,68);ctx.strokeStyle='#d0b68e';ctx.strokeRect(-24,-34,48,68);break;
 case 'towel':
  rect(-15,-4,30,34,'#b6b5a8');ctx.strokeStyle='#77776d';ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(9,5);ctx.moveTo(-9,13);ctx.lineTo(9,13);ctx.stroke();break;
 case 'wardrobe':
  shadow(0,37,40,11);rect(-35,-64,70,100,'#563c2d');ctx.fillStyle='#76543b';ctx.fillRect(-2,-62,4,96);
  ctx.fillStyle='#c1a17a';ctx.fillRect(-10,-10,3,3);ctx.fillRect(7,-10,3,3);break;
 case 'desk':
  shadow(0,25,52,10);rect(-50,-8,100,12,'#68472f');rect(-42,4,7,35,'#402c20');rect(35,4,7,35,'#402c20');
  rect(-22,-17,32,7,'#d6c7a6');rect(22,-21,14,14,'#343a40');break;
 case 'chair':
  shadow(0,18,24,7);rect(-17,-22,34,27,'#65503d');rect(-20,-5,40,8,'#7d634a');
  ctx.fillStyle='#3e3025';ctx.fillRect(-15,3,5,24);ctx.fillRect(10,3,5,24);break;
 case 'bag':
  shadow(0,16,22,7);ctx.fillStyle='#34434a';ctx.beginPath();ctx.roundRect(-19,-26,38,44,7);ctx.fill();
  rect(-13,-3,26,15,'#65736d');break;
 case 'fridge':
  shadow(0,39,28,9);rect(-26,-66,52,106,'#9da19d','#444a48');
  ctx.fillStyle='#666e6c';ctx.fillRect(18,-56,3,38);ctx.fillRect(18,-7,3,29);break;
 case 'trash':
  shadow(0,19,21,7);rect(-17,-24,34,42,'#4d514e');ctx.fillStyle='#85877e';ctx.fillRect(-20,-28,40,5);break;
 case 'dish':
  ctx.fillStyle='#c4c2b5';ctx.beginPath();ctx.ellipse(0,0,22,6,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#777c78';ctx.stroke();break;
 case 'shoeRack':
  shadow(0,23,40,8);rect(-38,-24,76,8,'#5c4030');rect(-38,3,76,8,'#5c4030');
  ctx.fillStyle='#39383a';for(let xx=-27;xx<=22;xx+=25){ctx.fillRect(xx,-15,18,10);ctx.fillRect(xx,12,18,10);}break;
 case 'coatRack':
  shadow(0,31,19,7);ctx.strokeStyle='#4d3828';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,27);ctx.lineTo(0,-44);ctx.stroke();
  ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(-22,-44);ctx.moveTo(0,-29);ctx.lineTo(22,-44);ctx.stroke();
  ctx.fillStyle='#6b3430';ctx.fillRect(-24,-42,14,32);ctx.fillStyle='#39454c';ctx.fillRect(10,-42,15,33);break;
 case 'umbrella':
  ctx.strokeStyle='#34302a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-31);ctx.lineTo(0,27);ctx.quadraticCurveTo(0,41,-12,35);ctx.stroke();
  ctx.fillStyle='#555b62';ctx.beginPath();ctx.moveTo(-17,-29);ctx.quadraticCurveTo(0,-51,17,-29);ctx.lineTo(0,-22);ctx.closePath();ctx.fill();break;
 case 'boxes':
  shadow(0,19,43,8);rect(-35,-23,42,41,'#806344');rect(7,-12,36,30,'#6d543b');break;
 case 'runner':
  ctx.fillStyle='#50312c';ctx.fillRect(-36,-108,72,216);ctx.strokeStyle='#b38b66';ctx.lineWidth=3;ctx.strokeRect(-29,-101,58,202);
  ctx.strokeStyle='#9b7255';ctx.lineWidth=1;for(let yy=-84;yy<90;yy+=18){ctx.beginPath();ctx.moveTo(-24,yy);ctx.lineTo(24,yy);ctx.stroke();}break;
 }
 ctx.restore();
}

function drawHouseLamp(lamp){
 const active=lamp.enabled&&lamp.battery>0;
 ctx.save();ctx.translate(lamp.x,lamp.y);
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(0,13,19,7,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#272a29';ctx.fillRect(-13,4,26,7);ctx.fillStyle='#5a5c55';ctx.fillRect(-9,-15,18,20);
 ctx.fillStyle=active?'#f5d69a':'#7b786d';ctx.fillRect(-7,-13,14,14);
 ctx.strokeStyle='#171918';ctx.lineWidth=2;ctx.strokeRect(-9,-15,18,20);
 if(active){ctx.shadowColor='#ffd58a';ctx.shadowBlur=12;ctx.fillStyle='#ffe4ae';ctx.fillRect(-3,-11,6,9);}
 ctx.restore();
}


function drawHouseWallSegment(w,index){
 const horizontal=w.w>=w.h;
 const gradient=ctx.createLinearGradient(w.x,w.y,horizontal?w.x:w.x+w.w,horizontal?w.y+w.h:w.y);
 gradient.addColorStop(0,'#65584b');gradient.addColorStop(.28,'#4c4137');gradient.addColorStop(1,'#29231f');
 ctx.fillStyle=gradient;ctx.fillRect(w.x,w.y,w.w,w.h);
 ctx.save();ctx.beginPath();ctx.rect(w.x,w.y,w.w,w.h);ctx.clip();
 const rand=houseRandom(Math.floor(Math.abs(w.x*13+w.y*7+w.w*3+w.h*11))+index*101);
 ctx.globalAlpha=.16;
 for(let i=0;i<Math.min(24,Math.floor((w.w*w.h)/8500)+4);i++){
  const px=w.x+rand()*w.w,py=w.y+rand()*w.h;
  ctx.fillStyle=rand()>.5?'#b8a18a':'#100d0b';
  ctx.fillRect(px,py,1+rand()*5,1+rand()*3);
 }
 ctx.globalAlpha=1;
 // Тонкая кромка и потемнение у пола.
 ctx.fillStyle='rgba(12,9,7,.38)';
 if(horizontal)ctx.fillRect(w.x,w.y+w.h-4,w.w,4);
 else ctx.fillRect(w.x+w.w-4,w.y,4,w.h);
 ctx.strokeStyle='rgba(190,164,132,.18)';ctx.lineWidth=1;
 ctx.beginPath();
 if(horizontal){ctx.moveTo(w.x,w.y+2);ctx.lineTo(w.x+w.w,w.y+2);}
 else{ctx.moveTo(w.x+2,w.y);ctx.lineTo(w.x+2,w.y+w.h);}
 ctx.stroke();
 // Небольшие трещины штукатурки — редкие, а не равномерный декоративный узор.
 if(rand()>.42){
  const cx=w.x+rand()*w.w,cy=w.y+rand()*w.h;
  ctx.strokeStyle='rgba(13,10,8,.42)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+(rand()-.5)*8,cy+4+rand()*8);
  ctx.lineTo(cx+(rand()-.5)*13,cy+10+rand()*13);ctx.stroke();
 }
 ctx.restore();
}

function drawHouseBase(roomName){
 const room=rooms[roomName];if(!room)return;
 drawHouseWear(roomName,room);drawHouseTrim(room);
}

function drawHouseDecor(roomName){
 const room=rooms[roomName];if(!room)return;
 for(const item of HOUSE_DECOR[roomName]||[])drawHouseProp(item[0],item[1],item[2],item[3]);
 for(const lamp of HOUSE_LIGHTS)if(lamp.room===roomName)drawHouseLamp(lamp);
}

function nearestHouseLight(maxDistance=78){
 let best=null,bestDistance=maxDistance;
 for(const lamp of HOUSE_LIGHTS){
  if(lamp.battery<=0)continue;
  const d=Math.hypot(player.x-lamp.x,player.y-lamp.y);
  if(d<bestDistance){best=lamp;bestDistance=d;}
 }
 return best?{lamp:best,distance:bestDistance}:null;
}

function isPositionInSafeLight(x,y){
 return HOUSE_LIGHTS.some(l=>l.enabled&&l.battery>0&&Math.hypot(x-l.x,y-l.y)<l.radius);
}

function activeHouseLightAt(x,y){
 let best=null,distance=Infinity;
 for(const l of HOUSE_LIGHTS){if(!l.enabled||l.battery<=0)continue;const d=Math.hypot(x-l.x,y-l.y);if(d<l.radius&&d<distance){best=l;distance=d;}}
 return best;
}

function toggleNearestHouseLight(){
 const found=nearestHouseLight();if(!found)return false;
 found.lamp.enabled=!found.lamp.enabled;return true;
}

function updateHouseEnvironment(){
 if(!gameStarted)return;
 for(const l of HOUSE_LIGHTS){if(!l.enabled)continue;l.battery=Math.max(0,l.battery-.02);if(l.battery===0)l.enabled=false;}
}

function drawHouseLighting(darkContext){
 if(!darkContext||!gameStarted)return;
 darkContext.save();
 darkContext.globalCompositeOperation='destination-out';
 for(const l of HOUSE_LIGHTS){
  if(!l.enabled||l.battery<=0)continue;
  const x=l.x+camera.x,y=l.y+camera.y,r=l.radius;
  const g=darkContext.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(0,0,0,.98)');
  g.addColorStop(.58,'rgba(0,0,0,.78)');
  g.addColorStop(1,'rgba(0,0,0,0)');
  darkContext.fillStyle=g;
  darkContext.beginPath();darkContext.arc(x,y,r,0,Math.PI*2);darkContext.fill();
 }
 darkContext.restore();
}

function drawHouseInteractionHint(){
 if(!gameStarted||paused)return;
 const found=nearestHouseLight();if(!found)return;
 const l=found.lamp,x=l.x+camera.x,y=l.y+camera.y-34;
 const label=(l.enabled?'E — выключить':'E — включить')+' · '+Math.ceil(l.battery)+'%';
 ctx.save();ctx.font='12px Arial,sans-serif';ctx.textAlign='center';
 const width=ctx.measureText(label).width+22;
 ctx.fillStyle='rgba(8,9,10,.82)';ctx.fillRect(x-width/2,y-18,width,25);
 ctx.strokeStyle='rgba(227,194,139,.7)';ctx.strokeRect(x-width/2,y-18,width,25);
 ctx.fillStyle='#f1dfbd';ctx.fillText(label,x,y-1);ctx.restore();
}

window.addEventListener('keydown',event=>{
 if(event.code!=='KeyE'||event.repeat||!gameStarted||paused)return;
 if(toggleNearestHouseLight()){event.preventDefault();event.stopPropagation();}
});


const updateSanityBeforeHouseLights=updateSanity;
updateSanity=function(){
 updateSanityBeforeHouseLights();
 if(isPositionInSafeLight(player.x,player.y))sanity=Math.min(100,sanity+.006);
};
