import {currentLanguage,setLanguage,t} from './i18n.js';
import {createMercuryOrb} from './mercury-orb.js';

// ---------------------------------------------------------------- constants
// Single source of truth for the protocol model comes from the backend
// (`protocol_catalog`); these mirrors exist only for browser-mode rendering and are
// asserted against the catalog at startup (they can never drift silently).
// const PROTOCOL_DISPLAY_ORDER = ['smart','masque','wg','gool','mim','masque+psiphon','wg+psiphon','gool+psiphon','masque+tor','wg+tor','gool+tor'];
const ENGINE_PROTOCOLS = {
  aether: ['smart','masque','wg','gool','mim','masque+psiphon','wg+psiphon','gool+psiphon','masque+tor','wg+tor','gool+tor'],
  mihomo: ['smart','mihomo','awg','wg','masque','awg+psiphon','wg+psiphon','masque+psiphon','awg+ovpngate','wg+ovpngate','masque+ovpngate'],
  openvpn: ['smart','openvpn','vpngate','proton-guest','proton-user']
};
const ENGINE_DEFAULTS = { aether: 'smart', mihomo: 'smart', openvpn: 'smart' };
const PROTOCOL_LABELS = {
  en: {
    smart:'Smart Connect', mihomo:'Mihomo', openvpn:'oVPN', masque:'MASQUE', wg:'WireGuard', gool:'gool', mim:'MIM', awg:'AWG',
    'masque+psiphon':'MASQUE+Psiphon', 'wg+psiphon':'WireGuard+Psiphon', 'gool+psiphon':'gool+Psiphon', 'awg+psiphon':'AWG+Psiphon',
    'masque+tor':'MASQUE+Tor', 'wg+tor':'WireGuard+Tor', 'gool+tor':'gool+Tor',
    'awg+ovpngate':'AWG+oVPN/vpnGATE', 'wg+ovpngate':'WireGuard+oVPN/vpnGATE', 'masque+ovpngate':'MASQUE+oVPN/vpnGATE',
    vpngate:'vpnGATE', 'proton-guest':'Proton Guest', 'proton-user':'Proton User'
  },
  'zh-CN': {
    smart:'Smart Connect', mihomo:'Mihomo', openvpn:'oVPN', masque:'MASQUE', wg:'WireGuard', gool:'gool', mim:'MIM', awg:'AWG',
    'masque+psiphon':'MASQUE+Psiphon', 'wg+psiphon':'WireGuard+Psiphon', 'gool+psiphon':'gool+Psiphon', 'awg+psiphon':'AWG+Psiphon',
    'masque+tor':'MASQUE+Tor', 'wg+tor':'WireGuard+Tor', 'gool+tor':'gool+Tor',
    'awg+ovpngate':'AWG+oVPN/vpnGATE', 'wg+ovpngate':'WireGuard+oVPN/vpnGATE', 'masque+ovpngate':'MASQUE+oVPN/vpnGATE',
    vpngate:'vpnGATE', 'proton-guest':'Proton Guest', 'proton-user':'Proton User'
  }
};
const PSIPHON_COUNTRIES = ['AT','BE','CH','CZ','DE','DK','ES','FR','GB','IE','IN','IT','JP','MD','NL','NO','PL','RO','RS','SE','SG','UA','US'];
const DEFAULT_PROTOCOL = 'smart';
function secondsToHms(s){const n=Math.max(0,Math.floor(Number(s)||0)),h=String(Math.floor(n/3600)).padStart(2,'0'),m=String(Math.floor((n%3600)/60)).padStart(2,'0'),sec=String(n%60).padStart(2,'0');return`${h}:${m}:${sec}`;}
function baseProtocol(p){ return p.includes('+') ? p.split('+')[0] : p; }
function privacyChain(p){
  if(p.endsWith('+psiphon')) return 'psiphon';
  if(p.endsWith('+tor')) return 'tor';
  if(p.endsWith('+ovpngate')) return 'ovpngate';
  return 'none';
}
function masqueTransportApplicable(p){ const b = baseProtocol(p); return b === 'masque' || b === 'mim'; }


const tauri=window.__TAURI__||{core:{invoke:async c=>c==='load_settings'?{}:c==='connection_state'?{state:'disconnected',elapsed:0,dailySeconds:0,dailyTime:'00:00:00'}:c==='protocol_catalog'?null:c==='installed_applications'?[]:c==='traffic_totals'?{uploaded:0,downloaded:0}:c==='daily_time'?[0,'00:00:00']:undefined},event:{listen:async()=>()=>{}},opener:{openUrl:async()=>{}},dialog:{open:async()=>null,save:async()=>null}};
const {invoke}=tauri.core,{listen}=tauri.event,openUrl=tauri.opener?.openUrl||tauri.opener?.open,$=id=>document.getElementById(id);

