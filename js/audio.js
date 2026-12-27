export function createAudioSystem(){
 let context=null,master=null;
 function init(){
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass)return;
  context=new AudioContextClass();
  master=context.createGain();master.gain.value=.4;master.connect(context.destination);
  const oscillator=context.createOscillator(),gain=context.createGain(),filter=context.createBiquadFilter();
  oscillator.type='sawtooth';oscillator.frequency.value=52;filter.type='lowpass';filter.frequency.value=120;
  gain.gain.value=.018;oscillator.connect(filter);filter.connect(gain);gain.connect(master);oscillator.start();
 }
 function tone(freq,duration,type='sine',volume=.12,delay=0){
  if(!context||!master)return;
  const oscillator=context.createOscillator(),gain=context.createGain(),startAt=context.currentTime+delay;
  oscillator.type=type;oscillator.frequency.setValueAtTime(freq,startAt);
  gain.gain.setValueAtTime(.0001,startAt);gain.gain.exponentialRampToValueAtTime(volume,startAt+.02);
  gain.gain.exponentialRampToValueAtTime(.0001,startAt+duration);
  oscillator.connect(gain);gain.connect(master);oscillator.start(startAt);oscillator.stop(startAt+duration+.05);
 }
 function foot(){tone(75+Math.random()*25,.12,'triangle',.08)}
 function success(){tone(440,.14,'sine',.12);tone(660,.2,'sine',.12,.13);tone(880,.25,'sine',.1,.28)}
 function fail(){tone(95,.8,'sawtooth',.3);tone(48,1,'square',.2,.12)}
 function drone(){tone(42,2.8,'sawtooth',.16);tone(47,2.4,'triangle',.08,.12)}
 return {init,tone,foot,success,fail,drone,get context(){return context}};
}
