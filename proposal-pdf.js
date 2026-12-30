window.ProposalPdfRelease='2026.11.18-r23';
// Local PDF renderer. Text and client details never leave this browser.
window.renderProposalPdf=async function(html,logoData,signatureData){
 const {jsPDF}=window.jspdf;if(!jsPDF)throw Error('PDF library unavailable.');
 const response=await fetch('proposal-font.ttf?v=2026.11.18-r23',{cache:'no-store'});if(!response.ok)throw Error('PDF font unavailable.');
 const bytes=new Uint8Array(await response.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
 const pdf=new jsPDF({unit:'pt',format:'a4',compress:true});pdf.addFileToVFS('Proposal.ttf',btoa(binary));pdf.addFont('Proposal.ttf','Proposal','normal');pdf.setFont('Proposal','normal');
 const boldResponse=await fetch('proposal-font-bold.ttf?v=2026.11.18-r23',{cache:'no-store'});if(!boldResponse.ok)throw Error('PDF bold font unavailable.');const boldBytes=new Uint8Array(await boldResponse.arrayBuffer());let boldBinary='';for(let i=0;i<boldBytes.length;i+=32768)boldBinary+=String.fromCharCode(...boldBytes.subarray(i,i+32768));pdf.addFileToVFS('Proposal-Bold.ttf',btoa(boldBinary));pdf.addFont('Proposal-Bold.ttf','Proposal','bold');
 const dom=new DOMParser().parseFromString(html,'text/html'),articles=[...dom.querySelectorAll('.sheet')],W=595.28,H=841.89,M=50,B=755;let y=110,current=null,first=true;
 const plain=el=>{const copy=el.cloneNode(true);for(const br of copy.querySelectorAll('br'))br.replaceWith('\n');return copy.textContent||'';};
 const clean=text=>String(text||'').replace(/\u00a0/g,' ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
 function wrap(text,width,size=9.5){pdf.setFontSize(size);return pdf.splitTextToSize(clean(text),width);}
 function footer(){const text=current.querySelector('.doc-footer')?.textContent||'';pdf.setFontSize(7);pdf.setTextColor(110,110,110);pdf.setDrawColor(212,205,186);pdf.line(M,778,W-M,778);const lines=wrap(text,W-2*M,7);pdf.text(lines.slice(0,3),W/2,791,{align:'center',lineHeightFactor:1.4});pdf.text(String(pdf.getNumberOfPages()),W-M,821,{align:'right'});}
 function page(article){if(!first){footer();pdf.addPage();}first=false;current=article;y=112;pdf.setTextColor(37,43,41);const img=article.querySelector('.letterhead img');if(img&&logoData)pdf.addImage(logoData,'JPEG',M,27,115,51);else{pdf.setFontSize(18);pdf.setTextColor(156,123,60);pdf.text(clean(article.querySelector('.firm')?.textContent||''),M,55);}const meta=plain(article.querySelector('.letterhead small'));pdf.setFontSize(7);pdf.setTextColor(110,110,110);pdf.text(wrap(meta,200,7),W-M,46,{align:'right'});}
 function ensure(height){if(y+height>B){page(current);return true;}return false;}
 function text(value,size=9.5,color=[37,43,41],gap=9){const lines=wrap(value,W-2*M,size),lineH=size*1.5;for(const line of lines){ensure(lineH);pdf.setFontSize(size);pdf.setTextColor(...color);pdf.text(line,M,y);y+=lineH;}y+=gap;}
 function heading(value,size=22){ensure(65);pdf.setFont('Proposal','normal');text(value,size,[156,123,60],17);}
 function table(el){const compact=current.classList.contains('formation-fees'),lineH=compact?11:13,pad=compact?12:18;const widths=[173,35,99,83,105],rows=[...el.querySelectorAll('tr')];const header=rows.shift();
  function row(tr,isHeader){const cells=[...tr.children].map(c=>plain(c));const lines=cells.map((v,i)=>wrap(v,widths[i]-12,isHeader?8:8.5));let offset=0,max=Math.max(...lines.map(l=>l.length));
   while(offset<max){let available=Math.floor((B-y-pad)/lineH);if(available<1){page(current);if(!isHeader)row(header,true);available=Math.floor((B-y-pad)/lineH);}const count=Math.min(max-offset,available),height=count*lineH+pad;
    if(isHeader){pdf.setFillColor(243,239,228);pdf.rect(M,y-11,W-2*M,height,'F');}pdf.setDrawColor(225,228,220);let x=M;lines.forEach((l,i)=>{pdf.setFontSize(isHeader?8:8.5);pdf.setFont('Proposal',isHeader?'bold':'normal');pdf.setTextColor(...(isHeader?[156,123,60]:[37,43,41]));const chunk=l.slice(offset,offset+count);if(chunk.length)pdf.text(chunk,x+6,y+4,{lineHeightFactor:lineH/(isHeader?8:8.5)});x+=widths[i];});y+=height;pdf.line(M,y-9,W-M,y-9);offset+=count;if(offset<max){page(current);if(!isHeader)row(header,true);}}
  }ensure(compact?55:75);row(header,true);for(const tr of rows){const height=Math.max(...[...tr.children].map((c,i)=>wrap(plain(c),widths[i]-12,8.5).length))*lineH+pad;if(height<500&&ensure(height+5))row(header,true);row(tr,false);}y+=compact?7:12;pdf.setFont('Proposal','normal');
 }
 function servicesGrid(el){const cards=[...el.querySelectorAll('.service-card')],gap=28,cw=(W-2*M-gap)/2;for(let i=0;i<cards.length;i+=2){const cells=cards.slice(i,i+2).map(c=>({number:c.querySelector('.service-number')?.textContent||'',heading:wrap(c.querySelector('h3')?.textContent||'',cw,10.5),body:wrap([...c.querySelectorAll('p')].map(plain).join('\n\n'),cw,9.5)}));const rh=Math.max(...cells.map(c=>35+c.heading.length*15+c.body.length*14.5))+20;if(rh>B-132){for(const c of cells){text(c.number,8.5,[156,123,60],6);heading(c.heading.join(' '),11);text(c.body.join(' '),9.5,[37,43,41],18);}continue;}ensure(rh);const top=y;cells.forEach((c,j)=>{const x=M+j*(cw+gap);pdf.setTextColor(156,123,60);pdf.setFontSize(8.5);pdf.text(c.number,x,top);pdf.setTextColor(156,123,60);pdf.setFont('Proposal','bold');pdf.setFontSize(10.5);pdf.text(c.heading,x,top+23,{lineHeightFactor:1.5});pdf.setTextColor(37,43,41);pdf.setFont('Proposal','normal');pdf.setFontSize(9.5);pdf.text(c.body,x,top+23+c.heading.length*15+8,{lineHeightFactor:14.5/9.5});});y=top+rh;pdf.setDrawColor(225,231,238);pdf.line(M,y-10,W-M,y-10);}y+=14;}
 const INK=[37,43,41],GOLD=[156,123,60],BODY=9.5;
 const marked=el=>{if(typeof el==='string')return el;const copy=el.cloneNode(true);for(const strong of copy.querySelectorAll('b,strong'))strong.replaceWith('**'+strong.textContent+'**');for(const br of copy.querySelectorAll('br'))br.replaceWith('\n');return copy.textContent||'';};
 function editorialText(value,size=BODY,gap=9,base=M,available=W-2*M,justify=false,onBreak=null){
  value=marked(value);const bullet=/^\s*•/.test(value);if(bullet)value=value.replace(/^\s*•\s*/,'');
  if(!value.includes('**'))value=value.replace(/^([^\n]{1,70}?)(\s+[—–]\s+|:\s+)/,(_,lead,sep)=>'**'+lead+'**'+sep);
  const left=base+(bullet?11:0),width=available-(bullet?11:0),leading=size*1.4;let first=true,line=[],used=0,bold=false;
  function emit(last){if(!line.length)return;if(y+leading>B){page(current);if(onBreak)onBreak();}pdf.setFontSize(size);pdf.setTextColor(...INK);if(bullet&&first){pdf.setFont('Proposal','normal');pdf.text('•',base,y);}first=false;let x=left;const spaces=line.filter(t=>/^ +$/.test(t.value)).length,extra=!last&&justify&&spaces?(width-used)/spaces:0;for(const token of line){pdf.setFont('Proposal',token.bold?'bold':'normal');if(token.value.trim())pdf.text(token.value,x,y);x+=token.width+(/^ +$/.test(token.value)&&extra>=0&&extra<=2.5?extra:0);}y+=leading;line=[];used=0;}
  for(const part of value.split(/(\*\*)/)){if(part==='**'){bold=!bold;continue;}for(const word of part.match(/[^\s]+|[ \t]+|\n/g)||[]){if(word==='\n'){emit(true);continue;}const space=/^[ \t]+$/.test(word),v=space?' ':word;pdf.setFont('Proposal',bold?'bold':'normal');pdf.setFontSize(size);const w=pdf.getTextWidth(v);if(used+w>width&&line.length){while(line.length&&!line[line.length-1].value.trim())used-=line.pop().width;emit(false);}if(space&&!line.length)continue;line.push({value:v,width:w,bold});used+=w;}}
  while(line.length&&!line[line.length-1].value.trim())used-=line.pop().width;emit(true);pdf.setFont('Proposal','normal');y+=gap;
 }
 function subheading(value,gap=7){ensure(55);pdf.setFont('Proposal','bold');text(value,10.5,GOLD,gap);pdf.setFont('Proposal','normal');}
 function profileBlock(el){
  const title=el.querySelector('h3')?.textContent||'',body=[...el.querySelectorAll('p')].map(plain).join('\n\n');
  if(el.classList.contains('profile-regulatory')){const lines=wrap(body,W-2*M-28,9),height=35+lines.length*13.5;ensure(height+12);pdf.setFillColor(247,244,237);pdf.rect(M,y-12,W-2*M,height,'F');pdf.setDrawColor(156,123,60);pdf.setLineWidth(2);pdf.line(M,y-12,M,y+height-12);pdf.setLineWidth(.2);pdf.setTextColor(...GOLD);pdf.setFont('Proposal','bold');pdf.setFontSize(10.5);pdf.text(title,M+14,y+3);pdf.setFont('Proposal','normal');pdf.setFontSize(9);pdf.setTextColor(37,43,41);pdf.text(lines,M+14,y+23,{lineHeightFactor:1.5});y+=height+12;return;}
  if(title)subheading(title,5);editorialText(body,BODY,15);
 }
 function engagementSection(el){
  const title=el.querySelector('h3')?.textContent||'',number=el.dataset.number||'';const width=W-2*M-24;
  function sectionHeader(continued=false){pdf.setFillColor(246,243,236);pdf.rect(M,y-11,W-2*M,25,'F');pdf.setDrawColor(156,123,60);pdf.setLineWidth(2);pdf.line(M,y-11,M,y+14);pdf.setLineWidth(.2);pdf.setFont('Proposal','bold');pdf.setFontSize(9.5);pdf.setTextColor(156,123,60);if(number!=='04')pdf.text(number,M+12,y+5);pdf.setTextColor(...GOLD);pdf.text(title+(continued?' (continued)':''),(number==='04'?M+12:M+38),y+5);pdf.setFont('Proposal','normal');y+=28;}
  const scope=current.classList.contains('formation-scope');
  ensure(scope?82:65);if(scope)y+=13;sectionHeader();
  for(const p of el.querySelectorAll('p'))editorialText(p,BODY,scope?7:5,M+12,width,!scope,()=>sectionHeader(true));y+=7;
 }
 function cover(el){
  const title=el.querySelector('h1')?.textContent||'',client=el.querySelector('.cover-client h2')?.textContent||'';
  pdf.setFont('Proposal','bold');pdf.setCharSpace(1);y=160;text('PRIVATE & CONFIDENTIAL',9,GOLD,28);pdf.setCharSpace(0);pdf.setFont('Proposal','normal');
  y+=15;
  const titleLines=wrap(title,W-2*M,24);pdf.setFontSize(24);pdf.setTextColor(0,0,0);for(const line of titleLines){pdf.text(line,M,y);y+=30;}y+=16;
  pdf.setDrawColor(205,187,149);pdf.setLineWidth(.7);pdf.line(M,y,M+48,y);y+=38;
  pdf.setFont('Proposal','bold');text('PREPARED FOR',8.5,GOLD,10);pdf.setFont('Proposal','normal');
  text(client,18,INK,7);
  for(const p of el.querySelectorAll('.cover-contact p'))text(plain(p),10.5,INK,2);
  const items=[...el.querySelectorAll('.cover-meta-item')];
  const heights=[];for(let i=0;i<items.length;i+=2){heights.push(Math.max(...items.slice(i,i+2).map(item=>wrap(item.querySelector('p')?.textContent||'',225,10).length))*15+32);}
  const total=heights.reduce((a,b)=>a+b,0);y=Math.max(y+40,Math.min(560,B-total-22));ensure(total+20);
  pdf.setDrawColor(217,210,191);pdf.setLineWidth(.5);pdf.line(M,y,W-M,y);y+=23;
  for(let i=0;i<items.length;i+=2){items.slice(i,i+2).forEach((item,j)=>{const x=M+j*260;pdf.setFont('Proposal','normal');pdf.setTextColor(110,110,110);pdf.setFontSize(8);pdf.text(clean(item.querySelector('small')?.textContent||''),x,y);pdf.setTextColor(...INK);pdf.setFontSize(10);pdf.text(wrap(item.querySelector('p')?.textContent||'',225,10),x,y+18,{lineHeightFactor:1.5});});y+=heights[i/2];}
 }

 const headshots={};
 await Promise.all([...new Set([...dom.querySelectorAll('.proposal-team-member img')].map(img=>img.getAttribute('src')))].map(async url=>{
  try{const response=await fetch(url);if(!response.ok)return;const bytes=new Uint8Array(await response.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));headshots[url]='data:image/jpeg;base64,'+btoa(binary);}catch{}
 }));
 function teamMember(el){
  const photo=headshots[el.querySelector('img')?.getAttribute('src')],x=photo?M+76:M;
  ensure(photo?100:45);const top=y;if(photo)pdf.addImage(photo,'JPEG',M,y-10,60,76);
  pdf.setFont('Proposal','bold');pdf.setFontSize(11);pdf.setTextColor(...GOLD);pdf.text(plain(el.querySelector('h3')),x,y);y+=17;
  for(const p of el.querySelectorAll('p'))editorialText(p,BODY,4,x,W-M-x);
  if(photo)y=Math.max(y,top+76);y+=8;
 }
 function node(el){if(el.classList.contains('proposal-team-member')){teamMember(el);return;}if(el.classList.contains('formation-fee-details')){editorialText(el,10,12);return;}if(el.classList.contains('scope-deliverables')){y+=4;subheading('Deliverables',5);for(const p of el.querySelectorAll('p'))editorialText(p,BODY,3,M+4,W-2*M-4);y+=10;return;}if(['profile-lead','profile-block','profile-regulatory'].some(c=>el.classList.contains(c))){profileBlock(el);return;}if(el.classList.contains('intro-greeting')){text(plain(el),11,[37,43,41],13);return;}if(el.classList.contains('intro-body')){for(const p of el.querySelectorAll('p'))editorialText(p,BODY,12);return;}if(el.classList.contains('intro-signoff')){ensure(50);y+=5;for(const p of el.querySelectorAll('p'))text(plain(p),10.5,[37,43,41],3);y+=15;return;}if(el.classList.contains('intro-commitments')){ensure(65);subheading(el.querySelector('h3')?.textContent||'Our Commitment',9);for(const p of el.querySelectorAll('p'))editorialText(p,BODY,5);return;}if(el.classList.contains('engagement-section')){engagementSection(el);return;}if(el.classList.contains('engagement-intro')){editorialText(el,BODY,9);return;}if(el.classList.contains('engagement-signoff')){const value=plain(el);ensure(wrap(value,W-2*M,9.2).length*14+12);text(value,9.2,[37,43,41],6);return;}if(el.classList.contains('closing-declaration')){subheading('Declaration',4);for(const p of el.querySelectorAll(':scope > p'))editorialText(p,BODY,4);const sign=el.querySelector('.compact-signoff');if(sign)node(sign);return;}if(el.classList.contains('compact-signoff')){
 const img=el.querySelector('.firm-signature'),[signer,date]=[...el.querySelectorAll('p')].map(p=>plain(p).split('\n'));const signed=!!(img&&signatureData);
 pdf.setFont('Proposal','normal');const nameLines=wrap(signer[0],W-2*M-180,10),dateLines=wrap(date[0],150,9);
 const height=(signed?29:5)+Math.max(nameLines.length,dateLines.length)*13+20;ensure(height+5);
 pdf.setDrawColor(217,210,191);pdf.setLineWidth(.5);pdf.line(M,y-5,W-M,y-5);
 if(signed)pdf.addImage(signatureData,'PNG',M,y-2,91,29);
 y+=signed?34:9;pdf.setTextColor(...INK);pdf.setFontSize(10);pdf.text(nameLines,M,y,{lineHeightFactor:1.3});pdf.setFontSize(9);pdf.text(dateLines,W-M,y,{align:'right',lineHeightFactor:13/9});
 y+=Math.max(nameLines.length,dateLines.length)*13;pdf.setFontSize(8);pdf.setTextColor(110,110,110);pdf.text(signer[1],M,y);pdf.text(date[1],W-M,y,{align:'right'});y+=9;return;}if(el.classList.contains('firm-signoff')){ensure(140);const img=el.querySelector('.firm-signature');if(img&&signatureData){pdf.addImage(signatureData,'PNG',M,y,145,46);y+=58;}for(const p of el.querySelectorAll('p'))text(plain(p),9.5,[37,43,41],10);return;}if(el.classList.contains('services-grid')){servicesGrid(el);return;}if(el.classList.contains('services-approach')){ensure(80);editorialText(el,BODY,12);return;}if(['HEADER','FOOTER'].includes(el.tagName))return;if(el.classList.contains('cover')){cover(el);return;}if(el.classList.contains('signature-grid')){const children=[...el.children];ensure(Math.ceil(children.length/2)*58+8);for(let i=0;i<children.length;i+=2){ensure(58);const yy=y+28;for(let j=0;j<2;j++){const cell=children[i+j];if(!cell)continue;const x=M+j*260,label=cell.querySelector('small')?.textContent||'',value=(()=>{const copy=cell.cloneNode(true);copy.querySelector('small')?.remove();return plain(copy).trim();})();pdf.setTextColor(37,43,41);pdf.setFontSize(9);if(value)pdf.text(wrap(value,215,9),x,yy-9);pdf.setDrawColor(145,159,147);pdf.line(x,yy, x+220,yy);pdf.setFontSize(8);pdf.text(label,x,yy+14);}y+=58;}return;}if(el.tagName==='TABLE'){table(el);return;}if(el.tagName==='H2'){heading(el.textContent);return;}if(el.tagName==='H3'){if(current.classList.contains('formation-fees')){ensure(32);pdf.setFont('Proposal','bold');text(el.textContent,10.5,GOLD,3);pdf.setFont('Proposal','normal');}else subheading(el.textContent,12);return;}if(el.tagName==='P'){editorialText(el,BODY,current.classList.contains('formation-fees')?4:9);return;}if(el.classList.contains('page-title')){const title=el.querySelector('h2')?.textContent||'';heading(title);return;}if(el.classList.contains('totals')){const lines=[...el.querySelectorAll('div')],compact=current.classList.contains('formation-fees');ensure(compact?lines.reduce((h,p)=>h+wrap(plain(p),W-2*M,9.5).length*14.25+3,0):70);for(const p of lines)text(plain(p),compact?9.5:10,INK,compact?3:8);return;}if(el.children.length){for(const c of el.children)node(c);}else if(el.textContent.trim())text(el.textContent,9,[156,123,60],12);}
 for(const article of articles){page(article);for(const el of article.children)node(el);}footer();pdf.setProperties({title:dom.title,subject:'Professional services proposal',creator:'TaxPortal Proposal Studio'});return pdf.output('arraybuffer');
};
