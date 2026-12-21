// Four original eight-bar scores. A beat in each pattern is a quarter note.
(() => {
 const sections = Array.from(document.querySelectorAll('main > section'));
 const control = document.getElementById('sound'), label=document.getElementById('now');
 const voices=[
   {name:'Golden hour · Piano', bpm:70, beats:4,
    chords:[[38,57,61,64,66],[33,56,61,64,71],[35,54,57,62,66],[31,55,59,62,69],
            [40,55,59,62,66],[33,55,59,61,64],[38,54,57,61,64],[33,52,57,59,64]],
    lead:[[74,76,78],[73,71],[69,66,69],[67],[71,74,78],[76,73,71],[69,66],[64,69]]},
   {name:'Side streets · Jazz', bpm:93, beats:4,
    chords:[[36,52,59,62,67],[33,55,61,65,69],[38,53,60,64,69],[31,53,59,64,69],
            [40,55,59,62,66],[33,55,61,64,70],[38,53,57,60,64],[31,53,57,59,64]],
    lead:[[76,79,81,83],[82,79,76],[77,76,74],[71,74],[76,79,83,86],[85,82,79],[77,81,76],[74,71,67]]},
   {name:'Paper waltz · Classical',bpm:99,beats:3,
    chords:[[38,57,62,66],[33,57,61,64],[35,54,59,62],[30,54,57,61],
            [31,55,59,62],[38,54,57,62],[33,55,61,64],[38,54,57,62]],
    lead:[[78,81,86,85],[83,81,76],[74,78,83,81],[78,76,73],[74,79,83,81],[78,74,69],[73,76,79,76],[74]]},
   {name:'Lanterns · Ambient',bpm:56,beats:4,
    chords:[[33,52,59,61,64],[28,52,56,59,66],[30,49,57,61,64],[26,50,54,57,64],
            [33,52,57,61,64],[35,50,54,61,66],[26,50,57,61,66],[28,52,57,59,66]],
    lead:[[76,83],[],[81,80],[76],[73,76],[78],[74,73],[71]]}
 ];
 let ctx,master,tail,brush,current,timer,toast,playing=false,area=-1;
 function init(){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   master=ctx.createGain(); master.gain.value=.53;
   master.connect(ctx.destination);
   tail=ctx.createDelay(1);tail.delayTime.value=.32;
   const echo=ctx.createGain();echo.gain.value=.17;
   tail.connect(echo);echo.connect(master);echo.connect(tail);
   brush=ctx.createBuffer(1,Math.round(ctx.sampleRate*.16),ctx.sampleRate);
   const noise=brush.getChannelData(0);
   for(let i=0;i<noise.length;i++)noise[i]=(Math.random()*2-1)*(1-i/noise.length)**5;
 }
 function note(bus,midi,when,length,level,kind='key'){
   const hz=440*2**((midi-69)/12);
   const timbre=kind==='pad'?[1,.21]:kind==='bass'?[1,.40,.12]:[1,.32,.13,.045];
   timbre.forEach((weight,i)=>{
     const osc=ctx.createOscillator(),env=ctx.createGain();
     const span=length/(1+i*.52);
     osc.frequency.value=hz*(i+1)*(1+i*i*.00022);
     const attack=kind==='pad'?.76:kind==='bass'?.025:.009;
     env.gain.setValueAtTime(0,when);
     env.gain.linearRampToValueAtTime(weight*level,when+attack);
     env.gain.exponentialRampToValueAtTime(.00001,when+span+attack);
     osc.connect(env);env.connect(bus);osc.start(when);osc.stop(when+span+attack+.02);
   });
 }
 function phrase(song){
   const {bus,section,bar,start}=song, track=voices[section], beat=60/track.bpm;
   const n=bar%8, chord=track.chords[n], lead=track.lead[n], bass=chord[0];
   const play=(pitch,pos,len,vol,kind)=>note(bus,pitch,start+pos*beat,len*beat,vol,kind);
   if(section===0){
     play(bass,0,5,.14);
     [1,2,3,4,3].forEach((i,k)=>play(chord[i],.51+k*.5,3,.077));
     lead.forEach((m,i)=>play(m,[0,1.5,2.5][i],4,.13));
   }else if(section===1){
     [bass,bass+7,bass+12,track.chords[(n+1)%8][0]+1].forEach((v,i)=>play(v,i,1.52,.21,'bass'));
     for(const k of [.66,2.66])chord.slice(1).forEach((m,i)=>play(m,k+i*.014,1.44,.075));
     lead.forEach((m,i)=>play(m,[0,1.66,2,3.66][i],2.05,.112));
     for(const k of [0,.66,1,2,2.66,3]){
       const src=ctx.createBufferSource(),env=ctx.createGain(),filter=ctx.createBiquadFilter();
       src.buffer=brush;filter.type='highpass';filter.frequency.value=3500;
       env.gain.value=k===1||k===3?.024:.012;src.connect(filter);filter.connect(env);env.connect(bus);src.start(start+k*beat);
     }
   }else if(section===2){
     play(bass,0,3,.18);
     for(const k of [1,2])chord.slice(1).forEach(m=>play(m,k,1.75,.071));
     lead.forEach((m,i)=>play(m,[0,1,2,2.5][i],3,.126));
   }else{
     play(bass,0,7,.102,'pad');
     chord.slice(1).forEach((m,i)=>play(m,i*.1,6,.048,'pad'));
     lead.forEach((m,i)=>play(m,i*2.5,5.2,.129));
   }
   song.start+=track.beats*beat;song.bar++;
 }
 function schedule(){
   if(!current||ctx.state!=='running')return;
   if(current.start<ctx.currentTime-.1)current.start=ctx.currentTime+.02;
   if(current.start<ctx.currentTime+.35)phrase(current);
 }
 function notice(text){
   label.textContent=text;label.hidden=false;clearTimeout(toast);
   toast=setTimeout(()=>label.hidden=true,2400);
 }
 function change(){
   let index=0;
   sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.5)index=i});
   if(index===area)return;
   area=index;
   if(!playing)return;
   if(current){
     const old=current.bus;
     old.gain.cancelScheduledValues(ctx.currentTime);
     old.gain.setTargetAtTime(0,ctx.currentTime,.21);
     setTimeout(()=>old.disconnect(),1500);
   }
   const bus=ctx.createGain();
   bus.connect(master);bus.connect(tail);
   bus.gain.setValueAtTime(.08,ctx.currentTime);
   bus.gain.linearRampToValueAtTime(1,ctx.currentTime+.78);
   current={bus,section:index,start:ctx.currentTime+.02,bar:0};
   control.title='Mute music · '+voices[index].name;
   notice('♫ '+voices[index].name);schedule();
 }
 function mute(){
   playing=false;clearInterval(timer);
   current=null;area=-1;
   if(ctx){const old=ctx;master.gain.setTargetAtTime(0,old.currentTime,.04);setTimeout(()=>old.close(),280);ctx=null;}
   control.setAttribute('aria-pressed','false');control.title='Play music';
   control.setAttribute('aria-label',control.title);notice('Music off');
 }
 control.onclick=async()=>{
   if(playing){mute();return;}
   try{
     init();await ctx.resume();playing=true;
     area=-1;change();timer=setInterval(schedule,125);
     control.setAttribute('aria-pressed','true');control.setAttribute('aria-label','Mute music');
   }catch{mute();notice('Audio unavailable')}
 };
 addEventListener('scroll',change,{passive:true});addEventListener('resize',change);
 document.addEventListener('visibilitychange',()=>{
   if(!playing)return;
   if(document.hidden)ctx.suspend();else ctx.resume();
 });
 if(window.AudioContext||window.webkitAudioContext)control.hidden=false;
})();
