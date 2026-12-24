// Construit relay/public/index.html (code brouillé) à partir de src/index.html — ne jamais modifier relay/public/index.html à la main
// Usage : node build.js   (nécessite javascript-obfuscator, ou OBF=chemin/vers/javascript-obfuscator)
const fs=require('fs'),path=require('path');
const O=require(process.env.OBF||'javascript-obfuscator');
const src=fs.readFileSync(path.join(__dirname,'src/index.html'),'utf8');
let n=0;
const out=src.replace(/<script>([\s\S]*?)<\/script>/g,(m,js)=>{n++;
  const r=O.obfuscate(js,{compact:true,renameGlobals:false,stringArray:true,stringArrayThreshold:0.6,stringArrayEncoding:['base64'],
    identifierNamesGenerator:'hexadecimal',controlFlowFlattening:false,deadCodeInjection:false,selfDefending:false,
    debugProtection:false,disableConsoleOutput:false,unicodeEscapeSequence:false,target:'browser'});
  return '<script>'+r.getObfuscatedCode()+'</script>'});
const html=out.replace(/<!--[\s\S]*?-->/g,'');
fs.writeFileSync(path.join(__dirname,'relay/public/index.html'),html);
console.log('scripts brouillés :',n,'· taille',html.length);
