const TRAD=[
{name:'山水草木',items:[['天青','#A7C4C4','雨后晴空'],['月白','#D9E3E6','清冷浅蓝白'],['石绿','#5F8A72','矿物青绿'],['松花绿','#9DB07A','嫩叶黄绿'],['黛蓝','#3D5570','深青灰蓝'],['赭石','#9C6B4F','温暖土色'],['竹青','#789262','竹叶青'],['苍色','#53665A','山林苍翠'],['雪青','#B9C6D2','淡青灰蓝'],['秋香','#D4C47B','秋日浅黄'],['藕荷','#C79BB0','含灰粉紫'],['沉香','#6E5544','深暖木褐']]},
{name:'花木春色',items:[['桃夭','#E89A9A','桃花柔粉'],['胭脂','#A83C4A','深红偏紫'],['藕荷','#C79BB0','含灰粉紫'],['豆青','#A9C0A4','温润浅青绿'],['杏黄','#E6B878','柔和暖黄'],['月白','#D9E3E6','清透留白'],['海棠红','#D56A78','花瓣红'],['丁香','#A99BB8','柔和紫灰'],['玉簪白','#F0EDE4','花白'],['石榴红','#B84A48','浓郁果红'],['柳绿','#A8B98A','春柳新绿'],['藤黄','#D9A441','植物黄']]},
{name:'矿物器色',items:[['朱砂','#B5483A','矿物红'],['石青','#3F6F8F','浓郁青蓝'],['藤黄','#D9A441','植物黄'],['沉香','#6E5544','深暖木褐'],['象牙白','#F2EAD8','温润暖白'],['黛绿','#486050','沉静深绿'],['青金','#2D4D75','深宝蓝'],['赭红','#A65B45','矿土红褐'],['银灰','#B8C0BF','金属灰'],['松烟','#353B37','墨黑'],['茶褐','#8C674C','茶汤褐'],['铜绿','#6F9688','铜器绿']]},
{name:'四时清供',items:[['雪白','#F2F0E9','冬日素白'],['枫赭','#A7654C','秋叶红褐'],['柳绿','#A8B98A','春柳新绿'],['晴蓝','#8DAFC0','晴空淡蓝'],['桂黄','#D6B56D','桂花暖黄'],['烟紫','#A99BAF','薄雾灰紫'],['荷叶','#6D8A72','夏日荷绿'],['晚霞','#D68D79','暮色粉橘'],['霜色','#D9DEDB','霜白灰'],['麦芽','#C9A46B','麦穗金黄'],['远山','#758B91','远山青灰'],['梅子青','#687E70','青梅绿']]}
];
const STYLES=[
['莫兰迪灰调','低饱和、柔和、安静',['#B8A7A0','#93A3A0','#C9C2B2','#8C8579','#E7E1D7']],
['新中式雅韵','黛青、朱砂与宣纸白相映',['#486050','#B5483A','#C08A4E','#F2EAD8','#273C35']],
['北欧极简','白底、浅木与雾蓝灰',['#F4F1EA','#C9B8A3','#9FB4BD','#5A6159','#D9DED8']],
['法式复古','酒红、橄榄绿与奶白',['#7A3B46','#6B7052','#EFE6D4','#A8765F','#423A35']],
['复古港风','暖色对比，明艳有记忆点',['#C44B5E','#E08A3C','#2F5D54','#E8D9B0','#282F2B']],
['书卷茶褐','宣纸、茶褐与松烟墨',['#EFE6D4','#9C7B5A','#5A4636','#3A3530','#B7A48C']],
['千禧数码','高亮、金属感、数码糖果色',['#FF70B7','#79D9F2','#C6FF4D','#6741D9','#F3EAF4']],
['蒸汽波','霓虹粉紫与深蓝渐层',['#F47AC0','#8A72D8','#3D4E9A','#35C6C8','#171B3B']],
['Y2K 数码','银白、亮蓝与荧光点缀',['#DDE5EB','#7CA9E8','#B8F35B','#363D56','#F5F7F7']],
['极简主义','低彩度、中性色与清晰层级',['#F4F4EF','#C9CEC8','#78877F','#293B35','#DDE3DC']],
['多巴胺色彩','高饱和、明快、情绪积极',['#FF6B6B','#FFD166','#06D6A0','#4D96FF','#F7F2E9']],
['自然疗愈','植物绿、土色与柔和暖白',['#496B55','#A9BE9A','#D6B98C','#F2EBDD','#6C8170']],
['未来科技','深色底、冷光蓝与青绿',['#172A3A','#2F6D91','#5CD6C0','#D4E8E4','#526B87']],
['复古胶片','暖棕、暗红与褪色米白',['#4C3A32','#A45C46','#D5B58A','#E9DDC9','#7A3B46']]
];
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function norm(h){return '#'+h.replace('#','').toUpperCase()}
function validHex(h){return /^#?([0-9a-f]{6})$/i.test(h.trim())}
function rgb(h){let n=parseInt(norm(h).slice(1),16);return {r:n>>16&255,g:n>>8&255,b:n&255}}
function hsl(h){let {r,g,b}=rgb(h);r/=255;g/=255;b/=255;let mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2,s=d===0?0:d/(1-Math.abs(2*l-1)),hh=0;if(d){if(mx===r)hh=60*(((g-b)/d)%6);else if(mx===g)hh=60*((b-r)/d+2);else hh=60*((r-g)/d+4)}return {h:(hh+360)%360,s:s*100,l:l*100}}
function toHex(h,s,l){h=(h+360)%360;s=Math.max(0,Math.min(100,s));l=Math.max(0,Math.min(100,l));let c=(1-Math.abs(2*l/100-1))*s/100,x=c*(1-Math.abs((h/60)%2-1)),m=l/100-c/2,r=0,g=0,b=0;if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('').toUpperCase()}
function lum(h){let {r,g,b}=rgb(h);let f=v=>(v/=255,v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*f(r)+.7152*f(g)+.0722*f(b)}
function contrast(a,b){let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function score(colors){let hs=colors.map(hsl),avg=hs.reduce((a,b)=>a+b.s,0)/hs.length,spread=Math.max(...hs.map(x=>x.l))-Math.min(...hs.map(x=>x.l)),satVar=Math.sqrt(hs.reduce((a,x)=>a+(x.s-avg)**2,0)/hs.length);let angles=hs.filter(x=>x.s>=8).map(x=>x.h);
let deviation=angles.length?Math.min(...angles.map(h=>Math.min(...[[0,30,-30],[0,180],[0,120,240],[0,150,210]].map(offsets=>angles.reduce((a,t)=>a+Math.min(...offsets.map(d=>Math.abs((t-h-d+900)%360-180))),0)/angles.length)))):0;
let hue=Math.max(40,Math.round(100-1.2*deviation)),value=Math.max(35,Math.min(98,Math.round(100-Math.abs(spread-45)*.8))),sat=Math.max(35,Math.round(100-satVar*.7));let minC=100;for(let i=0;i<colors.length;i++)for(let j=i+1;j<colors.length;j++)minC=Math.min(minC,contrast(colors[i],colors[j]));let read=Math.min(100,Math.round(35+minC*9)),count=[0,20,55,85,95,100][new Set(colors).size]||75;let total=Math.round((hue+value+sat+read+count)/5);return {total,parts:[['色相关系',hue],['明度层次',value],['饱和度协调',sat],['可读性对比',read],['颜色数量',count]],minC}}
function schemeSet(base,kind){let x=hsl(base),h=x.h,s=x.s,l=x.l;let cs;if(kind==='complement')cs=[base,toHex(h+180,s,l),toHex(h+180,s,Math.min(88,l+23)),toHex(h,s,Math.max(17,l-16)),toHex(h+180,Math.max(8,s-25),92)];else if(kind==='triad')cs=[base,toHex(h+120,s,l),toHex(h+240,s,l),toHex(h,Math.max(10,s-22),91),toHex(h+120,s,Math.min(85,l+20))];else if(kind==='mono')cs=[toHex(h,s,Math.max(12,l-15)),base,toHex(h,s,Math.min(90,l+18)),toHex(h,Math.max(8,s-25),93),toHex(h,Math.max(5,s-35),Math.min(97,l+35))];else cs=[toHex(h-28,s,l),toHex(h-14,s,Math.min(90,l+13)),base,toHex(h+18,s,Math.max(15,l-8)),toHex(h+32,Math.max(8,s-20),90)];return cs.map(norm)}
function themeForPrompt(t){if(/茶|新中式|东方|古风/.test(t))return ['#294B45','#A8B9AA','#F4F3ED','#C98770','#D6B982'];if(/科技|未来|数字|AI|电子/.test(t))return ['#172A3A','#376F91','#5CD6C0','#D4E8E4','#526B87'];if(/咖啡|复古|温暖|包装/.test(t))return ['#5A4636','#9C7B5A','#EFE6D4','#C98770','#D6B982'];if(/春|清新|自然|植物/.test(t))return ['#496B55','#A9BE9A','#F2EBDD','#D6B98C','#6C8170'];if(/少女|浪漫|柔和/.test(t))return ['#C9879B','#E7C9C6','#A9B7A1','#EDE4D7','#8C7185'];let h=[...t].reduce((a,c)=>a+c.charCodeAt(0),0)%360;return [toHex(h,35,30),toHex(h+25,30,52),toHex(h+180,20,78),toHex(h+6,12,93),toHex(h+45,40,65)]}
