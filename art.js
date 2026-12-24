const photos=Array.from({length:7},(_,i)=>"gallery/"+String(i+1).padStart(2,"0")+".webp"), portraits=['',''];
function art(i){
 const src=i<0?portraits[-i-1]:photos[i];
 if(src)return '<img src="'+esc(src)+'" alt="'+(i<0?'어린 시절':'웨딩 사진 '+(i+1))+'">';
 const ink='#241e1a',red='#801e13',cream='#fbfbeb',blue='#829bbb';
 const heart='<path fill="'+red+'" d="M0 15 C-40 -7 -10 -26 0 -10 C12 -27 37 -8 0 15Z"/>';
 const star='<path fill="'+cream+'" d="M0 -19 Q2 -2 12 0 Q2 2 0 19 Q-2 2 -12 0 Q-2 -2 0 -19"/>';
 function face(g){
 return `<g stroke="${ink}" stroke-width="3" stroke-linejoin="round" fill="${cream}">
 ${g?'<path fill="#241e1a" d="M-56 2Q-72 -41 -40 -55 Q-44 -76 -16 -69 Q3 -89 25 -65 Q66 -65 55 -9L25 25Z"/>':'<path d="M-38 -46 Q62 -106 70 23 L107 116 H12Z"/><circle cx="49" cy="-41" r="29" fill="#241e1a"/>'}
 <path d="M-51 -14 C-42 -81 48 -68 50 -4 Q55 -15 61 -4 Q67 12 46 14 C28 63 -48 51 -49 11 Q-67 7 -62 -6 Q-60 -12 -51 -9Z"/>
 <path fill="${ink}" d="M-52 -4 Q-63 -55 -11 -62 Q56 -75 52 -7 Q28 -7 14 -39 Q-8 -12 -39 -17 L-31 -27 Q-42 -23 -52 -4Z"/>
 <g fill="${ink}" stroke="none"><ellipse cx="-16" cy="-3" rx="3.7" ry="8"/><ellipse cx="16" cy="-3" rx="3.7" ry="8"/></g>
 <path d="M-15 15 Q0 34 15 15" fill="none" stroke-linecap="round"/>
 <g fill="#e9816c" stroke="none"><ellipse cx="-31" cy="11" rx="10" ry="5"/><ellipse cx="31" cy="11" rx="10" ry="5"/></g>
 ${g?'':'<circle cx="51" cy="16" r="6"/><g transform="translate(40 -50)">'+flower()+'</g>'}</g>`
 }
 function flower(){return '<g fill="'+cream+'" stroke="'+ink+'" stroke-width="1.7">'+Array.from({length:7},(_,j)=>'<ellipse cy="-10" rx="6" ry="10" transform="rotate('+j*360/7+')"/>').join('')+'<circle r="6" fill="'+red+'"/></g>'}
 const n=Math.max(0,i);
 return `<svg viewBox="${i<0?'0 0 160 130':'0 0 350 330'}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="교체용 커플 일러스트"><rect width="350" height="330" fill="${[blue,'#dfa594','#a9b69b'][Math.abs(i)%3]}"/>
 ${i<0?'<g transform="translate(80 79) scale(.92)">'+face(i===-1)+'</g>':
 `<g transform="translate(175 175) scale(${1+n%3*.16}) rotate(${n? n*4-17:0}) translate(-175 -175)">
 <g transform="translate(175 57) rotate(-9) scale(1.4)">${heart}</g>
 <g transform="translate(38 78)">${star}</g><g transform="translate(302 50) scale(.7)">${star}</g><g transform="translate(23 194) scale(.6)">${star}</g>
 <g transform="translate(110 146) rotate(12)">
 <path fill="${ink}" d="M-102 236L-78 86 Q-74 39 0 33 Q72 36 79 98L97 230Z"/>
 <path fill="${cream}" d="M-32 37H31L0 154Z"/><path fill="${red}" d="M-24 43L0 53L24 43V68L0 58L-24 68Z"/>
 ${face(true)}</g>
 <g transform="translate(239 146) rotate(-12)">
 <path fill="${cream}" stroke="${ink}" stroke-width="3" d="M-104 230 Q-59 151 -70 113 Q-100 50 -42 56 Q-24 24 0 43 Q32 20 44 56 Q103 50 70 117L100 232Z"/>
 ${face(false)}</g>
 <g transform="translate(186 255)"><path d="M0 60L-45 -16L40 -16Z" fill="#394e38"/>${[[-34,0],[31,-4],[0,-25],[1,9]].map(([x,y])=>'<g transform="translate('+x+' '+y+') scale(1.2)">'+flower()+'</g>').join('')}</g></g>`}
 </svg>`
}
