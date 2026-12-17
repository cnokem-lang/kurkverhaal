// Entrance: the brand video plays on the green screen, exactly as it is.
// When it ends, the green screen fades away and the shop is there.
// It plays on every full page load; a click or a key skips it. If the video can't play,
// the last frame shows briefly and the shop appears anyway.
const SCRIPT = `(function(){try{var d=document.documentElement;d.classList.add('kv-intro-on');
var gone=false;var done=function(){if(gone)return;gone=true;d.classList.add('kv-intro-done');d.classList.remove('kv-intro-on');d.classList.remove('kv-intro-out');};
var out=function(){if(gone||d.classList.contains('kv-intro-out'))return;d.classList.add('kv-intro-out');setTimeout(done,650);};
var skip=function(){d.classList.add('kv-intro-skip');done();};
addEventListener('keydown',skip,{once:true});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.kv-intro'))skip();});
document.addEventListener('animationend',function(e){if(e.animationName==='kvi-fade-out')done();});
var hook=function(){var v=document.querySelector('.kv-intro video');if(!v){setTimeout(out,600);return;}
v.addEventListener('ended',out);v.addEventListener('error',function(){setTimeout(out,900);});
var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){setTimeout(out,1200);});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
setTimeout(out,6500);}catch(e){}})();`;

export default function IntroLoader() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="kv-intro" aria-hidden="true">
        <video className="kvi-video" src="/intro/kurkverhaal-intro.mp4" poster="/intro/kurkverhaal-intro-end.jpg"
          autoPlay muted playsInline preload="auto" disablePictureInPicture />
      </div>
    </>
  );
}
