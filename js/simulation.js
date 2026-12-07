const canvas=document.getElementById('factory'),ctx=canvas.getContext('2d');
const names=['Pemilahan','Pengupasan','Pencucian','Pengirisan','Perendaman','Penirisan air','Penggorengan','Penirisan minyak','Pembumbuan','Pendinginan','Pengemasan'];
const desc=['Pekerja memilih umbi singkong yang layak','Kulit cokelat dikupas hingga daging putih terlihat','Singkong dibersihkan di bak pencucian','Umbi dipotong menjadi irisan tipis','Irisan direndam dalam bak air','Air rendaman ditiriskan','Irisan digoreng hingga berwarna keemasan','Minyak berlebih ditiriskan','Bumbu dicampurkan merata','Keripik didinginkan sebelum dikemas','Keripik ditimbang dan disegel dalam kemasan'];
const icons=['🥔','🥔','💧','◉','💧','▤','♨','▤','✦','❄','▣'];
const stations=names.map((n,i)=>({name:n,desc:desc[i],x:70+(i%6)*245,y: i<6?150:505,idx:i}));
const route=[0,1,2,3,4,5,10,9,8,7,6]; // overwritten with explicit two-row serpentine layout
const positions=[
{x:90,y:150},{x:335,y:150},{x:580,y:150},{x:825,y:150},{x:1070,y:150},{x:1315,y:150},
{x:1315,y:505},{x:1070,y:505},{x:825,y:505},{x:580,y:505},{x:335,y:505}
];
let batches=[],running=false,elapsed=0,last=0,done=0,acc=0,simSpeed=1;
const durations=[5,5,4,4,6,3,8,3,4,5,5];
function reset(){running=false;elapsed=0;last=0;done=0;acc=0;batches=[];const count=+document.getElementById('batchCount').value;for(let i=0;i<count;i++)batches.push({id:i+1,stage:0,p:0,wait:i*2.1,finished:false});updateUI();draw();document.getElementById('status').textContent='Siap dijalankan · '+count+' batch menunggu proses.'}
function start(){running=true;last=0;document.getElementById('status').textContent='Produksi berjalan · pekerja dan mesin sedang beroperasi.'}
function pause(){running=false;document.getElementById('status').textContent='Simulasi dijeda.'}
function step(){running=false;advance(.5);draw();updateUI()}
function advance(dt){elapsed+=dt;for(const b of batches){if(b.finished)continue;if(b.wait>0){b.wait-=dt;continue}b.p+=dt/durations[b.stage];if(b.p>=1){b.p=0;b.stage++;if(b.stage>=names.length){b.finished=true;done++}}}updateUI()}
function updateUI(){document.getElementById('clock').textContent=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(Math.floor(elapsed%60)).padStart(2,'0');document.getElementById('done').textContent=done;document.getElementById('packs').textContent=done*70;document.getElementById('inputKg').textContent=(batches.length*10)+' kg';document.getElementById('outputKg').textContent=(done*7)+' kg';document.getElementById('wip').textContent=batches.filter(b=>!b.finished&&b.wait<=0).length+' batch';document.getElementById('packCount').textContent=done*70;let active=0;for(const b of batches)if(!b.finished&&b.wait<=0)active=Math.max(active,b.stage);document.getElementById('flow').innerHTML=names.map((n,i)=>`<span class="${i===active&&running?'active':''}">${i+1}. ${n}</span>`).join('')}
function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()}}
function text(t,x,y,size=12,color='#263e52',weight='600',align='center'){ctx.fillStyle=color;ctx.font=`${weight} ${size}px Arial`;ctx.textAlign=align;ctx.fillText(t,x,y)}
function human(x,y,t,phase=0){ // clearly human-shaped adult worker, uniform, limbs animated
 const swing=Math.sin(phase*7)*8;
 ctx.lineCap='round';ctx.lineJoin='round';
 // legs and shoes
 ctx.strokeStyle='#25384b';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-5,y+31);ctx.lineTo(x-9,y+53);ctx.lineTo(x-16,y+55);ctx.moveTo(x+5,y+31);ctx.lineTo(x+10,y+52);ctx.lineTo(x+17,y+54);ctx.stroke();
 // torso / uniform
 rr(x-12,y+3,24,31,6,'#287b69','#1c6255');
 ctx.fillStyle='#f2f5f7';ctx.fillRect(x-2,y+8,4,20);
 // arms, one animated reaching
 ctx.strokeStyle='#c88761';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x-11,y+10);ctx.lineTo(x-18,y+24);ctx.lineTo(x-24,y+30+swing*.25);ctx.moveTo(x+11,y+10);ctx.lineTo(x+19,y+20+swing*.35);ctx.lineTo(x+24,y+27+swing*.35);ctx.stroke();
 // neck/head, hair, face
 ctx.fillStyle='#c88761';ctx.fillRect(x-4,y-3,8,9);ctx.beginPath();ctx.arc(x,y-13,11,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#342b28';ctx.beginPath();ctx.arc(x,y-17,11,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(x-10,y-18,4,7);
 ctx.fillStyle='#27313a';ctx.beginPath();ctx.arc(x+4,y-13,1.2,0,7);ctx.fill();
 // cap
 ctx.fillStyle='#e8f0f4';ctx.beginPath();ctx.arc(x,y-20,9,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(x-10,y-21,20,3);
}
function cassava(x,y,peeled=false,small=false){ctx.save();ctx.translate(x,y);ctx.rotate(-.13);ctx.lineCap='round';ctx.strokeStyle=peeled?'#f4e6bd':'#8a633b';ctx.lineWidth=small?9:15;ctx.beginPath();ctx.moveTo(-17,0);ctx.quadraticCurveTo(-5,-7,12,-1);ctx.stroke();ctx.strokeStyle=peeled?'#e6d3a2':'#b58a5a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,-3);ctx.lineTo(8,-3);ctx.stroke();ctx.restore()}
function chip(x,y,seasoned=false){ctx.save();ctx.translate(x,y);ctx.rotate(.25);ctx.fillStyle=seasoned?'#d9a13d':'#e7b64e';ctx.strokeStyle='#a86d25';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,12,7,.1,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(-3,-1,4,2,.1,0,7);ctx.stroke();ctx.restore()}
function product(b,x,y){if(b.stage<=2)cassava(x,y,b.stage===1);else if(b.stage<=5){for(let k=0;k<3;k++){ctx.save();ctx.translate(x+(k-1)*10,y+(k%2)*6);ctx.rotate(-.4);ctx.fillStyle='#f3e4bd';ctx.fillRect(-6,-4,12,8);ctx.strokeStyle='#cdb98f';ctx.strokeRect(-6,-4,12,8);ctx.restore()}}else if(b.stage<=7){for(let k=0;k<3;k++)chip(x+(k-1)*8,y+(k%2)*5)}else if(b.stage<=9){for(let k=0;k<3;k++)chip(x+(k-1)*8,y+(k%2)*5,true)}else{rr(x-13,y-18,26,36,4,'#f7e8c6','#c99d59');text('CHIP',x,y+3,7,'#9a682e','800')}}
function machine(i,x,y){ctx.save();ctx.translate(x,y);const metal='#71899a',dark='#40586b',green='#2b8c70';
 switch(i){case 0:rr(-72,8,144,30,5,dark);for(let k=0;k<4;k++)cassava(-48+k*30,21,false,true);break;
 case 1:rr(-55,-6,110,49,8,metal,dark);rr(-38,-20,76,20,4,dark);ctx.strokeStyle='#dce6eb';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-20,-4);ctx.lineTo(-20,27);ctx.moveTo(20,-4);ctx.lineTo(20,27);ctx.stroke();break;
 case 2:rr(-68,4,136,38,8,'#82c8d6','#4d91a3');ctx.fillStyle='#bde8ef';ctx.fillRect(-62,11,124,25);for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(-45+k*22,20+Math.sin(elapsed*4+k)*3,3,0,7);ctx.fillStyle='white';ctx.fill()}break;
 case 3:rr(-57,-8,114,58,7,metal,dark);rr(-39,-22,78,16,4,dark);ctx.fillStyle='#c7d4dc';ctx.fillRect(-34,5,68,7);ctx.strokeStyle=dark;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-15,7);ctx.lineTo(0,22);ctx.lineTo(15,7);ctx.stroke();break;
 case 4:rr(-68,3,136,40,8,'#7db8c6','#4b8794');ctx.fillStyle='#c5eaf0';ctx.fillRect(-61,8,122,29);for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(-35+k*24,18,3,0,7);ctx.fillStyle='white';ctx.fill()}break;
 case 5:rr(-57,4,114,40,5,dark);ctx.strokeStyle='#d8e2e8';ctx.lineWidth=3;for(let k=-35;k<=35;k+=14){ctx.beginPath();ctx.moveTo(k,8);ctx.lineTo(k+7,38);ctx.stroke()}break;
 case 6:rr(-61,-5,122,52,8,dark);rr(-49,3,98,32,6,'#eaa64c','#a76529');ctx.fillStyle='#f8d17d';ctx.fillRect(-42,9,84,5);ctx.strokeStyle='#f1a342';ctx.lineWidth=2;for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(-30+k*20,0);ctx.quadraticCurveTo(-40+k*20,-12,-28+k*20,-18);ctx.stroke()}break;
 case 7:rr(-60,5,120,40,6,metal,dark);ctx.strokeStyle='#dce5e9';ctx.lineWidth=3;for(let k=-35;k<=35;k+=14){ctx.beginPath();ctx.moveTo(k,10);ctx.lineTo(k+5,39);ctx.stroke()}break;
 case 8:rr(-58,-2,116,48,9,green,'#1d6752');ctx.fillStyle='#e8c16a';ctx.beginPath();ctx.ellipse(0,8,37,18,0,0,7);ctx.fill();ctx.strokeStyle='#9a6b2e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,8,23,0,7);ctx.stroke();break;
 case 9:rr(-68,5,136,38,6,'#9fc8d3','#608d99');for(let k=0;k<4;k++)chip(-36+k*24,23,true);break;
 case 10:rr(-62,-9,124,55,7,metal,dark);rr(-42,-28,84,18,4,green);rr(-36,4,72,27,4,'#f4f7f8','#a9b9c3');ctx.strokeStyle=dark;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-30,-2);ctx.lineTo(30,-2);ctx.stroke();break;}
 ctx.restore()}
