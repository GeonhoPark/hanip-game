// 비스듬히 내려다보는 카메라: 놓인 자리(area)가 화면에 꼭 들어오는 거리와 높이를 찾는다
// area [왼쪽, 오른쪽, 뒤, 앞], y 바닥 높이, pitch 내려다보는 각도(도), top·bottom·side 비워 둘 화면의 비율
export function frame(cam,area,{y=0,pitch=58,top=.12,bottom=.03,side=.02}={}){
  const[x0,x1,z0,z1]=area,a=pitch*Math.PI/180,s=Math.sin(a),c=Math.cos(a),k=Math.tan(cam.fov*Math.PI/360),up=1-2*top,low=-1+2*bottom,wide=(1-2*side)*k*cam.aspect,cx=(x0+x1)/2,half=(x1-x0)/2;
  // 화면에서의 높이. t는 바라보는 점, d는 거리
  const h=(z,t,d)=>-(z-t)*s/((d-(z-t)*c)*k),w=(z,t,d)=>half/(d-(z-t)*c);
  // 남는 자리는 위아래로 나눈다
  const mid=d=>{let a=z0-1,b=z1+1,t=0;for(let j=0;j<32;j++){t=(a+b)/2;d-(z1-t)*c>.5&&(h(z0,t,d)+h(z1,t,d))/2>(up+low)/2?b=t:a=t}return t};
  let lo=2,hi=120;for(let i=0;i<32;i++){const d=(lo+hi)/2,t=mid(d);d-(z1-t)*c>.5&&h(z0,t,d)<=up&&h(z1,t,d)>=low&&w(z1,t,d)<=wide?hi=d:lo=d}
  const d=hi,t=mid(d);
  return[cx,y+s*d,t+c*d,cx,y,t]}
