(function(){
  "use strict";

  var ALIASES={name:["name","associatename","employeename","fullname","resourcename","empname"],roleexp:["rolewithexperience","roleexperience","rolewithexp","roleexp","designationwithexperience","roledesignationexperience"],role:["designation","role","title","jobtitle","position","grade","band"],experience:["experience","yearsofexperience","totalexperience","exp","years","expyears","yoe"],contact:["contactdetails","contactdetail","contact","contactinfo","contactinformation"],email:["email","emailid","mail","emailaddress","officialemail"],location:["location","baselocation","city","currentlocation","worklocation"],phone:["phone","mobile","phonenumber","mobilenumber","contactnumber","cell"],skills:["keyskillsexpertise","keyskillsandexpertise","keyskills","skillsexpertise","skillsandexpertise","skills","skillset","primaryskills","expertise","technicalskills","techstack"],client:["client","recentprojectclient","projectclient","customer","account","lastclient"],duration:["duration","projectduration","recentprojectduration","period","projectperiod"],project:["project","projectname","recentproject","engagement","releasedfrom"]};
  var PANEL_FIELDS=[{label:"Name",keys:["name"]},{label:"Role with Experience",keys:["roleexp","role","experience"]},{label:"Contact details",keys:["contact","email","location","phone"]},{label:"Key Skills & Expertise",keys:["skills"]},{label:"Recent Project",keys:["client","duration","project"],optional:true}];

  var ASSOCIATES=[],COLMAP={},HEADERS=[];
  var els={board:document.getElementById("board"),search:document.getElementById("search"),count:document.getElementById("count"),file:document.getElementById("file"),exportBtn:document.getElementById("exportBtn"),imageBtn:document.getElementById("imageBtn"),pdfBtn:document.getElementById("pdfBtn")};

  function normKey(s){return String(s==null?"":s).toLowerCase().replace(/[^a-z0-9]/g,"");}
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
  function trimv(s){return String(s==null?"":s).trim();}

  function buildColMap(headers){
    var map={};
    var norm=headers.map(function(h,i){return{i:i,n:normKey(h)};});
    Object.keys(ALIASES).forEach(function(field){
      var aliases=ALIASES[field];
      for(var a=0;a<aliases.length;a++){
        var hit=null;
        for(var k=0;k<norm.length;k++){if(norm[k].n===aliases[a]){hit=norm[k];break;}}
        if(hit){map[field]=hit.i;break;}
      }
    });
    return map;
  }

  function get(row,field){var i=COLMAP[field];if(i===undefined)return"";return trimv(row[i]);}

  function fmtExperience(raw){raw=trimv(raw);if(!raw)return"";if(/year|yr/i.test(raw))return raw;if(/^\d+(\.\d+)?\+?$/.test(raw))return raw+" Years Experience";return raw;}

  function splitSkills(raw){
    raw=String(raw==null?"":raw);
    var parts=raw.split(/\r?\n/).map(trimv).filter(Boolean);
    if(parts.length<=1){if(raw.indexOf(";")>-1)parts=raw.split(";").map(trimv).filter(Boolean);else if(raw.indexOf(",")>-1)parts=raw.split(",").map(trimv).filter(Boolean);else parts=raw.trim()?[raw.trim()]:[];}
    return parts;
  }

  var ICON_CONTACT='<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
  var ICON_SKILLS='<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
  var ICON_PROJECT='<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>';
  var ICON_USERS='<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
  var ICON_DL='<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>';

  function cardHTML(row){
    var name=get(row,"name")||"Unnamed associate";
    var sub=esc(get(row,"roleexp"));
    if(!sub){var role=esc(get(row,"role"));var exp=esc(fmtExperience(get(row,"experience")));sub=[role,exp].filter(Boolean).join("&nbsp;&nbsp;|&nbsp;&nbsp;");}
    var contactHTML="";
    var contactBlob=get(row,"contact");
    if(contactBlob){contactHTML=contactBlob.split(/\r?\n/).map(trimv).filter(Boolean).map(function(l){return'<div class="line">'+esc(l)+'</div>';}).join("");}
    else{var email=get(row,"email"),loc=get(row,"location"),phone=get(row,"phone");if(email)contactHTML+='<div class="line"><span class="k">Email:</span> '+esc(email)+'</div>';if(loc)contactHTML+='<div class="line"><span class="k">Location:</span> '+esc(loc)+'</div>';if(phone)contactHTML+='<div class="line"><span class="k">Phone:</span> '+esc(phone)+'</div>';}
    var skillsRaw=(COLMAP.skills===undefined)?"":row[COLMAP.skills];
    var skillsHTML=splitSkills(skillsRaw).map(function(s){return'<li>'+esc(s)+'</li>';}).join("");
    var client=get(row,"client"),dur=get(row,"duration"),proj=get(row,"project");
    var projHTML="";
    if(client)projHTML+='<div class="line"><span class="k">Client:</span> '+esc(client)+'</div>';
    if(proj)projHTML+='<div class="line"><span class="k">Last Project:</span> '+esc(proj)+'</div>';
    if(dur)projHTML+='<div class="line"><span class="k">Duration:</span> '+esc(dur)+'</div>';
    var body="";
    if(contactHTML)body+='<div class="sec"><div class="sec-head">'+ICON_CONTACT+'<h3>Contact Details</h3></div>'+contactHTML+'</div>';
    if(skillsHTML)body+='<div class="sec"><div class="sec-head">'+ICON_SKILLS+'<h3>Key Skills &amp; Expertise</h3></div><ul class="skills">'+skillsHTML+'</ul></div>';
    if(projHTML)body+='<div class="sec"><div class="sec-head">'+ICON_PROJECT+'<h3>Recent Project</h3></div>'+projHTML+'</div>';
    return'<div class="card"><div class="card-head"><button type="button" class="card-dl" title="Download this card as image" aria-label="Download this card as image">'+ICON_DL+'</button><div class="name-row">'+ICON_USERS+'<div class="name">'+esc(name)+'</div></div>'+(sub?'<div class="role">'+sub+'</div>':'')+'</div><div class="card-body">'+(body||'<div class="line k">No details available.</div>')+'</div></div>';
  }

  function searchText(row){return["name","roleexp","role","experience","contact","email","location","phone","skills","client","duration","project"].map(function(f){return get(row,f);}).join(" ").toLowerCase();}

  function detectPanelHTML(){
    var rows="";
    PANEL_FIELDS.forEach(function(f){
      var matched=[];
      f.keys.forEach(function(k){if(COLMAP[k]!==undefined)matched.push(HEADERS[COLMAP[k]]);});
      var val;
      if(matched.length)val='<span class="v">'+esc(matched.join(", "))+'</span>';
      else if(f.optional)val='<span class="miss">not in sheet — section hidden</span>';
      else val='<span class="miss">— not found</span>';
      rows+='<div class="row"><span class="f">'+esc(f.label)+'</span>'+val+'</div>';
    });
    return'<details class="detect"><summary><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>How your columns were matched</summary><div class="panel">'+rows+'</div></details>';
  }

  function currentList(){var q=trimv(els.search.value).toLowerCase();return q?ASSOCIATES.filter(function(r){return searchText(r).indexOf(q)>-1;}):ASSOCIATES;}

  function render(){
    if(!ASSOCIATES.length){els.count.textContent="";return;}
    var q=trimv(els.search.value).toLowerCase();
    var list=currentList();
    els.count.innerHTML=q?'Showing <b>'+list.length+'</b> of '+ASSOCIATES.length:'<b>'+ASSOCIATES.length+'</b> '+(ASSOCIATES.length===1?'associate on bench':'associates on bench');
    if(!list.length){els.board.innerHTML=detectPanelHTML()+'<div class="empty"><div class="ico">'+ICON_USERS+'</div><h2>No matches</h2><p>No one on the bench matches “'+esc(q)+'”. Try a different name, skill, location, or designation.</p></div>';return;}
    els.board.innerHTML=detectPanelHTML()+list.slice(0,8).map(cardHTML).join("");
  }

  function exportExcel(){
    var list=currentList();
    if(!list.length)return;
    var aoa=[HEADERS].concat(list.map(function(r){return HEADERS.map(function(h,i){return(r[i]===undefined||r[i]===null)?"":r[i];});}));
    var ws=XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"]=HEADERS.map(function(){return{wch:30};});
    var wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,"Bench");
    XLSX.writeFile(wb,"Talent_on_Bench.xlsx");
  }

  function downloadCanvas(canvas,filename){
    var a=document.createElement("a");
    a.href=canvas.toDataURL("image/png");
    a.download=filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function safeName(s,fallback){s=trimv(s);if(!s)return fallback;return s.replace(/[\\/:*?"<>|]+/g,"_").replace(/\s+/g," ").slice(0,80);}

  function ignoreDl(el){return !!(el&&el.classList&&el.classList.contains("card-dl"));}

  function captureBoard(){
    if(typeof html2canvas==="undefined"){alert("Image library not loaded. Please check your internet connection and reload.");return;}
    var cards=els.board.querySelectorAll(".card");
    if(!cards.length)return;
    var detect=els.board.querySelector(".detect");
    var prevDisplay=detect?detect.style.display:null;
    if(detect)detect.style.display="none";
    els.imageBtn.disabled=true;
    html2canvas(els.board,{scale:2,backgroundColor:"#ECEEF1",useCORS:true,ignoreElements:ignoreDl}).then(function(canvas){
      downloadCanvas(canvas,"Talent_on_Bench.png");
    }).catch(function(){alert("Sorry, the image couldn’t be generated.");}).then(function(){
      if(detect)detect.style.display=prevDisplay;
      els.imageBtn.disabled=false;
    });
  }

  function captureBoardAsPDF(){
    if(typeof html2canvas==="undefined"){alert("Image library not loaded. Please check your internet connection and reload.");return;}
    if(typeof window.jspdf==="undefined"){alert("PDF library not loaded. Please check your internet connection and reload.");return;}
    var cards=els.board.querySelectorAll(".card");
    if(!cards.length)return;
    var detect=els.board.querySelector(".detect");
    var prevDisplay=detect?detect.style.display:null;
    if(detect)detect.style.display="none";
    els.pdfBtn.disabled=true;
    html2canvas(els.board,{scale:2,backgroundColor:"#ECEEF1",useCORS:true,ignoreElements:ignoreDl}).then(function(canvas){
      var jsPDF=window.jspdf.jsPDF;
      var pdf=new jsPDF({orientation:"p",unit:"pt",format:"a4"});
      var pageW=pdf.internal.pageSize.getWidth();
      var pageH=pdf.internal.pageSize.getHeight();
      var imgData=canvas.toDataURL("image/png");
      var renderW=pageW;
      var renderH=canvas.height*renderW/canvas.width;
      var heightLeft=renderH;
      var position=0;
      pdf.addImage(imgData,"PNG",0,position,renderW,renderH);
      heightLeft-=pageH;
      while(heightLeft>0){
        position=heightLeft-renderH;
        pdf.addPage();
        pdf.addImage(imgData,"PNG",0,position,renderW,renderH);
        heightLeft-=pageH;
      }
      pdf.save("Talent_on_Bench.pdf");
    }).catch(function(){alert("Sorry, the PDF couldn’t be generated.");}).then(function(){
      if(detect)detect.style.display=prevDisplay;
      els.pdfBtn.disabled=false;
    });
  }

  function captureCard(card){
    if(typeof html2canvas==="undefined"){alert("Image library not loaded. Please check your internet connection and reload.");return;}
    if(!card)return;
    var body=card.querySelector(".card-body");
    var prevCardH=card.style.height,prevBodyH=body?body.style.height:null,prevBodyO=body?body.style.overflow:null;
    card.style.height="auto";
    if(body){body.style.height="auto";body.style.overflow="visible";}
    var nameEl=card.querySelector(".name");
    var cards=els.board.querySelectorAll(".card");
    var idx=Array.prototype.indexOf.call(cards,card);
    var fname=safeName(nameEl?nameEl.textContent:"","card-"+(idx+1))+".png";
    html2canvas(card,{scale:2,backgroundColor:"#ECEEF1",useCORS:true,ignoreElements:ignoreDl}).then(function(canvas){
      downloadCanvas(canvas,fname);
    }).catch(function(){alert("Sorry, the image couldn’t be generated.");}).then(function(){
      card.style.height=prevCardH;
      if(body){body.style.height=prevBodyH;body.style.overflow=prevBodyO;}
    });
  }

  function showError(title,msg){
    ASSOCIATES=[];
    els.search.disabled=true;
    els.exportBtn.disabled=true;
    els.imageBtn.disabled=true;
    els.pdfBtn.disabled=true;
    els.count.textContent="";
    els.board.innerHTML='<div class="empty error"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg></div><h2>'+esc(title)+'</h2><p>'+esc(msg)+'</p></div>';
  }

  function loadWorkbook(arrayBuffer){
    var wb=XLSX.read(arrayBuffer,{type:"array"});
    var ws=wb.Sheets[wb.SheetNames[0]];
    if(!ws){showError("Couldn’t read the sheet","The file has no readable worksheet. Try re-saving it as .xlsx or .csv.");return;}
    var rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:"",blankrows:false});
    if(!rows.length){showError("The sheet is empty","No rows were found. Add your bench associates and upload again.");return;}
    HEADERS=rows[0].map(function(h){return trimv(h);});
    COLMAP=buildColMap(HEADERS);
    if(COLMAP.name===undefined){showError("Couldn’t find a Name column","Make sure your sheet has a Name column, then upload again.");return;}
    var dataRows=rows.slice(1).filter(function(r){return r.some(function(c){return trimv(c)!=="";});});
    ASSOCIATES=dataRows;
    if(!ASSOCIATES.length){showError("No associates found","The header row is there, but there are no data rows below it.");return;}
    els.search.disabled=false;
    els.exportBtn.disabled=false;
    els.imageBtn.disabled=false;
    els.pdfBtn.disabled=false;
    els.search.value="";
    render();
  }

  els.file.addEventListener("change",function(e){
    var f=e.target.files&&e.target.files[0];
    if(!f)return;
    var reader=new FileReader();
    reader.onload=function(ev){try{loadWorkbook(new Uint8Array(ev.target.result));}catch(err){showError("Couldn’t open that file","Make sure it’s a valid Excel (.xlsx/.xls) or CSV file, then try again.");}};
    reader.onerror=function(){showError("Couldn’t read the file","Something went wrong reading the file. Try again.");};
    reader.readAsArrayBuffer(f);
    e.target.value="";
  });

  els.search.addEventListener("input",render);
  els.exportBtn.addEventListener("click",exportExcel);
  els.imageBtn.addEventListener("click",captureBoard);
  els.pdfBtn.addEventListener("click",captureBoardAsPDF);
  els.board.addEventListener("click",function(e){
    var btn=e.target.closest&&e.target.closest(".card-dl");
    if(!btn)return;
    var card=btn.closest(".card");
    if(card)captureCard(card);
  });
})();