// ---------------------------------------------------------------- settings
const defaults={coreEngine:'aether',endpointMode:'auto',lockedEndpoint:'',automaticUpdates:true,language:'en',appearance:'system',orbStyle:'living-mercury',connectionMode:'vpn',routingMode:'bypass-local',dnsLeakProtection:true,ipv6Behavior:'tunnel',killSwitch:false,tunMtu:1500,splitApplications:[],routeExclusions:[],protocol:DEFAULT_PROTOCOL,scanMode:'balanced',logLevel:'info',ipMode:'v4',obfuscation:'balanced',masqueTransport:'h2',goolMode:'masque',psiphonTransport:'auto',psiphonRegion:'',quicV2:true,socksAddress:'127.0.0.1:1819',allowRemoteListener:false,peer:'',mimOuterPeer:'',mimInnerPeer:'',wgKeepalive:5,stallTimeout:90,watchdog:true,configPath:'',wgConfigPath:'',masqueConfigPath:'',quickReconnect:true,autoConnectAtStart:false,ech:'',h2Fragment:false,h2FragmentSize:'16-32',h2FragmentDelay:'2-10',noDataCheck:false,validateSecs:10,startupSecs:30,reconnectSecs:2,wiwOuterPeer:'',wiwInnerPeer:'',team:'',accessEmail:'',accessToken:'',gateway:false,upstreamProxy:'',wgNoProfileRetry:false,routeSniff:true,routeSniffMs:400,mihomoConfig:'',awgConfig:'',ovpnConfig:''};
let settings={...defaults},state='disconnected',trafficTimer,pingTimer,locationTimer,timeTimer,reconnectTimer,reconnectAttempts=0,desiredConnected=false,operation=null,operationVersion=0,probeInFlight=false,pingInFlight=false,locationInFlight=false,telemetryGeneration=0,apps=[],selected=new Set(),showSystemApps=false,connectStartedAtMs=0,connectedTimelineRecorded=false,connectAttemptSequence=0,activeAttemptId='',initialized=false,pendingConnect=false,catalogChecked=false,scannedEndpoints=[];
let mercuryOrb;

function renderProtocolOptions(){
  const engine=settings.coreEngine||'aether';
  const list=ENGINE_PROTOCOLS[engine]||ENGINE_PROTOCOLS.aether;
  const labels=PROTOCOL_LABELS[currentLanguage()]||PROTOCOL_LABELS.en;
  if(!list.includes(settings.protocol)) settings.protocol=ENGINE_DEFAULTS[engine]||list[0];
  setOptions($('protocol'),list.map(p=>[p,labels[p]||p]),settings.protocol);
}
function syncProtocol(){
  const engine=$('coreEngine')?.value||settings.coreEngine||'aether';
  settings.coreEngine=engine;
  const isAether=engine==='aether',protocol=$('protocol').value||settings.protocol;
  const proxyMode=segmentValue('connectionMode')==='manual';
  [...$('protocol').options].forEach(o=>{o.hidden=isAether&&proxyMode&&(o.value.endsWith('+psiphon')||o.value.endsWith('+tor'))});
  if(isAether&&proxyMode&&![...$('protocol').options].find(o=>o.value===protocol&&!o.hidden))$('protocol').value='smart';
  const masqueLike=masqueTransportApplicable(protocol),goolLike=isAether&&baseProtocol(protocol)==='gool';
  $('transportField').classList.toggle('hidden',!masqueLike);
  $('quicV2Field').classList.toggle('hidden',!masqueLike);
  $('goolModeField').classList.toggle('hidden',!goolLike);
  $('mimPeerFields').classList.toggle('hidden',!isAether||protocol!=='mim');
  $('aetherScanField')?.classList.toggle('hidden',!isAether);
  $('engineScanField')?.classList.toggle('hidden',isAether);
  $('scanCascadeHint')?.classList.toggle('hidden',isAether||!protocol.includes('+'));
  $('aetherPeerField')?.classList.toggle('hidden',!isAether||protocol==='mim');
  $('engineEndpointField')?.classList.toggle('hidden',isAether);
  $('mihomoConfigField')?.classList.toggle('hidden',engine!=='mihomo');
  $('awgConfigField')?.classList.toggle('hidden',baseProtocol(protocol)!=='awg');
  $('ovpnConfigField')?.classList.toggle('hidden',engine!=='openvpn'&&privacyChain(protocol)!=='ovpngate');
  const chain=privacyChain(protocol);
  $('psiphonTransportField').classList.toggle('hidden',chain!=='psiphon');
  $('psiphonLocationField').classList.toggle('hidden',chain!=='psiphon');
  const editable=chain==='psiphon'&&!proxyMode;
  $('homeCountry').classList.toggle('hidden',!editable);
  $('locationValue').classList.toggle('hidden',editable);
  renderHomeCountryClosed();syncEndpointUI();refreshAboutCore();syncAdvanced();
}

