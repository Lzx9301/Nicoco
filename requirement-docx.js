/* Minimal standards-based OOXML document with stored ZIP entries; no network dependency. */
(function(root){
'use strict';
const enc=new TextEncoder(), bytes=s=>enc.encode(s);
const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc(b){let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function zip(files){const chunks=[],central=[];let offset=0,cs=0;
 const header=n=>new Uint8Array(n), put=(a,o,v,size=4)=>{new DataView(a.buffer).setUint16(o,v,true);if(size===4)new DataView(a.buffer).setUint32(o,v,true)};
 for(const [name,content] of Object.entries(files)){const n=bytes(name),b=bytes(content),c=crc(b),h=header(30),d=header(46);
 put(h,0,0x04034b50);put(h,4,20,2);put(h,6,0x800,2);put(h,10,0,2);put(h,12,0x21,2);put(h,14,c);put(h,18,b.length);put(h,22,b.length);put(h,26,n.length,2);
 put(d,0,0x02014b50);put(d,4,20,2);put(d,6,20,2);put(d,8,0x800,2);put(d,14,0x21,2);put(d,16,c);put(d,20,b.length);put(d,24,b.length);put(d,28,n.length,2);put(d,42,offset);
 chunks.push(h,n,b);central.push(d,n);offset+=h.length+n.length+b.length;cs+=d.length+n.length}
 const end=header(22);put(end,0,0x06054b50);put(end,8,Object.keys(files).length,2);put(end,10,Object.keys(files).length,2);put(end,12,cs);put(end,16,offset);
 const total=new Uint8Array(offset+cs+end.length);let i=0;for(const b of [...chunks,...central,end]){total.set(b,i);i+=b.length}return total;
}
const text=(s)=>String(s??'').split(/\r?\n/).map((t,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(t)+'</w:t>').join('');
const p=(s,style='',strong=false,extra='')=>'<w:p>'+(style||extra?'<w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+extra+'</w:pPr>':'')+'<w:r>'+(strong?'<w:rPr><w:b/></w:rPr>':'')+text(s)+'</w:r></w:p>';
const cell=(s,head=false)=>'<w:tc><w:tcPr><w:tcW w:w="'+(head?'2900':'6200')+'" w:type="dxa"/>'+(head?'<w:shd w:fill="EDE8DE"/>':'')+'</w:tcPr>'+p(s,'',head,'<w:spacing w:before="30" w:after="40" w:line="270" w:lineRule="auto"/>')+'</w:tc>';
const table=rows=>'<w:tbl><w:tblPr><w:tblW w:w="9100" w:type="dxa"/><w:tblBorders><w:bottom w:val="single" w:sz="4" w:color="D4CFC4"/><w:insideH w:val="single" w:sz="4" w:color="D4CFC4"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="2900"/><w:gridCol w:w="6200"/></w:tblGrid>'+rows.map(r=>'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cell(r[0],true)+cell(r[1])+'</w:tr>').join('')+'</w:tbl>';
function build(model){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const body=p('白拉克夏 Black shop','Title')+p('網站建置初步需求書','Title')+p(model.meta)+p(model.notice)+model.sections.map(s=>p(s.title,'Heading1',false,s.pageBreak?'<w:pageBreakBefore/>':'')+table(s.rows)).join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1260" w:bottom="1080" w:left="1260"/></w:sectPr>';
 const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="'+ns+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft JhengHei"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="90" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:color w:val="32312F"/><w:sz w:val="38"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="52636F"/></w:rPr></w:style></w:styles>';
 return zip({'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+ns+'"><w:body>'+body+'</w:body></w:document>','word/styles.xml':styles,'word/_rels/document.xml.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'});
}
if(typeof module!=='undefined'&&module.exports)module.exports={build};else root.BLACKSHOP_DOCX={build};
})(typeof window!=='undefined'?window:globalThis);
