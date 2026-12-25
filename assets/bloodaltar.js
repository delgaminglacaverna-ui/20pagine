(function(){
 const level=document.getElementById('bank-level'),stars=document.getElementById('bank-stars');
 function update(){
  const l=Number(level.value),s=Number(stars.value),format=n=>Number(n.toFixed(2)).toLocaleString('en-US');
  document.getElementById('level-value').value=l;
  document.getElementById('spell-result').textContent=[['Bloodstones',(90+14.4*l)*s],['Crystal Rain',(432+72*l)*s],['Smite lightning',(240+48*l)*s],['Smite pellet',(30+6*l)*s]].map(([name,value])=>name+': '+format(value)).join(' · ');
 }
 level.addEventListener('input',update);stars.addEventListener('change',update);update();
})();
