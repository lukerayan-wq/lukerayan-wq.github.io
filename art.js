const c=document.querySelector('canvas'),ctx=c.getContext('2d')
function draw(){
const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2
if(!w)return
ctx.translate(w*.54,h*.5)
ctx.scale(Math.min(w,h)/560,Math.min(w,h)/560)
ctx.rotate(-.45)
let glow=ctx.createRadialGradient(0,0,0,0,0,280)
glow.addColorStop(0,'#123c54');glow.addColorStop(1,'#071222')
ctx.fillStyle=glow;ctx.fillRect(-280,-280,560,560)
for(let j=0;j<100;j++){
let v=j*Math.PI/50
for(let i=0;i<210;i++){
let u=i*Math.PI/105,r=147+51*Math.cos(v)+18*Math.sin(3*u+v)
let x=r*Math.cos(u),y=r*Math.sin(u),z=64*Math.sin(v)+58*Math.sin(2*u)
ctx.fillStyle='rgba('+(z>0?'89,244,216':'74,153,255')+','+(.48+z/290)+')'
ctx.beginPath();ctx.arc(x,y*.69-z*.72,1+z/400,0,7);ctx.fill()
}}
}
draw();window.onresize=draw