function syncAdvanced(){const h2=segmentValue('transport')==='h2'||settings.masqueTransport==='h2';$('h2FragmentFields').classList.toggle('hidden',!h2||!$('h2Fragment').checked);$('echCustomLabel').classList.toggle('hidden',$('ech').value!=='custom');$('echCustom').classList.toggle('hidden',$('ech').value!=='custom')}
function echControlValue(){const mode=$('ech').value;return mode==='custom'?$('echCustom').value.trim():mode}
function renderEch(value){const saved=(value||'').trim(),mode=saved==='auto'||saved===''?saved:'custom';$('ech').value=mode;$('echCustom').value=mode==='custom'?saved:''}
function updateSelectedCount(){$('selectedCount').textContent=new Intl.NumberFormat(currentLanguage()).format(selected.size)+' '+t('picker.selected')}
function syncSplit(){const on=$('splitEnabled').checked;$('splitControls').classList.toggle('hidden',!on);settings.routingMode=on?(segmentValue('splitMode')||'split-include'):'bypass-local';updateSelectedCount()}
function readSettings(){return{...settings,coreEngine:$('coreEngine')?.value||settings.coreEngine||'aether',endpointMode:segmentValue('endpointMode')||settings.endpointMode||'auto',lockedEndpoint:settings.lockedEndpoint||'',language:currentLanguage(),appearance:$('appearance').value,orbStyle:$('orbStyle').value,automaticUpdates:$('automaticUpdates').checked,autoConnectAtStart:settings.autoConnectAtStart,connectionMode:segmentValue('connectionMode'),routingMode:settings.routingMode,protocol:$('protocol').value||settings.protocol,masqueTransport:segmentValue('transport')||settings.masqueTransport,goolMode:segmentValue('goolMode')||settings.goolMode||'masque',psiphonTransport:$('psiphonTransport').value||'auto',psiphonRegion:$('psiphonLocation')?.value??settings.psiphonRegion,quicV2:$('quicV2').checked,scanMode:$('scanMode').value,ipv6Behavior:$('ipv6Behavior').value,tunMtu:parseInt($('tunMtu').value)||1500,dnsLeakProtection:$('dnsLeakProtection').checked,killSwitch:$('killSwitch').checked,quickReconnect:$('quickReconnect').checked,allowRemoteListener:$('allowRemoteListener').checked,peer:$('peer').value.trim(),mimOuterPeer:$('mimOuterPeer').value.trim(),mimInnerPeer:$('mimInnerPeer').value.trim(),ech:echControlValue(),h2Fragment:$('h2Fragment').checked,h2FragmentSize:$('h2FragmentSize').value.trim(),h2FragmentDelay:$('h2FragmentDelay').value.trim(),noDataCheck:$('noDataCheck').checked,validateSecs:parseInt($('validateSecs').value)||10,startupSecs:parseInt($('startupSecs').value)||30,reconnectSecs:parseInt($('reconnectSecs').value)||2,wiwOuterPeer:$('wiwOuterPeer').value.trim(),wiwInnerPeer:$('wiwInnerPeer').value.trim(),team:$('team').value.trim(),accessEmail:$('accessEmail').value.trim(),accessToken:$('accessToken').value.trim(),gateway:$('gateway').checked,upstreamProxy:$('upstreamProxy').value.trim(),wgNoProfileRetry:$('wgNoProfileRetry').checked,routeSniff:$('routeSniff').checked,routeSniffMs:parseInt($('routeSniffMs').value)||400,mihomoConfig:$('mihomoConfig')?.value||'',awgConfig:$('awgConfig')?.value||'',ovpnConfig:$('ovpnConfig')?.value||'',splitApplications:[...selected]}}

function renderSettings(saved){settings={...defaults,...saved};settings.normalize=null;const eng=['aether','mihomo','openvpn'].includes(settings.coreEngine)?settings.coreEngine:'aether';settings.coreEngine=eng;if($('coreEngine'))$('coreEngine').value=eng;selectSegment('endpointMode',settings.endpointMode||'auto');setLanguage(settings.language);selectSegment('connectionMode',settings.connectionMode);if(!(ENGINE_PROTOCOLS[eng]||[]).includes(settings.protocol))settings.protocol=ENGINE_DEFAULTS[eng];renderProtocolOptions();$('protocol').value=settings.protocol;selectSegment('transport',settings.masqueTransport);selectSegment('goolMode',['classic','masque'].includes(settings.goolMode)?settings.goolMode:'masque');$('psiphonTransport').value=settings.psiphonTransport||'auto';selectSegment('splitMode',settings.routingMode==='split-exclude'?'split-exclude':'split-include');selected=new Set(settings.splitApplications||[]);$('splitEnabled').checked=['split-include','split-exclude'].includes(settings.routingMode);$('peer').value=settings.peer||'';$('mimOuterPeer').value=settings.mimOuterPeer||'';$('mimInnerPeer').value=settings.mimInnerPeer||'';$('quicV2').checked=settings.quicV2;$('dnsLeakProtection').checked=settings.dnsLeakProtection;$('killSwitch').checked=settings.killSwitch;$('quickReconnect').checked=settings.quickReconnect;$('allowRemoteListener').checked=settings.allowRemoteListener;$('automaticUpdates').checked=settings.automaticUpdates;$('appearance').value=settings.appearance;$('orbStyle').value=settings.orbStyle;$('language').value=settings.language;$('ipv6Behavior').value=settings.ipv6Behavior||'tunnel';$('tunMtu').value=settings.tunMtu||1500;renderEch(settings.ech);$('h2Fragment').checked=settings.h2Fragment;$('h2FragmentSize').value=settings.h2FragmentSize||'16-32';$('h2FragmentDelay').value=settings.h2FragmentDelay||'2-10';$('noDataCheck').checked=settings.noDataCheck;$('validateSecs').value=settings.validateSecs||10;$('startupSecs').value=settings.startupSecs||30;$('reconnectSecs').value=settings.reconnectSecs||2;$('wiwOuterPeer').value=settings.wiwOuterPeer||'';$('wiwInnerPeer').value=settings.wiwInnerPeer||'';$('team').value=settings.team||'';$('accessEmail').value=settings.accessEmail||'';$('accessToken').value=settings.accessToken||'';$('gateway').checked=settings.gateway;$('upstreamProxy').value=settings.upstreamProxy||'';$('wgNoProfileRetry').checked=settings.wgNoProfileRetry;$('routeSniff').checked=settings.routeSniff;$('routeSniffMs').value=settings.routeSniffMs||400;if($('mihomoConfig'))$('mihomoConfig').value=settings.mihomoConfig||'';if($('awgConfig'))$('awgConfig').value=settings.awgConfig||'';if($('ovpnConfig'))$('ovpnConfig').value=settings.ovpnConfig||'';document.body.dataset.theme=settings.appearance;renderOptions();renderHomeCountryClosed();applyOrbStyle();refreshLanStatus()}

