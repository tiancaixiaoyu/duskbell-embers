// Project an offset onto the ground plane in the QA window at the default zoom.
module.exports=async function groundClick(p,dx,dy){
 const [w,h]=await p.evaluate(()=>[innerWidth,innerHeight]);
 const yaw=Math.atan2(.53,1),s=h*2.73/13.4,ca=Math.cos(yaw),sa=Math.sin(yaw),pitch=1.06/Math.hypot(.53,1.06,1);
 const foot=h*.5+.36*Math.sqrt(1-pitch*pitch)*h/13.4;
 await p.mouse.click(w*.5+(ca*dx-sa*dy)*s,foot+pitch*(sa*dx+ca*dy)*s);
 await p.waitForTimeout(670)
};
