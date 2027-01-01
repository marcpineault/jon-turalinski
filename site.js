document.documentElement.classList.add('js');
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
$$('.mob .btn').forEach(x=>x.addEventListener('click',()=>$('.mob').open=false));
// Coaches: pick a player
const tabs=$('.pick .tabs');
if(tabs){const b=$$('.pick button'),a=$$('.ans');tabs.hidden=false;
  const show=i=>{b.forEach((x,j)=>x.setAttribute('aria-pressed',i===j));a.forEach((x,j)=>x.hidden=i!==j)};
  b.forEach((x,i)=>x.onclick=()=>show(i));show(0)}
// EFT: switch chairs
if($('#sw')){const L=[['a','You blew it. Everyone saw.','This is the athlete’s own inner voice, not another person. It’s often harsher than we’d be with anyone else.'],['b','I know. I feel sick about it.','Now from the other chair: what is it like to hear that?'],['a','I’m scared we’ll mess up again. So I keep on you.','Back again. Sometimes there’s worry under the criticism.'],['b','I get that you’re scared. But I tighten up when you talk to me like that.','The athlete starts to answer back.'],['b','I need you on my side.','And says what’s needed. Real sessions take more time, and go their own way.']];
  let i=0;const A=$('.chair.a'),B=$('.chair.b'),sw=$('#sw');$('.ctl').hidden=false;
  const draw=()=>{const [w,t,c]=L[i],on=w==='a'?A:B,off=w==='a'?B:A;if(i===0)B.querySelector('p').textContent='…';on.querySelector('p').textContent=t;on.classList.add('on');off.classList.remove('on');$('#cue').innerHTML=`<span class="vh">${w==='a'?'The critic':'The athlete'} says: ${t}</span> ${c}`;sw.textContent=i===L.length-1?'Start again':L[i+1][0]===w?'Keep going':'Switch chairs'};
  sw.onclick=()=>{i=(i+1)%L.length;draw()};draw()}
// Contact note
const f=$('.msg');
if(f){const R={coaches:['coach',['support for my team','a session for our coaches','how to help a player']],parents:['parent',['support for my teen','what to say after games','a session for our team’s parents']],directors:['club director',['a one-season plan for our club','sessions for teams or coaches','questions from our board']],athletes:['athlete',['something on my mind','how therapy works','how EFT works']]};
  const who=$('#who'),why=$('#why'),note=$('#note'),said=$('#said');
  who.innerHTML=Object.entries(R).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');who.value=R[f.dataset.role]?f.dataset.role:f.dataset.role==='eft'?'athletes':'parents';
  let last='';const write=()=>{const r=R[who.value][0],next=`I’m ${r==='athlete'?'an':'a'} ${r}. I’d like to book the free 15-minute call to talk about ${why.value}.`;if(!last)note.value=`Hi Jon,\n\n${next}\n\nGood times to reach me: \n\nThanks,\n`;else if(note.value.includes(last))note.value=note.value.replace(last,()=>next);else return;last=next};
  const fill=()=>{why.innerHTML=R[who.value][1].map(x=>`<option>${x}</option>`).join('');write()};
  who.onchange=fill;why.onchange=write;fill();f.hidden=false;f.onsubmit=e=>e.preventDefault();
  $('#copy').onclick=async()=>{$('#go').hidden=false;try{await navigator.clipboard.writeText(note.value);said.textContent='Copied. Now open Jon’s Psychology Today page and paste it in.'}catch{note.focus();note.select();said.textContent='Your note is selected. Copy it, then paste it on Jon’s page.'}}}