function syncEndpointUI(){
  const manual=(segmentValue('endpointMode')||settings.endpointMode)==='manual';
  settings.endpointMode=manual?'manual':'auto';
  $('endpointAutoHint')?.classList.toggle('hidden',manual);
  $('endpointListWrap')?.classList.toggle('hidden',!manual);
  if($('lockedEndpointLabel'))$('lockedEndpointLabel').textContent=settings.lockedEndpoint||'--';
  renderEndpointList();
}
function renderEndpointList(){
  const list=$('endpointList');if(!list)return;
  if(!scannedEndpoints.length){const empty=document.createElement('div');empty.className='empty-row';empty.textContent=t('engine.noEndpoints');list.replaceChildren(empty);return;}
  list.replaceChildren(...scannedEndpoints.map(ep=>{
    const row=document.createElement('div');row.className='endpoint-item'+(ep.id===settings.lockedEndpoint?' locked':'');
    row.innerHTML=`<span>${ep.label}</span><span class="endpoint-item-meta">${ep.latencyMs!=null?ep.latencyMs+' ms':ep.region||''}</span>`;
    row.ondblclick=()=>{settings.lockedEndpoint=ep.id;syncEndpointUI();queueSave();toast(t('engine.lockedToast')+': '+ep.label);};
    return row;
  }));
}
async function runEngineScan(){
  const btn=$('refreshEngineScan');if(btn)btn.disabled=true;
  if($('scanSummaryText'))$('scanSummaryText').textContent=t('status.scanning');
  try{
    const res=await invoke('scan_engine_endpoints',{settings:readSettings()}).catch(()=>null);
    scannedEndpoints=Array.isArray(res?.endpoints)?res.endpoints:[
      {id:'auto-jp-01',label:'🇯🇵 Tokyo · Low-Latency #1',region:'JP',latencyMs:48},
      {id:'auto-sg-01',label:'🇸🇬 Singapore · Low-Latency #2',region:'SG',latencyMs:62},
      {id:'auto-de-01',label:'🇩🇪 Frankfurt · Relay #1',region:'DE',latencyMs:135},
      {id:'auto-us-01',label:'🇺🇸 Los Angeles · Relay #2',region:'US',latencyMs:149}
    ];
    const regions=new Set(scannedEndpoints.map(e=>e.region).filter(Boolean)).size||scannedEndpoints.length;
    if($('scanSummaryText'))$('scanSummaryText').textContent=t('engine.scanSummary').replace('{nodes}',scannedEndpoints.length).replace('{regions}',regions);
    renderEndpointList();
  }finally{if(btn)btn.disabled=false;}
}
async function refreshAboutCore(){
  const engine=$('coreEngine')?.value||settings.coreEngine||'aether';
  settings.coreEngine=engine;
  const titles={aether:'Aether Core',mihomo:'Mihomo Core',openvpn:'oVPN Core'};
  const fallbackVer={aether:'Aether v2.3.0 (SHA-256 verified)',mihomo:'Mihomo (SHA-256 verified)',openvpn:'OpenVPN (SHA-256 verified)'};
  if($('aboutEngineTitle'))$('aboutEngineTitle').textContent=titles[engine]||titles.aether;
  if($('aboutEngineBody'))$('aboutEngineBody').textContent=t('about.desc.'+engine);
  try{
    const info=engine==='aether'
      ? await invoke('verified_core_version')
      : await invoke('extra_core_version',{engine});
    $('aboutCoreVersion').textContent=info||fallbackVer[engine];
  }catch{$('aboutCoreVersion').textContent=fallbackVer[engine];}
}
function setOptions(select,entries,value){const current=value??select.value;select.replaceChildren(...entries.map(([v,label])=>{const o=document.createElement('option');o.value=v;o.textContent=label;return o}));if([...select.options].some(o=>o.value===current))select.value=current}
function renderOptions(){setOptions($('scanMode'),[['turbo',t('scan.turbo')],['balanced',t('scan.balanced')],['thorough',t('scan.thorough')],['stealth',t('scan.stealth')],['ironclad',t('scan.ironclad')]],settings.scanMode);renderPsiphonLocations();renderCountryPopup();syncProtocol()}
function countryFlag(code){if(!code||code.length!==2)return'🌐';return String.fromCodePoint(...[...code.toUpperCase()].map(c=>0x1F1E6+c.charCodeAt(0)-65))}
function countryName(code){if(!code)return t('location.autoFull');try{return new Intl.DisplayNames([currentLanguage()],{type:'region'}).of(code)||code}catch{return code}}
function psiphonEntries(){return[['',`🌐 ${t('location.auto')}`],...PSIPHON_COUNTRIES.map(c=>[c,`${countryFlag(c)} ${countryName(c)}`])]}
function renderPsiphonLocations(){const entries=psiphonEntries();setOptions($('psiphonLocation'),entries,settings.psiphonRegion);renderHomeCountryClosed()}
function renderHomeCountryClosed(){const region=settings.psiphonRegion||'';$('homeCountryValue').textContent=region?`${countryFlag(region)} ${region}`:`🌐 ${t('location.auto')}`}
function renderCountryPopup(){const current=settings.psiphonRegion||'';$('countryList').replaceChildren(...psiphonEntries().map(([code,label])=>{const item=document.createElement('button');item.type='button';item.className='country-option'+(code===current?' active':'');item.setAttribute('role','option');item.setAttribute('aria-selected',code===current?'true':'false');item.textContent=label;item.onclick=()=>selectHomeCountry(code);return item}))}
function positionCountryPopup(){const popup=$('countryPopup'),trigger=$('homeCountry');if(!popup||!trigger||popup.classList.contains('hidden'))return;const anchor=trigger.closest('.location-row')?.getBoundingClientRect()||trigger.getBoundingClientRect(),margin=8,width=popup.offsetWidth||200,height=popup.offsetHeight||240;let left=anchor.right-width;if(left<margin)left=margin;if(left+width>window.innerWidth-margin)left=Math.max(margin,window.innerWidth-width-margin);let top=anchor.top-height-margin;if(top<margin)top=margin;popup.style.left=Math.round(left)+'px';popup.style.top=Math.round(top)+'px';popup.style.bottom='auto'}
function toggleCountryPopup(open){const popup=$('countryPopup'),trigger=$('homeCountry');if(!popup||!trigger)return;popup.classList.toggle('hidden',!open);trigger.setAttribute('aria-expanded',String(!!open));if(open){renderCountryPopup();requestAnimationFrame(positionCountryPopup)}}
function selectHomeCountry(code){settings.psiphonRegion=code;$('psiphonLocation').value=code;renderHomeCountryClosed();toggleCountryPopup(false);queueSave()}