function drawStation(i){let p=positions[i],x=p.x,y=p.y;rr(x-92,y-65,184,155,12,'#ffffff','#d3dfe6');rr(x-92,y-65,184,28,9,'#e8eff3');text(String(i+1).padStart(2,'0'),x-78,y-46,10,'#277b62','800','left');text(names[i],x+4,y-46,11,'#29445b','800');machine(i,x,y+3);human(x+65,y+5,elapsed+i*.7);text(desc[i],x,y+111,9,'#64788a','500');}
function belt(x1,y1,x2,y2){ctx.strokeStyle='#607687';ctx.lineWidth=17;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#9aabb6';ctx.lineWidth=2;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])}
function draw(){ctx.clearRect(0,0,1500,790);ctx.fillStyle='#edf3f5';ctx.fillRect(0,0,1500,790);
 // floor grid
 ctx.strokeStyle='#e1e9ed';ctx.lineWidth=1;for(let x=0;x<1500;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,790);ctx.stroke()}for(let y=0;y<790;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1500,y);ctx.stroke()}
 text('AREA PENERIMAAN & PERSIAPAN',70,45,11,'#668092','800','left');text('AREA PENGOLAHAN',820,45,11,'#668092','800');text('AREA FINISHING & PENGEMASAN',70,440,11,'#668092','800','left');
 // belt lanes connecting stations top row left to right; down and lower row right to left
 belt(90,285,1315,285);belt(1315,285,1315,615);belt(1315,615,335,615);
 for(let i=0;i<11;i++)drawStation(i);
 // batch objects at current process location; interpolate from previous to current
 for(const b of batches){if(b.finished)continue;let x,y;if(b.wait>0){x=35+(b.id%5)*17;y=360}else{let idx=b.stage;let pos=positions[idx];let prev=idx===0?{x:90,y:285}:positions[idx-1];let t=Math.min(1,b.p);x=prev.x+(pos.x-prev.x)*t;y=(idx===0?285:prev.y+135)+(pos.y-(idx===0?285:prev.y+135))*t;if(idx<6)y=285+Math.sin(t*Math.PI)*-15;else y=615+Math.sin(t*Math.PI)*15;}
 product(b,x,y);ctx.beginPath();ctx.arc(x,y+27,9,0,7);ctx.fillStyle='#18334b';ctx.fill();text(''+b.id,x,y+30,8,'white','800');}
 // small raw input bin and finished stock
 rr(18,300,92,58,7,'#d7e5db','#9ab6a4');text('BAHAN BAKU',64,316,8,'#416a54','800');for(let i=0;i<3;i++)cassava(42+i*20,338,false,true);
 rr(1370,300,112,58,7,'#f5e7ce','#c9a56a');text('PRODUK JADI',1426,316,8,'#8b632d','800');for(let i=0;i<3;i++)chip(1400+i*22,340,true);
 text('ALIRAN PRODUK',750,765,10,'#688091','800');
}
function loop(ts){if(running){if(!last)last=ts;let dt=Math.min((ts-last)/1000,.1)*simSpeed;acc+=dt;advance(dt);last=ts}else last=0;draw();requestAnimationFrame(loop)}
document.getElementById('start').onclick=start;document.getElementById('pause').onclick=pause;document.getElementById('step').onclick=step;document.getElementById('reset').onclick=reset;document.getElementById('speed').onchange=e=>simSpeed=+e.target.value;document.getElementById('batchCount').onchange=reset;
reset();requestAnimationFrame(loop);