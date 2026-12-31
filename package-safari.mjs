// Prepare the private Site from the playable sources, plus an offline Mac Safari copy.
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
const root = new URL('./Game/',import.meta.url);
const out = new URL('./SafariSite/dist/',import.meta.url);
const text = file => readFileSync(new URL(file.split('?')[0],root),'utf8');
const files = ['surfaces.css','inroom.js','locale.js','clues.js','index.html','office.css','voyage.css','voyage.js','chapters.js','styles.css','game.js','story.js','progress.js','scenery.js','office.js','sound.js'];
const art = ['window','vault','door','desk','stairs','archive','cover','dawn','mail','wash','gate','loop','call','landing','kitchen','sew','bed','deep','pump','hall','secret'].map(id=>'assets/'+id+'.jpg');
const sounds = ['assets/foley.mp3','assets/rain.mp3'];
const fonts = ['assets/tide-brush.woff2','assets/tide-hand.woff2'];
const licences = ['assets/MaShanZheng-OFL.txt','assets/WenKai-OFL.txt'];
const resources = [...art, ...sounds, 'assets/icon.png'];
mkdirSync(new URL('assets/',out),{recursive:true});
for(const name of [...files,...resources,...fonts,...licences]) copyFileSync(new URL(name,root),new URL(name,out));

const media = {};
for (const name of resources) {
  const type = name.endsWith('png')?'image/png':name.endsWith('jpg')?'image/jpeg':'audio/mpeg';
  media[name]='data:'+type+';base64,'+readFileSync(new URL(name,root)).toString('base64');
}
const scripts = [];
let html = text('index.html')
  .replace(/<script defer src="(.*?)"><\/script>/g,(_,path)=>{
    scripts.push(text(path)
      .replaceAll(/assets\/\$\{(art|room\.id)\}\.jpg/g,(_,key)=>"${media['assets/'+"+key+"+'.jpg']}")
      .replaceAll(/load\('(assets\/.*?\.mp3)'\)/g,(_,name)=>"load(media['"+name+"'])")
    );
    return '';
  })
  .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,path)=>'<style>'+text(path)+'</style>')
  .replace(/<link rel="preload"[^>]*>/g,'')
  .replaceAll(/assets\/[a-z]+\.(?:jpg|png)/g,name=>media[name]);
for (const path of fonts) {
  const data = readFileSync(new URL(path,root)).toString('base64');
  html = html.replaceAll(path,'data:font/woff2;base64,'+data);
}
const notices = licences.map(path=>'/*\n'+text(path)+'\n*/').join('\n');
html = html.replace('</head>',()=>'<style>\n'+notices+'\n</style></head>');
html=html.replace('</body>',()=>'<script>const media='+JSON.stringify(media)+';\n'+scripts.join('\n')+'</script></body>');
writeFileSync(new URL('潮痕以下-六章完整版.html',import.meta.url),html);
