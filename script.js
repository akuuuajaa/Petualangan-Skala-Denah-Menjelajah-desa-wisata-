
'use strict';
const $=id=>document.getElementById(id);
const COLORS=['#e74755','#f0b62d','#31a96a','#328bd3'];
const AVATARS=['player-1.png','player-2.png','player-3.png','player-4.png'];
const AVATAR_NAMES=['','','',''];
const cardDecks={
 misi:['kartu_misi_rute_kelompok.jpeg','kartu_misi_dua_tempat.jpeg','kartu_misi_fasilitas.jpeg','kartu_misi_tiga_fasilitas.jpeg','kartu_misi_fasilitas_pengunjung.jpeg'],
 denah:['kartu_denah_gazebo.jpeg','kartu_denah_timur_rumah_adat.jpeg','kartu_denah_rute_kantor.jpeg'],
 skala:['kartu_skala_masjid_pasar.jpeg','kartu_skala_rumah_adat_sanggar.jpeg','kartu_skala_gerbang_kantor.jpeg','kartu_skala_gerbang_rumah.jpeg'],
 kuis:['kartu_kuis_skala_5000.jpeg','kartu_kuis_finish_skala.jpeg','kartu_kuis_sanggar_tari.jpeg']
};
const special={3:'misi',6:'denah',9:'kuis',12:'skala',15:'misi',18:'kuis',21:'denah',24:'skala',27:'misi',30:'kuis',35:'denah',38:'skala',39:'kuis',43:'misi',46:'skala'};
const ladders=[[10,21],[27,36]], snakes=[[25,5],[44,16],[31,30]];
let playerCount=2,players=[],turn=0,rolling=false,activeCard=null,cardFromLanding=false,guideReturnToGame=false,musicOn=false,soundOn=true,audioCtx=null,musicLoop=null,musicIndex=0,decks={};
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2200)}
function buildSetup(){
 document.querySelectorAll('.count-btn').forEach(b=>b.classList.toggle('selected',Number(b.dataset.count)===playerCount));
 $('avatarGrid').innerHTML='';for(let i=0;i<4;i++){const b=document.createElement('button');b.className='avatar-choice chosen';b.dataset.avatar=i;b.innerHTML=`<img src="assets/${AVATARS[i]}" alt="Pakaian adat ${AVATAR_NAMES[i]}"><b>${AVATAR_NAMES[i]}</b><small>Avatar ${i+1}</small>`;b.addEventListener('click',()=>{b.classList.toggle('chosen')});$('avatarGrid').appendChild(b)}
 buildNames();
}
function buildNames(){ $('nameGrid').innerHTML='';for(let i=0;i<playerCount;i++){const input=document.createElement('input');input.id='pname'+i;input.maxLength=18;input.placeholder='Nama pemain '+(i+1);input.value=['Ayu','Bima','Made','Sari'][i];$('nameGrid').appendChild(input)} }
document.querySelectorAll('.count-btn').forEach(b=>b.addEventListener('click',()=>{playerCount=Number(b.dataset.count);document.querySelectorAll('.count-btn').forEach(x=>x.classList.toggle('selected',x===b));buildNames()}));
function selectedAvatarIndices(){const selected=[...document.querySelectorAll('.avatar-choice.chosen')].map(b=>Number(b.dataset.avatar));return selected.length?selected.slice(0,playerCount):Array.from({length:playerCount},(_,i)=>i)}
function startGame(){const ids=selectedAvatarIndices();players=Array.from({length:playerCount},(_,i)=>({name:(($('pname'+i)?.value||'').trim()||['Ayu','Bima','Made','Sari'][i]),pos:1,color:COLORS[i],avatar:AVATARS[ids[i]??i],avatarIndex:ids[i]??i}));turn=0;rolling=false;resetDecks();showScreen('gameScreen');renderGame();toast('Petualangan dimulai! Giliran '+players[0].name)}
function resetDecks(){decks={};Object.keys(cardDecks).forEach(k=>decks[k]=shuffle(cardDecks[k]))}
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawCard(type){if(!decks[type]||!decks[type].length)decks[type]=shuffle(cardDecks[type]);return decks[type].pop()}
function pathPoint(n){
 if(n>=1&&n<=16)return{x:3.6+(n-1)*6.25,y:91.5};
 if(n>=17&&n<=31)return{x:95.4-(n-17)*6.57,y:64.4};
 if(n===32)return{x:3.4,y:51.2};
 if(n>=33&&n<=46)return{x:3.5+(n-33)*6.65,y:38.7};
 return{x:97,y:36.4};
}
function renderGame(){if(!players.length)return;const p=players[turn];$('turnCard').style.setProperty('--player-color',p.color);$('turnCard').innerHTML=`<img src="assets/${p.avatar}" alt="Avatar ${p.name}"><div><b>${escapeHTML(p.name)}</b><small>Giliran pemain ${turn+1}</small></div>`;$('positions').innerHTML=players.map((x,i)=>`<div class="position-row"><span class="position-ident"><img src="assets/${x.avatar}" alt=""><b class="player-dot" style="--pc:${x.color}"></b><span>${escapeHTML(x.name)}</span></span><b>${x.pos}/46</b></div>`).join('');$('rollBtn').disabled=rolling;renderPawns()}
function renderPawns(){const layer=$('pawnLayer');players.forEach((p,i)=>{let el=layer.querySelector(`[data-pawn="${i}"]`);if(!el){el=document.createElement('div');el.className='pawn';el.dataset.pawn=String(i);el.innerHTML=`<img src="assets/${p.avatar}" alt="Pion ${escapeHTML(p.name)}"><em>P${i+1}</em>`;layer.appendChild(el)}const pt=pathPoint(p.pos);el.style.left=pt.x+'%';el.style.top=pt.y+'%';el.style.setProperty('--pc',p.color);el.style.marginLeft=((i-(players.length-1)/2)*11)+'px';el.querySelector('img').alt='Pion '+p.name})} 
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function audio(){if(!audioCtx){const C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx=new C()}if(audioCtx?.state==='suspended')audioCtx.resume();return audioCtx}
function tone(freq,duration=.14,wave='triangle',volume=.12){if(!soundOn)return;const c=audio();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(freq,c.currentTime);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+.012);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+duration+.02)}
function diceSound(){if(!soundOn)return;const c=audio();if(!c)return;[220,330,260,440].forEach((f,i)=>setTimeout(()=>tone(f,.09,'square',.055),i*55))}
function stepSound(){tone(145,.10,'triangle',.19);setTimeout(()=>tone(95,.09,'sine',.13),105)}
function correctSound(){tone(659,.12,'sine',.12);setTimeout(()=>tone(784,.16,'sine',.12),110)}
function wrongSound(){tone(190,.22,'triangle',.11)}
async function rollDice(){if(rolling||!players.length)return;rolling=true;renderGame();const dice=$('diceFace');dice.classList.add('rolling');diceSound();const n=1+Math.floor(Math.random()*6);for(let i=0;i<9;i++){dice.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][Math.floor(Math.random()*6)];await wait(75)}dice.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][n-1];dice.classList.remove('rolling');toast(players[turn].name+' mendapat angka '+n);const p=players[turn];await moveSteps(p,n);if(p.pos>=46){rolling=false;renderGame();showFinish(p);return}const ladder=ladders.find(a=>a[0]===p.pos),snake=snakes.find(a=>a[0]===p.pos);if(ladder){toast('Hebat! Naik tangga 🪜');await wait(450);p.pos=ladder[1];renderGame();tone(880,.22,'sine',.13)}else if(snake){toast('Ups! Turun mengikuti ular 🐍');await wait(450);p.pos=snake[1];renderGame();tone(180,.24,'sawtooth',.1)}if(special[p.pos]){await wait(350);rolling=false;openCard(special[p.pos],true);return}rolling=false;turn=(turn+1)%players.length;renderGame()}
function wait(ms){return new Promise(r=>setTimeout(r,ms))}
async function moveSteps(p,n){for(let i=0;i<n;i++){if(p.pos>=46)break;p.pos++;stepSound();renderGame();await wait(520)}}
function openCard(type,fromLanding=false){activeCard={type,img:drawCard(type)};cardFromLanding=fromLanding;$('cardArt').src='assets/'+activeCard.img;$('cardArt').alt='Kartu '+type;$('cardFeedback').textContent='';$('cardFeedback').classList.remove('show');const hits=$('quizHits');hits.innerHTML='';if(type==='kuis')buildQuizHits(activeCard.img);$('cardOverlay').classList.add('show')}
function buildQuizHits(img){const wrap=$('quizHits');const specs=img==='kartu_kuis_finish_skala.jpeg'?[['a','A'],['b','B'],['c','C'],['d','D']].map(([c,l])=>({cls:'quiz-hit single '+c,letter:l})): [{cls:'quiz-hit a',letter:'A'},{cls:'quiz-hit b',letter:'B'},{cls:'quiz-hit c',letter:'C'},{cls:'quiz-hit d',letter:'D'}];specs.forEach(s=>{const b=document.createElement('button');b.className='art-hit '+s.cls;b.setAttribute('aria-label','Jawaban '+s.letter);b.addEventListener('click',()=>answerQuiz(s.letter));wrap.appendChild(b)})}
function answerQuiz(letter){let correct='B';if(activeCard.img==='kartu_kuis_finish_skala.jpeg')correct='C';if(activeCard.img==='kartu_kuis_sanggar_tari.jpeg')correct='B';const ok=letter===correct;$('cardFeedback').textContent=ok?'Benar! Hebat, jawaban kelompokmu tepat.':'Belum tepat, coba diskusikan lagi ya.';$('cardFeedback').classList.add('show');ok?correctSound():wrongSound()}
function closeCard(){ $('cardOverlay').classList.remove('show');if(cardFromLanding){turn=(turn+1)%players.length;renderGame()}cardFromLanding=false}
function showFinish(p){$('finishOverlay').classList.add('show');toast('Selamat '+p.name+' menjadi pemenang!');tone(523,.18,'sine',.16);setTimeout(()=>tone(659,.18,'sine',.16),160);setTimeout(()=>tone(784,.28,'sine',.16),320)}
function resetGame(){if(!players.length){showScreen('setupScreen');return}players.forEach(p=>p.pos=1);turn=0;rolling=false;$('diceFace').textContent='⚄';renderGame();toast('Permainan dimulai ulang!')}
function openHome(){stopMusic();$('cardOverlay').classList.remove('show');$('guideOverlay').classList.remove('show');$('finishOverlay').classList.remove('show');showScreen('homeScreen')}
function startMusic(){const c=audio();if(!c)return;musicOn=true;musicIndex=0;const notes=[523.25,659.25,783.99,659.25,587.33,783.99,880,783.99,523.25,587.33,659.25,523.25,392,523.25,587.33,659.25];const play=()=>{if(!musicOn)return;const f=notes[musicIndex++%notes.length];const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type='sine';o.frequency.value=f;filter.type='lowpass';filter.frequency.value=2600;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.22,c.currentTime+.025);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.43);o.connect(filter);filter.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.45);if(musicIndex%4===0){const a=c.createOscillator(),ag=c.createGain();a.type='triangle';a.frequency.value=f/2;ag.gain.setValueAtTime(.0001,c.currentTime);ag.gain.exponentialRampToValueAtTime(.09,c.currentTime+.02);ag.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.3);a.connect(ag);ag.connect(c.destination);a.start();a.stop(c.currentTime+.32)}musicLoop=setTimeout(play,460)};play();$('musicBtn').classList.add('active');$('musicBtn').textContent='🎶'}
function stopMusic(){musicOn=false;clearTimeout(musicLoop);$('musicBtn').classList.remove('active');$('musicBtn').textContent='🎵'}
$('homeStart').addEventListener('click',()=>{$('guideOverlay').classList.add('show')});$('backHome').addEventListener('click',()=>showScreen('homeScreen'));$('beginGame').addEventListener('click',startGame);$('rollBtn').addEventListener('click',rollDice);$('restartBtn').addEventListener('click',resetGame);$('restartSmall').addEventListener('click',resetGame);$('homeBtn').addEventListener('click',openHome);$('changePlayersBtn').addEventListener('click',()=>{buildSetup();showScreen('setupScreen')});$('musicBtn').addEventListener('click',()=>musicOn?stopMusic():startMusic());$('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').classList.toggle('active',!soundOn);$('soundBtn').textContent=soundOn?'🔊':'🔇';toast(soundOn?'Efek suara aktif':'Efek suara nonaktif')});$('rulesBtn').addEventListener('click',()=>{guideReturnToGame=true;$('guideOverlay').classList.add('show')});$('guideContinue').addEventListener('click',()=>{$('guideOverlay').classList.remove('show');if(guideReturnToGame){guideReturnToGame=false;showScreen('gameScreen')}else{buildSetup();showScreen('setupScreen')}});$('guideHome').addEventListener('click',()=>{$('guideOverlay').classList.remove('show');showScreen('homeScreen')});$('cardBack').addEventListener('click',closeCard);$('playAgain').addEventListener('click',()=>{$('finishOverlay').classList.remove('show');resetGame()});$('finishHome').addEventListener('click',openHome);

buildSetup();

// Efek klik singkat untuk setiap tombol; tombol dadu tetap memakai efek dadu khusus.
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.id === 'rollBtn') return;
  if (soundOn) tone(520, .045, 'sine', .055);
}, true);