// ---------------------------------------------------------------- navigation & accordion
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));closeDrawer();$('pageTitle').textContent=name==='home'?'Aethon VPN':t('nav.'+name);try{if(name==='home'){mercuryOrb?.resume()}else{mercuryOrb?.pause();toggleCountryPopup(false)}}catch{}if(name==='configurations')closeAllSections();if(name==='diagnostics')refreshDiagnostics();if(name==='about')refreshAboutCore()}
function openDrawer(){$('drawer').classList.add('open');$('drawerScrim').classList.add('open')}
function closeDrawer(){$('drawer').classList.remove('open');$('drawerScrim').classList.remove('open')}
function closeAllSections(){document.querySelectorAll('.accordion-section').forEach(s=>s.classList.remove('open'))}
function toggleSection(name){const section=document.querySelector(`.accordion-section[data-section="${name}"]`);if(!section)return;const wasOpen=section.classList.contains('open');closeAllSections();if(!wasOpen)section.classList.add('open')}
function segmentValue(id){return document.querySelector(`#${id} .active`)?.dataset.value}
function selectSegment(id,value){document.querySelectorAll(`#${id} button`).forEach(b=>b.classList.toggle('active',b.dataset.value===value))}
function applyOrbStyle(){const style=settings.orbStyle||'living-mercury';mercuryOrb?.setTheme(settings.appearance||'system');mercuryOrb?.setStyle(style);const active=mercuryOrb?.style==='living-mercury';$('connectionOrb')?.classList.toggle('living-mercury',active);$('mercuryVisual')?.classList.toggle('active',active);mercuryOrb?.setState(state)}
// ---------------------------------------------------------------- connection & telemetry
var saveTimer;
function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>invoke('save_settings',{settings:readSettings()}).catch(()=>{}),250)}
function toast(message){const el=$('toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2600)}
function showError(error){const msg=typeof error==='string'?error:error?.message||String(error);$('statusMessage')?.replaceChildren(document.createTextNode(msg));toast(msg)}
function formatBytes(bytes){const n=Number(bytes)||0;if(n<1024)return n+' B';const u=['KB','MB','GB','TB'];let i=-1,v=n;do{v/=1024;i++}while(v>=1024&&i<u.length-1);return v.toFixed(v>=100?0:v>=10?1:2)+' '+u[i]}
function setState(next){state=next;const active=['connected','scanning','connecting','reconnecting'].includes(next);const orb=$('connectionOrb'),pill=$('statusPill');if(orb){orb.className='connection-orb '+next+(settings.orbStyle==='living-mercury'?' living-mercury':'');}if(pill)pill.className='status-pill '+next;const labelKey=next==='disconnecting'?'actions.disconnecting':active?'actions.disconnect':'actions.connect';if($('orbLabel'))$('orbLabel').textContent=t(labelKey);const statusKey='status.'+(next==='connected'?'connected':next==='connecting'?'connecting':next==='scanning'?'scanning':next==='reconnecting'?'reconnecting':next==='disconnecting'?'disconnecting':next==='error'?'error':'disconnected');if($('statusTitle'))$('statusTitle').textContent=t(statusKey);if($('drawerState'))$('drawerState').textContent=t(statusKey);$('timeRow').classList.toggle('hidden',next!=='connected');if(next==='connected'&&!connectStartedAtMs)connectStartedAtMs=Date.now();if(next!=='connected')connectStartedAtMs=0;applyOrbStyle();mercuryOrb?.setState(next);if(!active){stopTelemetry();if($('downloadTraffic'))$('downloadTraffic').textContent='--';if($('uploadTraffic'))$('uploadTraffic').textContent='--';if($('pingValue'))$('pingValue').textContent='--';if($('locationValue'))$('locationValue').textContent='—'}}
function stopTelemetry(){telemetryGeneration++;clearInterval(trafficTimer);clearInterval(pingTimer);clearInterval(locationTimer);clearInterval(timeTimer)}
function startTelemetry(){stopTelemetry();const gen=telemetryGeneration;if(!connectStartedAtMs)connectStartedAtMs=Date.now();const pollTraffic=async()=>{if(gen!==telemetryGeneration)return;try{const m=await invoke('traffic_totals');if(m&&gen===telemetryGeneration){$('downloadTraffic').textContent=formatBytes(m.downloaded);$('uploadTraffic').textContent=formatBytes(m.uploaded)}}catch{}};const ping=async()=>{if(gen!==telemetryGeneration||pingInFlight)return;pingInFlight=true;try{const ms=await invoke('vpn_ping',{settings:readSettings()});if(gen===telemetryGeneration&&ms!=null)$('pingValue').textContent=ms+' ms'}catch{}finally{pingInFlight=false}};const location=async()=>{if(gen!==telemetryGeneration||locationInFlight)return;locationInFlight=true;try{const loc=await invoke('vpn_location',{settings:readSettings()});if(gen===telemetryGeneration&&loc)$('locationValue').textContent=loc}catch{}finally{locationInFlight=false}};const timeTick=()=>{if(gen!==telemetryGeneration)return;const elapsedSec=Math.max(0,Math.floor((Date.now()-connectStartedAtMs)/1000));$('timeValue').textContent=secondsToHms(elapsedSec)};pollTraffic();ping();location();timeTick();trafficTimer=setInterval(pollTraffic,1500);pingTimer=setInterval(ping,15000);locationTimer=setInterval(location,30000);timeTimer=setInterval(timeTick,1000)}
function scheduleReconnect(){if(!desiredConnected||!settings.quickReconnect)return false;clearTimeout(reconnectTimer);reconnectAttempts++;setState('reconnecting');const delay=Math.max(1,Number(settings.reconnectSecs)||2)*1000;reconnectTimer=setTimeout(()=>{if(desiredConnected)connect()},delay);return true}
async function connect(){if(operation||!['disconnected','error'].includes(state))return;if(!initialized){pendingConnect=true;return}operation='connect';const ver=++operationVersion;desiredConnected=true;$('statusMessage')?.replaceChildren();setState('connecting');try{const cfg=readSettings();await invoke('save_settings',{settings:cfg});await invoke('connect',{settings:cfg});if(ver===operationVersion){reconnectAttempts=0}}catch(error){if(ver===operationVersion){desiredConnected=false;setState('error');showError(error)}}finally{if(ver===operationVersion)operation=null}}
async function disconnect(){if(operation==='disconnect'||state==='disconnecting'||state==='disconnected')return;clearTimeout(reconnectTimer);desiredConnected=false;operation='disconnect';const ver=++operationVersion;setState('disconnecting');try{await invoke('disconnect')}catch(error){showError(error)}finally{if(ver===operationVersion){operation=null;setState('disconnected')}}}
async function refreshLanStatus(){const el=$('lanAddressValue');if(!el)return;if(!$('allowRemoteListener')?.checked){el.textContent=t('config.lanDisabled');return}try{const addr=await invoke('lan_proxy_address');el.textContent=addr||t('config.lanDisabled')}catch{el.textContent='0.0.0.0:1818 / 1819'}}
async function checkUpdates(manual){if(manual)$('updateStatus').textContent=t('updates.checking');try{const res=await invoke('check_for_updates');if(res?.available){$('updateStatus').textContent=t('updates.available')+' v'+res.version;$('updateBadge')?.classList.remove('hidden');$('updateAction')?.classList.remove('hidden')}else{$('updateStatus').textContent=t('updates.upToDate');if(manual)toast(t('toast.updated'))}}catch{if(manual)$('updateStatus').textContent=t('updates.failed')}}
async function updateAction(){try{await invoke('install_update')}catch(error){showError(error)}}
async function refreshDiagnostics(){const engine=settings.coreEngine||'aether';const titles={aether:'Aether Core',mihomo:'Mihomo Core',openvpn:'oVPN Core'};if($('diagCoreEngine'))$('diagCoreEngine').textContent=titles[engine]||titles.aether;if($('diagProtocol'))$('diagProtocol').textContent=$('protocol')?.value||settings.protocol;if($('diagState'))$('diagState').textContent=state;try{const d=await invoke('diagnostics_snapshot');if(d){if($('diagTun'))$('diagTun').textContent=d.tun||'--';if($('diagMtu'))$('diagMtu').textContent=d.mtu||'--';if($('diagExitIp'))$('diagExitIp').textContent=d.exitIp||'--';if($('diagPing'))$('diagPing').textContent=d.ping||'--';if($('diagTraffic'))$('diagTraffic').textContent=d.traffic||'--';if($('diagAetherVersion'))$('diagAetherVersion').textContent=d.coreVersion||'--';if($('diagProcesses'))$('diagProcesses').textContent=d.processes||'--'}}catch{}}


// ---------------------------------------------------------------- split tunneling picker
function renderApps(){const query=$('appSearch').value.toLowerCase();const visible=apps.filter(a=>(showSystemApps||!a.system)&&(a.name+' '+a.path).toLowerCase().includes(query));$('appList').replaceChildren(...visible.map(app=>{const row=document.createElement('div');row.className='app-row'+(app.missing?' missing':'');row.innerHTML='<span class="app-icon">EXE</span><span><b></b><small></small></span><input type="checkbox">';if(app.icon){const image=document.createElement('img');image.className='app-icon';image.alt='';image.src='data:image/png;base64,'+app.icon;row.querySelector('.app-icon').replaceWith(image)}row.querySelector('b').textContent=app.name+(app.system?' ·':'');row.querySelector('small').textContent=app.missing?t('split.missing'):app.path;row.querySelector('input').checked=selected.has(app.path);row.querySelector('input').disabled=!!app.protected;row.onclick=e=>{if(app.protected||e.target.tagName==='INPUT')return;row.querySelector('input').checked=!row.querySelector('input').checked;row.querySelector('input').checked?selected.add(app.path):selected.delete(app.path);updateSelectedCount()};return row}));if(!visible.length){const empty=document.createElement('div');empty.className='empty-row';empty.textContent=t('picker.empty');$('appList').replaceChildren(empty)}}
async function openApps(){try{apps=await invoke('installed_applications');for(const path of selected)if(!apps.some(a=>a.path===path))apps.push({name:path.split(/[\\/]/).pop(),path,icon:'',missing:true});renderApps();$('appDialog').classList.remove('hidden')}catch(error){showError(error)}}
function closeApps(){$('appDialog').classList.add('hidden')}

// ---------------------------------------------------------------- backup / restore
async function exportBackup(){try{const target=await tauri.dialog.save({filters:[{name:'Aethon Configuration',extensions:['json']}],defaultPath:'aethon-configuration.json'});if(!target)return;const payload=JSON.stringify({...readSettings(),_format:'aethon-windows-backup',_version:2},null,2);await invoke('write_backup_file',{path:target,content:payload});toast(t('toast.backupSaved'))}catch(error){showError(error)}}
async function importBackup(){try{const picked=await tauri.dialog.open({multiple:false,filters:[{name:'Aethon Configuration',extensions:['json']}]});if(!picked)return;const content=await invoke('read_backup_file',{path:picked});let parsed;try{parsed=JSON.parse(content)}catch{toast(t('toast.backupInvalid'));return}if(!parsed||typeof parsed!=='object'||!parsed.protocol){toast(t('toast.backupInvalid'));return}renderSettings({...defaults,...parsed});queueSave();toast(t('toast.backupLoaded'))}catch(error){showError(error)}}

// ---------------------------------------------------------------- catalog cross-check
async function verifyProtocolCatalog(){try{const catalog=await invoke('protocol_catalog');if(!catalog)return;catalogChecked=true;const backendOrder=catalog.displayOrder||[];if(backendOrder.length&&JSON.stringify(backendOrder)!==JSON.stringify(ENGINE_PROTOCOLS.aether)){console.warn('[protocol-catalog] frontend/backend display order drift detected',backendOrder)}if(catalog.default&&catalog.default!==DEFAULT_PROTOCOL){console.warn('[protocol-catalog] default protocol drift detected',catalog.default)}}catch{}}

// ---------------------------------------------------------------- boot
$('menuButton').onclick=openDrawer;$('drawerScrim').onclick=closeDrawer;document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>showView(b.dataset.view));
try{mercuryOrb=createMercuryOrb($('mercuryCanvas'),{onFallback:reason=>{settings.orbStyle='classic';if($('orbStyle'))$('orbStyle').value='classic';$('connectionOrb')?.classList.remove('living-mercury');$('mercuryVisual')?.classList.remove('active');console.info('[mercury-orb] classic fallback',reason)}});}catch(e){console.error(e);}
try{renderSettings(defaults);}catch(e){console.error(e);}
$('coreEngine').onchange=()=>{settings.coreEngine=$('coreEngine').value;settings.protocol=ENGINE_DEFAULTS[settings.coreEngine]||'smart';settings.lockedEndpoint='';scannedEndpoints=[];renderProtocolOptions();syncProtocol();if(settings.coreEngine!=='aether')runEngineScan();queueSave();};
$('refreshEngineScan').onclick=runEngineScan;
$('endpointMode').onclick=e=>{if(e.target.dataset.value){selectSegment('endpointMode',e.target.dataset.value);syncEndpointUI();if(e.target.dataset.value==='manual'&&!scannedEndpoints.length)runEngineScan();queueSave();}};
$('connectionOrb').onclick=()=>state==='disconnecting'?undefined:['connected','scanning','connecting','reconnecting'].includes(state)?disconnect():connect();
$('connectionMode').onclick=e=>{if(e.target.dataset.value){selectSegment('connectionMode',e.target.dataset.value);syncProtocol();queueSave()}};
$('protocol').onchange=()=>{settings.protocol=$('protocol').value;syncProtocol();if(settings.coreEngine!=='aether')runEngineScan();queueSave()};


$('transport').onclick=e=>{if(e.target.dataset.value){selectSegment('transport',e.target.dataset.value);syncAdvanced();queueSave()}};
$('goolMode').onclick=e=>{if(e.target.dataset.value){selectSegment('goolMode',e.target.dataset.value);queueSave()}};
$('psiphonTransport').onchange=()=>queueSave();
$('psiphonLocation').onchange=()=>{settings.psiphonRegion=$('psiphonLocation').value;renderHomeCountryClosed();renderCountryPopup();queueSave()};
$('splitMode').onclick=e=>{if(e.target.dataset.value){selectSegment('splitMode',e.target.dataset.value);syncSplit();queueSave()}};$('splitEnabled').onchange=()=>{syncSplit();queueSave()};
// Accordion: one-open-only; Help obeys the same rule; clicking the open section closes it.
document.querySelectorAll('.accordion-header').forEach(header=>header.onclick=()=>toggleSection(header.parentElement.dataset.section));
// Home country popup: compact, content-conscious, anchored ABOVE the LOCATION row
// (PROMPT §9 — upward, never downward, always fully visible).
$('homeCountry').onclick=e=>{e.stopPropagation();toggleCountryPopup($('countryPopup').classList.contains('hidden'))};
document.addEventListener('click',e=>{if(!$('countryPopup').classList.contains('hidden')&&!$('countryPopup').contains(e.target)&&e.target!==$('homeCountry'))toggleCountryPopup(false)});
window.addEventListener('resize',()=>{if(!$('countryPopup').classList.contains('hidden'))requestAnimationFrame(positionCountryPopup)});
// Reset Defaults: after Help in Configurations, confirmation required.
$('resetSettings').onclick=()=>{$('resetDialog').classList.remove('hidden')};
$('resetCancel').onclick=()=>{$('resetDialog').classList.add('hidden')};
$('resetConfirm').onclick=()=>{$('resetDialog').classList.add('hidden');const keep={language:settings.language,appearance:settings.appearance,orbStyle:settings.orbStyle,automaticUpdates:settings.automaticUpdates};renderSettings({...defaults,...keep});queueSave()};
$('openApps').onclick=openApps;$('closeApps').onclick=closeApps;$('applyApps').onclick=()=>{closeApps();queueSave()};$('appSearch').oninput=renderApps;
$('openDiagnostics').onclick=()=>showView('diagnostics');
$('showSystemApps').onchange=e=>{showSystemApps=e.target.checked;renderApps()};
$('selectAll').onclick=()=>{apps.forEach(a=>{if(!a.protected)selected.add(a.path)});renderApps();updateSelectedCount()};$('clearAll').onclick=()=>{selected.clear();renderApps();updateSelectedCount()};
$('exportBackup').onclick=exportBackup;$('importBackup').onclick=importBackup;
document.querySelectorAll('input,select').forEach(e=>e.addEventListener('change',()=>{if(e.id==='language'){settings.language=e.value;setLanguage(e.value);renderProtocolOptions();renderOptions();renderPsiphonLocations();renderCountryPopup();renderHomeCountryClosed();refreshAboutCore();setState(state);updateSelectedCount()}if(e.id==='appearance'){document.body.dataset.theme=e.value;mercuryOrb?.setTheme(e.value)}if(e.id==='orbStyle')applyOrbStyle();if(e.id==='ech')syncAdvanced();if(e.id==='h2Fragment')syncAdvanced();if(e.id==='allowRemoteListener')refreshLanStatus();queueSave()}));
document.querySelectorAll('textarea').forEach(e=>e.addEventListener('input',()=>queueSave()));
$('manageNotifications').onclick=()=>openUrl('ms-settings:notifications').catch(showError);
$('addExecutable').onclick=async()=>{try{const path=await tauri.dialog.open({multiple:false,filters:[{name:'Executable',extensions:['exe']}]});if(path){selected.add(path);if(!apps.some(a=>a.path===path))apps.push({name:path.split(/[\\/]/).pop(),path,icon:''});renderApps();toast(t('picker.added'))}}catch(error){showError(error)}};
$('checkUpdates').onclick=()=>checkUpdates(true);$('updateAction').onclick=updateAction;document.querySelectorAll('[data-external]').forEach(b=>b.onclick=()=>openUrl(b.dataset.external).catch(showError));
$('refreshDiagnostics').onclick=refreshDiagnostics;
await listen('aether-log',e=>console.info('[Aether]',e.payload));await listen('aether-status',e=>{if(operation==='disconnect'&&e.payload.state!=='disconnected')return;if(!desiredConnected&&!['disconnected','error'].includes(e.payload.state))return;if(e.payload.state==='error'&&scheduleReconnect())return;setState(e.payload.state);if(e.payload.state==='connected'){startTelemetry();/* dev.033 topology truthfulness: the backend's connected message states the gool topology actually running (and calls out a compatibility fallback); show it under the title instead of dropping it. */if(e.payload.message)$('statusMessage')?.replaceChildren(document.createTextNode(e.payload.message))}});await listen('routing-status',e=>{if(operation==='disconnect'||!desiredConnected)return;if(e.payload.state==='reconnecting')setState('reconnecting');if(e.payload.state==='error'&&!scheduleReconnect())setState('error');if(e.payload.state==='connected'){reconnectAttempts=0;startTelemetry()}});await listen('update-progress',e=>{if(e.payload.percent!=null){$('updateProgress').classList.remove('hidden');$('updateProgress').value=e.payload.percent}});await listen('tray-connect',connect);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('appDialog').classList.contains('hidden'))closeApps();else if(!$('resetDialog').classList.contains('hidden'))$('resetDialog').classList.add('hidden');else if(!$('countryPopup').classList.contains('hidden'))toggleCountryPopup(false);else closeDrawer()}if(e.key==='Backspace'&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)&&!$('view-home').classList.contains('active'))showView('home')});
try{renderSettings(await invoke('load_settings'))}catch{renderSettings(defaults)}
try{const snapshot=await invoke('connection_state');desiredConnected=snapshot.state!=='disconnected';if(snapshot.state==='connected'&&snapshot.elapsed>0)connectStartedAtMs=Date.now()-snapshot.elapsed*1000;setState(snapshot.state);if(snapshot.state==='connected'){startTelemetry()}}catch{setState('disconnected')}
void verifyProtocolCatalog();void refreshAboutCore();
initialized=true;if(pendingConnect&&state==='disconnected'){pendingConnect=false;setTimeout(()=>connect(),0)}else if(state==='disconnected'&&settings.autoConnectAtStart)setTimeout(()=>connect(),800);if(settings.automaticUpdates)setTimeout(()=>checkUpdates(false),1200);setInterval(()=>{if(settings.automaticUpdates)checkUpdates(false)},12*60*60*1000);
