'use strict';
const $ = id => document.getElementById(id);
const mobile = matchMedia('(max-width:760px)');
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const tabs = [...document.querySelectorAll('nav button')];
let places = [], visible = [], selected = null, tab = 0;
let overview = true;

// Small vector travel posters. The artwork is decorative, never a map layer.
const posters = {
  'Rameswaram': ['bridge','#72ccde','#ffe6af','#237b94','#094a61'],
  'Kanyakumari': ['sea','#fd9377','#ffdb97','#997090','#493957'],
  'Mysore Palace': ['palace','#7568bb','#ffbea2','#ae5976','#4c3569'],
  'Chamundeshwari Temple': ['tower','#68c5ac','#ffedaa','#4d8868','#145149'],
  'Shri Ram Janmabhoomi Mandir': ['temple','#ffa669','#fff0a2','#cf6530','#773635'],
  'Kashi Vishwanath Temple': ['river','#bc9bdd','#ffdaae','#b05b62','#593b6b'],
  'Omkareshwar Temple': ['river','#68a7de','#fff3c0','#49778c','#253e67'],
  'Taj Mahal': ['dome','#57bdda','#fff1cc','#4893a4','#155174'],
  'Red Fort': ['fort','#85d4ea','#ffdfa3','#c95838','#762e32'],
  'Shri Krishna Janmabhoomi Temple': ['temple','#f395a0','#fff1b9','#bd5170','#7c385d'],
  'Mall Road, Shimla': ['hills','#6798d2','#fff0cc','#467994','#173f54'],
  'Amer Fort': ['fort','#f5a751','#ffedb6','#b75a2e','#7a3420'],
  'Hawa Mahal': ['windows','#73bfdb','#ffecc0','#e97665','#903853']
};
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
function illustration(place) {
  const [kind, sky, sun, mid, dark] = posters[place.name] || posters['Mall Road, Shimla'];
  const arch = (x,y,w,h) => `<path fill="${dark}" d="M${x} ${y}v-${h*.68}q0 -${h*.22} ${w/2} -${h*.32}q${w/2} ${h*.1} ${w/2} ${h*.32}V${y}Z"/>`;
  const dome = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#fff5dc" d="M-26 0Q-40-21 0-47Q40-21 26 0Z"/><path fill="${mid}" opacity=".45" d="M0-47Q28-18 12 0H26Q40-21 0-47"/><path stroke="${dark}" stroke-width="2" d="M0-45v-12"/></g>`;
  const tower = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="${mid}" d="M-32 0L-8-84H8L32 0Z"/>
    ${repeat(6,i=>`<path stroke="#ffe1a1" stroke-width="4" d="M${-32+i*4} ${-i*13-6}h${64-i*8}"/>`)}
    <path fill="${dark}" d="M-2-81v-23l20 7-16 4v12Z"/>${arch(-8,0,16,24)}</g>`;
  let art = '';
  if (kind === 'bridge') {
    art = `<path stroke="${dark}" stroke-width="8" d="M0 118H320${repeat(9,i=>`M${i*40} 118v52`)}"/>
      <path d="M0 114${'l20-24 20 24'.repeat(8)}M0 90H320" stroke="#fff2cc" fill="none" stroke-width="4"/>`;
  } else if (kind === 'sea') {
    art = `<path fill="${dark}" d="M50 152l60-24 72 6 49-9 50 27Z"/>${tower(166,137,.75)}${dome(123,120,.5)}<path fill="#ffe7bf" d="M109 120h28v17h-28z"/>`;
  } else if (kind === 'hills') {
    art = `<path fill="#fff9ef" d="M48 89l55-63 42 55-41-26-8 10-7-8Z"/>
    ${repeat(9,i=>`<g transform="translate(${i*34} ${119+Math.cos(i)*16})"><path fill="${dark}" d="M-12 40 0-26 12 40Z"/><path fill="#fff0c1" d="M9 10h26v25H9z"/><path fill="#db6654" d="M4 10 22-4 40 10Z"/>${arch(18,35,8,14)}</g>`)}`;
  } else if (kind === 'fort' || kind === 'windows') {
    art = repeat(9,i=>{
      const height = kind === 'fort' ? (i%3===1 ? 85:57) : 114-Math.abs(i-4)*14;
      return `<g transform="translate(${25+i*30} ${155-height})"><rect width="31" height="${height}" fill="${mid}"/>
      <path fill="${mid}" d="M0 0Q15-23 30 0"/><path stroke="${sun}" stroke-width="3" d="M0 1h30"/>
      ${repeat(Math.floor(height/24),j=>arch(9,22+j*24,12,17))}</g>`;
    }) + arch(142,155,36,45);
  } else if (kind === 'dome' || kind === 'palace') {
    art = repeat(2,i=>`<g transform="translate(${69+i*182} 0)"><path fill="#fff1d2" d="M-7 152-4 72H4L7 152Z"/>${dome(0,72,.3)}</g>`) +
      `<path fill="#fff2d5" d="M90 150V106H126V86H194V106H230V150Z"/>
      ${dome(160,86,1.12)}${dome(108,106,.53)}${dome(212,106,.53)}
      ${arch(141,150,38,53)}${[96,114,194,212].map(x=>arch(x,150,12,29)).join('')}`;
  } else {
    art = tower(110,147,.58)+tower(206,147,.69)+tower(158,147,kind==='tower'?1.25:1)+
      `<path stroke="${dark}" stroke-width="6" d="M66 150h190M48 157h222"/>`;
  }
  const water = ['sea','bridge','river','dome'].includes(kind);
  return `<svg class="scene" aria-hidden="true" viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice">
    <rect width="320" height="190" fill="${sky}"/>
    ${repeat(28,i=>`<rect y="${i*5}" width="320" height="6" opacity="${i/32}" fill="${sun}"/>`)}
    <circle cx="213" cy="${kind==='sea'?89:57}" r="32" fill="#fff9d8"/>
    <path fill="${mid}" opacity=".45" d="M0 92L34 74 60 86 103 26 162 95 208 82 237 93 290 61 320 86V190H0Z"/>
    <path fill="${dark}" opacity=".55" d="M0 99Q70 88 140 144Q240 87 320 107V190H0Z"/>
    <path fill="${water?mid:dark}" d="M0 ${kind==='bridge'?132:150}H320V190H0Z"/>
    ${art}
    ${water?repeat(9,i=>`<path stroke="#fff6cd" opacity=".6" stroke-width="2" d="M${115+i*13} ${158+i*4}h${90-i*8}"/>`):''}
    <path stroke="${dark}" stroke-width="2" fill="none" d="M70 48q7-3 11 4 4-7 11-4m-6-12q5-2 8 3 4-5 8-3"/>
  </svg>`;
}

function expand(open) {
  $('sheet').classList.toggle('expanded',open);
  $('handle').setAttribute('aria-expanded',open);
  $('handle').setAttribute('aria-label',open?'Collapse places':'Expand places');
}
function groupsBy(list,key) {
  const groups = new Map();
  for(const p of list) {
    if(!groups.has(p[key])) groups.set(p[key],[]);
    groups.get(p[key]).push(p);
  }
  return groups;
}
function renderList() {
  const q = $('query').value.trim().toLowerCase();
  visible = places.filter(p=>[p.name,p.city,p.state,p.notes].some(value=>value.toLowerCase().includes(q)));
  const cities = groupsBy(visible,'city'), states = groupsBy(visible,'state');
  $('stats').textContent = [visible.length+' '+(visible.length===1?'place':'places'),
    cities.size+' '+(cities.size===1?'city':'cities'),states.size+' states & UTs'].join('  ·  ');
  tabs.forEach((button,i)=>button.setAttribute('aria-pressed',i===tab));
  const groups = tab===0 ? visible.map(p=>[p.name,[p]]) : [...(tab===1?cities:states)].sort(([a],[b])=>a.localeCompare(b));
  const list = $('results');
  list.replaceChildren();
  for(const [name,items] of groups) {
    const p = items[0];
    const row = document.createElement('button');
    row.className = 'row';
    row.innerHTML = illustration(p)+'<span></span><svg class="chev"><use href="#arrow"/></svg>';
    const label = row.querySelector('span');
    label.textContent = name;
    const sub = document.createElement('small');
    sub.textContent = tab===0 ? [p.name!==p.city && p.city,p.state].filter(Boolean).join(', ') :
      [tab===1 && p.state,items.length+' '+(items.length===1?'place':'places')].filter(Boolean).join(' · ');
    label.append(sub);
    row.onclick = () => items.length===1 ? openPlace(p) : filterGroup(name);
    row.dataset.ids=items.map(item=>item.id).join(' ');
    list.append(row);
  }
  if(!visible.length) list.innerHTML='<p>No places found. Try another city or state.</p>';
  list.scrollTop=0;
  highlightRows();
}
function filterGroup(name) {
  if(selected) openPlace(selected);
  tab=0;
  $('query').value=name;
  renderList();
  expand(false);
  if(overview) plot(visible);else fit();
}
function highlightRows(scroll=false) {
  for(const row of $('results').children) {
    if(!row.dataset.ids) continue;
    const active=!!selected && row.dataset.ids.split(' ').includes(selected.id);
    row.setAttribute('aria-pressed',active);
    if(active && scroll) row.scrollIntoView({block:'nearest'});
  }
}
function openPlace(p,scroll=false) {
  selected=p===selected ? null : p;
  history.replaceState(null,'',selected?'#'+selected.id:location.href.split('#')[0]);
  highlightRows(scroll);
  if(mobile.matches) expand(false);
  fit();
}
function fromLink() {
  selected=places.find(p=>p.id===location.hash.slice(1)) || null;
  highlightRows(true);
  fit();
}
function fit(list=selected?[selected]:visible, reset=false) {
  if(overview) {
    if(!atlas) return;
    atlas.invalidateSize({pan:false});
    if(reset || !atlas.getCenterInitialized) fitIndia();
    else if(selected && !atlas.getBounds().pad(-.08).contains([selected.lat,selected.lng])) {
      atlas.panTo([selected.lat,selected.lng],{animate:false});
    }
    plot(visible);
    return;
  }
  const frame=$('googleMap');
  const url=new URL('https://www.google.com/maps');
  const focus=list.length===1 ? list[0] : null;
  const bounds=list.length ? list : places;
  const lat=bounds.map(p=>p.lat), lng=bounds.map(p=>p.lng);
  const center=(values)=>(Math.min(...values)+Math.max(...values))/2;
  const zoom=Math.round(Math.log2(Math.max(200,frame.clientHeight-40)*360 /
    (256*Math.max(1,(Math.max(...lat)-Math.min(...lat))*1.15,Math.max(...lng)-Math.min(...lng)))));
  if(focus) url.searchParams.set('q',focus.lat+','+focus.lng);
  url.searchParams.set('ll',bounds.length===places.length ? '23.0,82.5' : center(lat)+','+center(lng));
  url.searchParams.set('z',focus ? 15 : bounds.length===places.length ? Math.max(3,Math.floor(Math.log2(Math.max(190,frame.clientHeight-40)/27))) : Math.min(13,Math.max(3,zoom)));
  url.searchParams.set('gl','IN');
  url.searchParams.set('output','embed');
  // Give each selection a fresh frame so iframe navigation doesn't consume
  // the browser's Back action intended for the place list.
  if(reset || frame.src!==url.href) {
    const next=frame.cloneNode(false);
    next.title='Google Maps · '+(focus?.name || 'India');
    next.src=url.href;
    frame.replaceWith(next);
  }
}
function switchMap(showPins) {
  overview=showPins;
  $('coordinates').hidden=!overview;
  $('map').hidden=overview;
  $('layers').setAttribute('aria-pressed',String(overview));
  $('layers').querySelector('span').textContent=overview?'Google Maps':'All pins';
  $('layers').title=overview?'Explore Google Maps':'Show all pins';
  fit(showPins ? visible : undefined);
}

let atlas, baseTiles, labels, startupTimer, ready=false;
function fitIndia() {
  // Include the full Himalayan region and the southern islands, regardless of visit locations.
  atlas.fitBounds([[5.3,66.5],[38.8,99.5]],{padding:[22,24],animate:false});
  atlas.getCenterInitialized=true;
}
function useTiles(satellite) {
  if(baseTiles) baseTiles.remove();
  if(labels) labels.remove();
  $('imagery').setAttribute('aria-pressed',satellite);
  $('roads').setAttribute('aria-pressed',!satellite);
  const service=satellite?'World_Imagery':'World_Street_Map';
  const layer=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/'+service+'/MapServer/tile/{z}/{y}/{x}',{
    maxZoom:19, maxNativeZoom:18,
    attribution:satellite?'Imagery © Esri, Maxar, Earthstar Geographics':'Map © Esri, HERE, Garmin, USGS, OpenStreetMap contributors'
  });
  baseTiles=layer;
  if(atlas.getCenterInitialized) plot(visible);
  let loaded=false;
  layer.on('tileload',()=>{
    if(layer!==baseTiles) return;
    loaded=ready=true;
    clearTimeout(startupTimer);
    $('loading').hidden=true;
  });
  layer.on('load',()=>{
    if(loaded || layer!==baseTiles || !overview) return;
    if(satellite) useTiles(false);
    else switchMap(false);
  });
  layer.addTo(atlas);
  if(satellite) labels=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{
    maxZoom:19,maxNativeZoom:18,attribution:'Transportation © Esri, HERE, Garmin'
  }).addTo(atlas);
}
async function loadAtlas() {
  startupTimer=setTimeout(()=>{if(!ready && overview) switchMap(false)},12000);
  for(const host of ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/','https://unpkg.com/leaflet@1.9.4/dist/']) {
    try {
      await Promise.all(['css','js'].map(type=>new Promise((resolve,reject)=>{
        const asset=document.createElement(type==='css'?'link':'script');
        if(type==='css'){asset.rel='stylesheet';asset.href=host+'leaflet.css'}
        else asset.src=host+'leaflet.js';
        asset.onload=resolve;asset.onerror=reject;
        document.head.append(asset);
      })));
      break;
    } catch { /* Try the second distribution host. */ }
  }
  if(!window.L) {switchMap(false);return}
  atlas=L.map('terrain',{zoomControl:false,zoomSnap:.1,zoomDelta:.75,minZoom:2,maxZoom:19,
    maxBounds:[[-80,-180],[80,180]],attributionControl:true});
  atlas.attributionControl.setPrefix(false);
  L.control.zoom({position:'topright'}).addTo(atlas);
  atlas.on('move zoom resize',()=>{if(overview)plot(visible)});
  fitIndia();
  $('basemaps').hidden=false;
  $('imagery').onclick=()=>useTiles(true);
  $('roads').onclick=()=>useTiles(false);
  useTiles(true);
  plot(visible);
}
function plot(list) {
  if(!atlas || !overview) return;
  const el=$('markers');
  el.replaceChildren();
  const width=el.clientWidth, height=el.clientHeight, left=0;
  // Keep each stop selectable. A leader connects displaced pins to their true coordinates.
  const size=mobile.matches?28:34;
  const positions=[];
  if($('imagery').getAttribute('aria-pressed')==='true' && atlas.getZoom()<8) {
    const cities=[
      ['Srinagar',34.08,74.8],['Leh',34.15,77.58],['Mumbai',19.08,72.88],
      ['Kolkata',22.57,88.36],['Chennai',13.08,80.27],['Hyderabad',17.39,78.49],
      ['Bhopal',23.26,77.41],['Ahmedabad',23.02,72.57],['Guwahati',26.14,91.74],
      ['INDIA',20.5,80.9],['Arabian Sea',14.6,66.2],['Bay of Bengal',14.6,88.6]
    ];
    const occupied=list.map(p=>atlas.latLngToContainerPoint([p.lat,p.lng]));
    for(const [name,lat,lng] of cities) {
      const point=atlas.latLngToContainerPoint([lat,lng]);
      if(occupied.some(q=>Math.abs(q.x-point.x)<85 && Math.abs(q.y-point.y)<34)) continue;
      const label=document.createElement('span');
      label.className='map-city';
      label.style.left=point.x+'px';label.style.top=point.y+'px';
      label.textContent=name;
      el.append(label);
      occupied.push(point);
    }
  }
  for(const p of list) {
    const {x:ax,y:ay}=atlas.latLngToContainerPoint([p.lat,p.lng]);
    if(ax<0 || ay<0 || ax>width || ay>height) continue;
    let px=ax,py=ay;
    for(let i=0;i<100 && positions.some(q=>Math.hypot(q.x-px,q.y-py)<size+5);i++) {
      const radius=(size+6)*(1+Math.floor(i/12));
      px=ax+Math.cos(i*Math.PI/6)*radius;
      py=ay+Math.sin(i*Math.PI/6)*radius;
    }
    positions.push({x:px,y:py});
    if(px!==ax || py!==ay) {
      const line=document.createElement('i');
      line.className='leader';
      line.style.cssText='left:'+ax+'px;top:'+ay+'px;width:'+Math.hypot(px-ax,py-ay)+'px;transform:rotate('+Math.atan2(py-ay,px-ax)+'rad)';
      el.append(line);
    }
    const pin=document.createElement('button');
    pin.className='pin single'+(selected===p?' selected':'');
    pin.style.left=px+'px'; pin.style.top=py+'px';
    pin.title=p.name;
    pin.setAttribute('aria-label',p.name);
    pin.setAttribute('aria-pressed',selected===p);
    pin.onclick=()=>openPlace(p,true);
    if(p===selected) {
      const label=document.createElement('b');
      label.textContent=p.name;
      label.style.left=Math.min(width+left-px-108,Math.max(108+left-px,0))+'px';
      if(py>height-72) label.className='above';
      pin.append(label);
    }
    el.append(pin);
  }
}

function init(data) {
  places=data.places;
  const landmark=places.find(p=>p.name==='Taj Mahal');
  if(landmark) document.querySelector('.skyline').innerHTML=illustration(landmark);
  renderList();
  fromLink();
  window.addEventListener('hashchange',fromLink);
  setupCards();
  setupTimeline();
  $('fit').onclick=()=>{if(selected) openPlace(selected);$('query').value='';renderList();fit(undefined,true)};
  $('layers').onclick=()=>switchMap(!overview);
  $('query').oninput=()=>{if(selected) openPlace(selected);renderList();fit()};
  $('query').onfocus=()=>{if(mobile.matches)expand(true)};
  $('query').onkeydown=e=>{if(e.key==='Enter'){$('query').blur();expand(false);fit()}};
  tabs.forEach((b,i)=>b.onclick=()=>{tab=i;renderList();if(mobile.matches)expand(true)});
  const handle=$('handle');
  let start=0;
  handle.onpointerdown=e=>{start=e.clientY;handle.setPointerCapture(e.pointerId)};
  handle.onpointerup=e=>{
    if(Math.abs(e.clientY-start)>12) expand(e.clientY<start);
    else expand(!$('sheet').classList.contains('expanded'));
  };
  handle.onclick=e=>{if(e.detail===0) expand(!$('sheet').classList.contains('expanded'))};
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape') {
      if($('sheet').classList.contains('expanded')) expand(false);
      else if(selected && !document.querySelector("dialog[open]")) openPlace(selected);
    }
  });
  new ResizeObserver(()=>{if(overview && atlas) {atlas.invalidateSize();fitIndia()}}).observe($('coordinates'));
  loadAtlas().catch(error=>{console.error(error);switchMap(false)});
}


function setupCards() {
  const canvas=$('postcard'), c=canvas.getContext('2d');
  let file, version=0, current;
  function text(value,x,y,size,color='#fff',weight=600) {
    c.fillStyle=color;
    c.font=weight+' '+size+'px -apple-system, BlinkMacSystemFont, Arial, sans-serif';
    c.fillText(value,x,y);
  }
  async function render(p) {
    const ticket=++version;
    current=p;
    file=null;
    $('cardStatus').textContent='Preparing postcard…';
    $('sendCard').disabled=$('saveCard').disabled=true;
    $('whole').setAttribute('aria-pressed',!p);
    $('one').setAttribute('aria-pressed',!!p);
    try {
      const art=new Image();
      const svg=illustration(p||places.find(item=>item.name==='Taj Mahal'))
        .replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="1283" ');
      art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await art.decode();
      if(ticket!==version) return;
      c.fillStyle='#0c2138';c.fillRect(0,0,1080,1350);
      c.drawImage(art,0,0,1080,642);
      const shade=c.createLinearGradient(0,540,0,650);
      shade.addColorStop(0,'#0c213800');shade.addColorStop(1,'#0c2138');
      c.fillStyle=shade;c.fillRect(0,540,1080,110);
      text(p?[p.city,p.state,'India'].join('  /  '):'T R A V E L   J O U R N A L',70,716,32,'#8ce6db');
      const title=p?.name || 'India';
      let size=p?83:144;
      do {c.font='700 '+size+'px Arial';size--} while(c.measureText(title).width>920);
      text(title,66,864,size,'white',700);
      if(p) {
        c.font='400 42px Arial';
        let line='',y=964;
        for(const word of p.notes.split(' ')) {
          if(c.measureText(line+word).width>910) {
            text(line,70,y,42,'#def1ff',400);
            y+=56;line='';
          }
          line+=word+' ';
        }
        text(line,70,y,42,'#def1ff',400);
        text(p.lat.toFixed(4)+'° N   ·   '+p.lng.toFixed(4)+'° E',70,1160,32,'#8ce6db');
      } else {
        const numbers=[places.length,groupsBy(places,'city').size,groupsBy(places,'state').size];
        numbers.forEach((n,i)=>{
          const x=70+i*310;
          text(n,x,1040,82);
          text(['Places','Cities','States & UTs'][i],x,1103,36,'#b4ccdc',500);
        });
      }
      c.fillStyle='#42617b';c.fillRect(70,1210,940,2);
      text('Rahul Goel',70,1288,38);
      text('therahulgoel.github.io',633,1288,32,'#b4ccdc',400);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob) throw Error('Image export failed');
      if(ticket!==version) return;
      file=new File([blob],(p?.id||'india')+'.png',{type:'image/png'});
      $('saveCard').disabled=$('sendCard').disabled=false;
      $('sendCard').textContent=navigator.canShare?.({files:[file]})?'Share':'Copy image';
      $('cardStatus').textContent='1080 × 1350  ·  PNG';
    } catch { $('cardStatus').textContent='Could not prepare this image. Please try again.'; }
  }
  $('share').onclick=()=>{
    $('one').parentElement.hidden=!selected;
    $('cards').showModal();
    render(selected);
  };
  $('whole').onclick=()=>render(null);
  $('one').onclick=()=>render(selected);
  $('saveCard').onclick=()=>{
    const a=document.createElement('a');
    a.download=file.name;a.href=URL.createObjectURL(file);a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('sendCard').onclick=async()=>{
    try {
      if(navigator.canShare?.({files:[file]})) {
        await navigator.share({title:current?.name||'India',files:[file]});
      } else {
        await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);
        $('cardStatus').textContent='Image copied';
      }
    } catch(e) {
      if(e.name!=='AbortError') $('cardStatus').textContent='Sharing unavailable. Use Save PNG.';
    }
  };
}

function parseVisits(data) {
  const segments=Array.isArray(data)?data:data.semanticSegments||data.timelineObjects||[];
  const visits=[];
  for(const segment of segments) {
    const visit=segment?.visit||segment?.placeVisit;
    if(!visit) continue;
    const place=visit.topCandidate||visit.location||{};
    const coords=place.placeLocation?.latLng||place.placeLocation||place.location?.latLng;
    const pair=typeof coords==='string'?coords.match(/-?\d+(?:\.\d+)?/g):null;
    const lat=pair?Number(pair[0]):place.latitudeE7/1e7;
    const lng=pair?Number(pair[1]):place.longitudeE7/1e7;
    if(!(Math.abs(lat)<=90 && Math.abs(lng)<=180)) continue;
    const date=String(segment.startTime||visit.duration?.startTimestamp||'').slice(0,10);
    visits.push({lat,lng,date,name:place.name||place.address||lat.toFixed(4)+', '+lng.toFixed(4)});
  }
  return visits.sort((a,b)=>b.date.localeCompare(a.date));
}
function setupTimeline() {
  if(location.protocol!=='file:') return;
  const panel=$('historyPanel'), input=$('historyFile'), list=$('visits');
  $('timeline').hidden=false;
  $('timeline').onclick=()=>panel.showModal();
  let generation=0;
  panel.onclose=()=>{generation++;input.value='';list.replaceChildren();$('visitCount').textContent=''};
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file) return;
    const token=++generation;
    list.replaceChildren();
    $('visitCount').textContent='Reading visits…';
    try {
      const data=await file.text();
      if(token!==generation) return;
      const visits=parseVisits(JSON.parse(data));
      $('visitCount').textContent=visits.length?visits.length+' visits · newest first':'No visits found in this export.';
      let offset=0;
      const more=document.createElement('button');
      more.textContent='Show more';
      more.onclick=()=>{
        more.remove();
        for(const v of visits.slice(offset,offset+50)) {
          const link=document.createElement('a');
          link.href='https://www.google.com/maps/search/?api=1&query='+v.lat+','+v.lng;
          link.rel='noopener noreferrer';link.target='_blank';
          link.textContent=[v.date,v.name].filter(Boolean).join(' · ')+' ↗';
          list.append(link);
        }
        offset+=50;
        if(offset<visits.length) list.append(more);
      };
      more.onclick();
    } catch { $('visitCount').textContent='Select a valid Google Maps Timeline JSON export.'; }
  };
}
init(JSON.parse($('placesData').textContent));
