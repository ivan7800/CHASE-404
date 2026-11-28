import {STREET_JOBS,nearbyStreetJob,startStreetJob,stepStreetJob,streetPedestrians} from './street-life.js';
import {campaignBriefing,campaignOutcome} from './campaign-story.js';
import { campaignStartPose } from './campaign-start.js';
import { readGamepad } from './gamepad.js';
import { roadPath } from './road-network.js';
import {nearestEntityDistance} from './performance.js';
import {shortcutAllowed} from './navigation-guard.js';
import {createRuntimeGuard} from './runtime-guard.js';
import {missionReport,missionFailureTitle} from './mission-report.js';
import {objectivePresentation,objectiveTransition} from './objective-presentation.js';
import {cityMapView,cityMapTarget} from './city-map.js';
import {pursuitThreat,damageFeedback,speedWarning} from './threat-feedback.js';
import {visibleStoryActors} from './story-actors.js';
import {storyBeat} from './story-scenes.js';
import {dialoguePresentation} from './dialogue-presentation.js';
import {DEFAULT_LIGHTING,readLighting,saveLighting,nextLighting,getLighting} from './atmosphere.js';
import {CONTACTS,nearestContactAction,acceptContact,collectContactEvidence,finishContact,contactStage,contactProgress,cleanContacts,contactOutcome} from './contacts.js';
import {DISCOVERIES,DISCOVERY_COMPLETION_BONUS,nearestDiscovery,claimDiscovery,discoveryProgress,cleanDiscoveries} from './discoveries.js';
import {DELIVERY,SIDE_ACTIVITIES,getSideActivity,newSideRun,stepSideRun,sideTarget,sideRecord,readSideStats,saveSideStats,awardSideRun,awardCampaignReward} from './side-activities.js';
import {CARMEL_GARAGE,garageAvailable,parkVehicle,swapParkedVehicle,readCollection,saveCollection,GARAGE_CAPACITY} from './vehicle-collection.js';
import {WORKSHOP,UPGRADE_TYPES,canUseWorkshop,repairPrice,purchaseRepair,purchaseUpgrade,tuneWithUpgrades,upgradeLevels} from './workshop.js';
import {readFinalChoice} from './final-choice.js';
import {CAMPAIGN_PROGRESS_KEY,readCampaign,writeCampaign,advanceCampaign,freshCampaign} from './campaign-progress.js';
import {activateUrbanRun} from './run-lifecycle.js';
import {readRoute} from './campaign-choice.js';
import {createSuspect,stepSuspect} from './suspect.js';
import {newMission,stepMission,missionTarget,missionDistance,missionChapter} from './mission.js';
import {createCar,createUrbanCar,resetCar,step,FIXED_STEP,formatTime} from './physics.js';
import {Controls} from './controls.js';
import {CITY,streetProfile} from './city.js';
import {createTraffic,stepTraffic} from './traffic.js';
import {SIGNALS,signalState} from './signals.js';
import {createPolice,stepPolice} from './police.js';
import {stepUrbanContacts} from './urban-collisions.js';
import {makePedestrian,exitVehicle,stepPedestrian,enterVehicle,closestVehicle,recenterPedestrianCamera} from './on-foot.js';
import {applyImpact,tickDamage,damageCondition} from './damage.js';
import {sample,LENGTH,ROAD_HALF,START_S,selectTrack,getTrack,TRACKS} from './track.js';
import {getCar,CARS} from './garage.js';
import {Renderer} from './renderer.js';
import {EngineAudio} from './audio.js';
import {soundDistrictAt,SOUND_DISTRICTS} from './soundscape.js';
import {readSettings,saveSettings,normalizeSettings,DEFAULT_BINDINGS,BINDABLE_CODES,validateBindings,actionForKey,qualityScale,AutoQuality} from './settings.js';
import {makeRace,stepRace,standings,positionDelta,slipstream} from './race.js';
import {MODES,THEMES,readProfile,writeProfile,recordStart,awardFinish,bestTotal,beginCup,cupTrack,cupTable,completeCupRound,unlockedThemes,changeTheme} from './progression.js';
const $=id=>document.getElementById(id);
// Access the browser property inside each caller's error handler.
const storage={
 getItem:key=>window.localStorage.getItem(key),
 setItem:(key,value)=>window.localStorage.setItem(key,value),
 removeItem:key=>window.localStorage.removeItem(key)
};
let storageReadable=true;
try{storage.getItem(CAMPAIGN_PROGRESS_KEY);}catch{storageReadable=false;}
let presentedObjectiveKey='';
let dismissedObjectiveKey='';
let navigationCache=null;
let gamepadActions={},gamepadWasActive=false;
function clearObjectivePresentation(){presentedObjectiveKey='';dismissedObjectiveKey='';navigationCache=null;$('objectiveAnnouncement').hidden=true;}
function updateObjectivePresentation(){
 const panel=$('objectiveAnnouncement');
 if(!urbanMode||!started||paused||helpOpen||settingsOpen||storyOpen||explorationMode()||(!sideMode()&&mission.phase!=='active')){panel.hidden=true;return;}
 const target=sideMode()?sideTarget(sideRun):missionTarget(mission);
 if(!target){panel.hidden=true;return;}
 const index=sideMode()?sideRun.index:mission.index;
 const key=(sideMode()?'SIDE:'+selectedSideId:'MISSION:'+selectedChapter)+':'+index+':'+target.name;
 if(key===dismissedObjectiveKey)return;
 if(key===presentedObjectiveKey){panel.hidden=false;return;}
 presentedObjectiveKey=key;
 const info=objectivePresentation(target,index,sideMode()?selectedActivity().points.length:missionChapter(selectedChapter).points.length);
 $('objectiveAnnouncementStep').textContent=info.step;
 $('objectiveAnnouncementTitle').textContent=info.title;
 $('objectiveAnnouncementInstruction').textContent=target.kind==='branch'?target.alternatives.map((option,i)=>String.fromCharCode(65+i)+' · '+option.name).join('   /   '):info.instruction;
 panel.hidden=false;
}

const ui={overlay:$('overlay'),start:$('startBtn'),introTitle:$('introTitle'),help:$('helpOverlay'),notice:$('notice'),speed:$('speed'),fill:$('speedFill'),gear:$('gear'),lap:$('lapCount'),clock:$('lapClock'),best:$('bestTime'),last:$('lastTime'),sector:$('sectorCount'),surface:$('surfaceStatus'),fps:$('fpsIndicator'),model:$('modelIndicator'),minimap:$('minimap'),position:$('racePosition'),positionTotal:$('raceTotal'),raceLap:$('raceLap'),raceLaps:$('raceLaps'),raceClock:$('raceClock'),gap:$('raceGap'),list:$('leaderboard'),finish:$('finishOverlay'),finishTitle:$('finishTitle'),finishPosition:$('finishPosition'),finishTime:$('finishTime'),finishBoard:$('finishBoard')};
let campaign=readCampaign(storage),campaignSaveOk=storageReadable;
let selectedChapter=campaign.nextChapter;
// Old saves stored choices separately. The next checkpoint writes both choices together.
function hydrateCampaign(progress){
 return {...progress,
  routeChoice:Object.hasOwn(progress,'routeChoice')?progress.routeChoice:progress.nextChapter>8?readRoute(storage):null,
  finalChoice:Object.hasOwn(progress,'finalChoice')?progress.finalChoice:progress.nextChapter>14?readFinalChoice(storage):null};
}
campaign=hydrateCampaign(campaign);
let workshopOpen=false,workshopFocus=null;
let collectionOpen=false,collectionFocus=null;
let archiveOpen=false,archiveFocus=null;
let contactOpen=false,contactFocus=null,contactView=null;
let storyOpen=false,storyFocus=null;
let vehicleCollection=readCollection({getItem:k=>{try{return storage.getItem(k)}catch{return null}}});
let sideSelected=false,sideRun=null,selectedSideId=DELIVERY.id;
let freeExploration=false;
let streetJob=null;

function offerStreetJob(){
 if(!explorationMode()||!started||paused||settingsOpen||helpOpen||storyOpen)return;
 if(document.activeElement===$('streetJobBtn'))$('streetJobBtn').blur();
 if(streetJob?.phase==='active'){
  streetJob=null;
  notice('ENCARGO CANCELADO');
  return;
 }
 if(pedestrian.active||police.active||car.kmh>12)return;
 const job=nearbyStreetJob(car);
 if(!job)return;
 streetJob=startStreetJob(job,car.damageEvents);
 streetJob.vehicleId=car.vehicleId;
 notice(job.id==='prints'?'CARRETE DELICADO · EVITA LOS GOLPES':job.id==='shift'?'PARA PARA RECOGER AL MECÁNICO · RESPETA LOS 55 KM/H':'RECOGE LA RADIO Y LLÉVALA AL TURÓ');
}

function updateStreetJob(dt){
 if(streetJob?.phase!=='active')return;
 const result=car.vehicleId!==streetJob.vehicleId?'EL ENCARGO REQUIERE EL COCHE CON EL QUE EMPEZASTE':stepStreetJob(streetJob,pedestrian.active?{onFoot:true,damageEvents:car.damageEvents,kmh:0}:car,dt);
 if(result==='active'||result==='checkpoint')return;
 if(result==='won'){
  const credits=streetJob.job.reward;
  const next={...sideStats,credits:Math.min(10_000_000,sideStats.credits+credits)};
  const saved=saveSideStats(storage,next);
  const gained=next.credits-sideStats.credits;
  sideStats=next;updateSideMenu();
  notice('ENCARGO COMPLETADO · +'+gained+' ₧'+(saved?'':' · SOLO EN ESTA SESIÓN'));
  audio.cue('checkpoint');
 }else notice(result);
 streetJob=null;
}

function drawStreetJobHUD(){
 const running=streetJob?.phase==='active';
 const job=running?streetJob.job:explorationMode()&&started&&!pedestrian.active&&!police.active&&car.kmh<=12?nearbyStreetJob(car):null;
 const button=$('streetJobBtn');
 button.hidden=!job||paused||settingsOpen||helpOpen;
 if(job)button.textContent=running?'Cancelar encargo (U)':job.title+' · '+job.reward+' ₧ (U)';
 if(!running)return;
 const time=job.limit===null?'': ' · '+Math.ceil(job.limit-streetJob.elapsed)+' s';
 const rule=job.id==='shift'?' · PARA EN LOS PUNTOS / 55 KM/H CON PASAJERO':job.maxImpacts===0?' · SIN GOLPES':'';
 $('missionObjective').textContent=job.stops[streetJob.index].name+time+rule;
 const point=job.stops[streetJob.index];
 const actor=pedestrian.active?pedestrian:car;
 $('missionDistance').textContent=Math.round(Math.hypot(point.x-actor.x,point.z-actor.z))+' m';
}
const explorationMode=()=>urbanMode&&freeExploration;
const selectedActivity=()=>getSideActivity(selectedSideId);
let sideStats=readSideStats({getItem:k=>{try{return storage.getItem(k)}catch{return null}}});
function sideMode(){return urbanMode&&sideSelected;}
function availableDiscovery(){return urbanMode&&started&&!paused&&pedestrian.active&&!police.active&&!ambushPatrols.some(p=>p.active)?nearestDiscovery(pedestrian,sideStats.discoveries):null;}
function contactPossible(){return explorationMode()&&started&&!paused&&pedestrian.active&&!police.active&&!ambushPatrols.some(p=>p.active);}
function availableContactAction(){return contactPossible()?nearestContactAction(pedestrian,sideStats):null;}
function refreshContactHUD(){
 const nearby=availableContactAction();
 $('contactHint').hidden=!nearby;$('contactInteract').hidden=!nearby;
 if(nearby){const c=nearby.contact;$('contactHint').textContent=nearby.kind==='evidence'?'PRUEBA · '+c.location.name+' · N PARA RECOGER':'CONTACTO · '+c.name+' · N PARA HABLAR';}
 $('contactJournalBtn').hidden=!explorationMode();
 const progress=contactProgress(sideStats);$('contactJournalBtn').title='Diario de contactos · '+progress.done+'/'+progress.total+' (J)';
}
function saveContactTransaction(proposal){
 if(!proposal.ok){$('contactMessage').textContent=proposal.reason;return false;}
 if(!saveSideStats(storage,proposal.next)){$('contactMessage').textContent='NO SE PUDO GUARDAR · SIN CAMBIOS';return false;}
 sideStats=proposal.next;updateSideMenu();refreshContactHUD();audio.cue('record');return true;
}
function showContactPanel(view){
 if(contactOpen||archiveOpen||workshopOpen||collectionOpen||settingsOpen||helpOpen||!started||paused||!urbanMode)return;
 contactOpen=true;contactView=view;contactFocus=document.activeElement;setPaused(true);ui.overlay.hidden=true;
 $('contactOverlay').hidden=false;renderContactPanel();$('contactClose').focus();
}
function closeContactPanel(){if(!contactOpen)return;contactOpen=false;contactView=null;$('contactOverlay').hidden=true;setPaused(false);refreshContactHUD();contactFocus?.focus?.();}
function contactJournal(){if(!explorationMode()){notice('DIARIO · SE CONSULTA EN EXPLORACIÓN LIBRE');return;}showContactPanel({type:'journal'});}
function contactInteract(){
 if(contactOpen||archiveOpen||workshopOpen||collectionOpen||settingsOpen||helpOpen||!contactPossible())return;
 const action=availableContactAction();if(!action){notice('CONTACTOS · ACÉRCATE A UNA FIGURA VERDE Y BAJA DEL COCHE');return;}
 if(action.kind==='evidence'){
  const proposal=collectContactEvidence(sideStats,action.contact.id,pedestrian,{onFoot:pedestrian.active,policeActive:police.active});
  if(!proposal.ok){notice(proposal.reason.toUpperCase());return;}
  if(!saveSideStats(storage,proposal.next)){notice('NO SE HA GUARDADO LA PRUEBA');return;}
  sideStats=proposal.next;audio.cue('record');showContactPanel({type:'evidence',id:action.contact.id});refreshContactHUD();return;
 }
 showContactPanel({type:'person',id:action.contact.id});
}
function contactAction(proposal){
 if(!saveContactTransaction(proposal))return;
 renderContactPanel();
}
function renderContactPanel(){
 const entries=$('contactEntries'),actions=$('contactActions'),message=$('contactMessage');entries.replaceChildren();actions.replaceChildren();message.textContent='';
 const progress=contactProgress(sideStats);$('contactProgress').textContent=progress.done+' / '+progress.total;
 const person=contactView.type==='journal'?null:CONTACTS.find(c=>c.id===contactView.id);
 const cinematic=dialoguePresentation(person?.id,contactView.type,person?contactStage(sideStats,person.id):'new');
 const portrait=$('contactPortrait'),stageCaption=$('contactSceneLabel');
 portrait.dataset.character=cinematic.character;portrait.dataset.mood=cinematic.mood;portrait.setAttribute('aria-label',cinematic.portraitLabel);
 $('contactPortraitInitials').textContent=cinematic.initials;stageCaption.textContent=cinematic.scene;
 $('contactOverlay').classList.toggle('contact-cinematic',contactView.type!=='journal');
 $('contactCredits').textContent=sideStats.credits+' ₧';
 const addButton=(label,callback)=>{const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.addEventListener('click',callback);actions.append(btn);};
 if(contactView.type==='journal'){
  $('contactTitle').textContent='VOCES DE BARCELONA';$('contactSubtitle').textContent='DIARIO DE CONTACTOS · OCTUBRE DE 1984';$('contactDialogue').textContent='Las historias secundarias transcurren durante la exploración libre. Acércate a cada personaje, baja del coche y pulsa N. Sigue las pistas y vuelve a hablar con él.';
  for(const c of CONTACTS){
   const record=cleanContacts(sideStats.contacts)[c.id],stage=record?.stage||'new';
   const row=document.createElement('article'),title=document.createElement('strong'),detail=document.createElement('p');row.className='archive-entry'+(stage==='done'?' unlocked':'');title.textContent=c.name+' · '+c.district;
   detail.textContent=stage==='new'?'PENDIENTE · Habla con '+c.name+' para conocer su historia.':stage==='active'?'EN CURSO · Encuentra la prueba en '+c.location.name+'.':stage==='found'?'PRUEBA LOCALIZADA · Regresa con '+c.name+'.':`RESUELTO · ${record.choice==='entregar'?'ENTREGASTE EL ORIGINAL':'GUARDASTE UNA COPIA'}. ${contactOutcome(c.id,record.choice)}`;
   row.append(title,detail);entries.append(row);
  }
  return;
 }
 const c=CONTACTS.find(x=>x.id===contactView.id);if(!c)return;
 const stage=contactStage(sideStats,c.id);
 $('contactTitle').textContent=c.name;$('contactSubtitle').textContent=c.role+' · '+c.district;
 if(contactView.type==='evidence'){
  $('contactDialogue').textContent=c.evidence+' Regresa con '+c.name+' para decidir qué hacer con ella.';
  addButton('VER DIARIO ↗',()=>{contactView={type:'journal'};renderContactPanel();});return;
 }
 if(stage==='new'){
  $('contactDialogue').textContent=c.lead;
  addButton('ACEPTAR ENCARGO · '+c.location.name,()=>contactAction(acceptContact(sideStats,c.id,pedestrian,{onFoot:pedestrian.active,policeActive:police.active})));return;
 }
 if(stage==='active'){$('contactDialogue').textContent=c.question+' DESTINO: '+c.location.name+'.';return;}
 if(stage==='found'){
  $('contactDialogue').textContent=c.finish;
  addButton('ENTREGAR ORIGINAL · +'+c.reward+' ₧',()=>contactAction(finishContact(sideStats,c.id,'entregar',pedestrian,{onFoot:pedestrian.active,policeActive:police.active})));
  addButton('GUARDAR COPIA · +'+(c.reward-20)+' ₧',()=>contactAction(finishContact(sideStats,c.id,'copiar',pedestrian,{onFoot:pedestrian.active,policeActive:police.active})));return;
 }
 const record=cleanContacts(sideStats.contacts)[c.id];
 $('contactDialogue').textContent=contactOutcome(c.id,record.choice)+' Este encargo está resuelto.';
}
function refreshDiscoveryHUD(){
 const candidate=availableDiscovery(),hint=$('discoveryHint'),button=$('discoveryCollect');
 hint.hidden=!candidate;button.hidden=!candidate;
 if(candidate)hint.textContent='PISTA CERCANA · '+candidate.secret.title.toUpperCase()+' · X PARA EXAMINAR';
 $('archiveBtn').hidden=!urbanMode;$('cityMapBtn').hidden=!urbanMode;$('contactJournalBtn').hidden=!explorationMode();$('contactHint').hidden=true;$('contactInteract').hidden=true;
 const progress=discoveryProgress(sideStats);
 $('archiveBtn').title='Archivo de Barcelona · '+progress.count+'/'+progress.total+' (I)';
}
function collectNearbyDiscovery(){
 if(contactOpen||archiveOpen||workshopOpen||collectionOpen||settingsOpen||helpOpen||!started||paused||!urbanMode)return;
 const candidate=availableDiscovery();if(!candidate){notice('EXPLORACIÓN · BAJA DEL COCHE Y BUSCA LAS PLACAS DE LATÓN');return;}
 const result=claimDiscovery(sideStats,candidate.secret.id,pedestrian,{onFoot:pedestrian.active,policeActive:police.active||ambushPatrols.some(p=>p.active)});
 if(!result.ok){notice(result.reason.toUpperCase());return;}
 if(!saveSideStats(storage,result.next)){notice('NO SE PUDO GUARDAR LA PISTA · SIN RECOMPENSA');return;}
 sideStats=result.next;updateSideMenu();refreshDiscoveryHUD();audio.cue('record');
 $('archiveMessage').textContent='ÚLTIMA PISTA · '+result.secret.title+' · +'+result.reward+' ₧';
 notice('DESCUBRIMIENTO · '+result.secret.title.toUpperCase()+' · +'+result.reward+' ₧');
 showArchive();
}
function showArchive(){
 if(contactOpen||archiveOpen||workshopOpen||collectionOpen||settingsOpen||helpOpen||!urbanMode||!started||paused)return;
 archiveOpen=true;archiveFocus=document.activeElement;setPaused(true);ui.overlay.hidden=true;
 $('archiveOverlay').hidden=false;renderArchive();$('archiveClose').focus();
}
function closeArchive(){if(!archiveOpen)return;archiveOpen=false;$('archiveOverlay').hidden=true;setPaused(false);refreshDiscoveryHUD();archiveFocus?.focus?.();}
function renderArchive(){
 const discovered=new Set(cleanDiscoveries(sideStats.discoveries)),progress=discoveryProgress(sideStats);
 $('archiveCount').textContent=progress.count+' / '+progress.total;
 $('archiveCredits').textContent=sideStats.credits+' ₧';
 $('archiveBonus').textContent=progress.complete?'BONIFICACIÓN OBTENIDA':(DISCOVERIES.length-progress.count)+' PISTAS PARA '+DISCOVERY_COMPLETION_BONUS+' ₧ EXTRA';
 const items=$('archiveEntries');items.replaceChildren();
 for(const [index,secret] of DISCOVERIES.entries()){
  const unlocked=discovered.has(secret.id),row=document.createElement('article');row.className='archive-entry'+(unlocked?' unlocked':'');
  const header=document.createElement('div'),title=document.createElement('strong'),district=document.createElement('small'),story=document.createElement('p');
  title.textContent=String(index+1).padStart(2,'0')+' · '+(unlocked?secret.title:'REGISTRO POR DESCUBRIR');
  district.textContent=secret.district+' · '+(unlocked?'DOCUMENTADO':'SIN IDENTIFICAR');
  story.textContent=unlocked?secret.story:secret.clue;
  header.append(title,district);row.append(header,story);items.append(row);
 }
}

function updateSideMenu(){
 const button=$('sideBtn'),select=$('sideSelect'),activity=selectedActivity(),record=sideRecord(sideStats,activity.id);
 if(!button||!select)return;
 $('exploreBtn').hidden=!urbanMode; $('exploreBtn').textContent=freeExploration?'VOLVER A CAMPAÑA':'EXPLORACIÓN LIBRE · SIN RELOJ';$('exploreBtn').setAttribute('aria-pressed',String(freeExploration));
 if(urbanMode)$('clockHeading').textContent=freeExploration?'TIEMPO EXPLORANDO':'TIEMPO RESTANTE';
 button.hidden=!urbanMode;$('sideSelectWrap').hidden=!urbanMode;
 select.value=activity.id;select.disabled=!urbanMode;
 button.textContent=sideSelected?'VOLVER A CAMPAÑA':`ACTIVAR DESAFÍO · ${sideStats.credits} ₧`;
 button.setAttribute('aria-pressed',String(sideSelected));
 $('sideStats').textContent=`${activity.reward} ₧ · ${activity.limit} s · COMPLETADOS: ${record.completed} · RÉCORD: ${record.best===null?'—':record.best.toFixed(1)+' s'} · SALDO: ${sideStats.credits} ₧`;
 $('sideRules').textContent=activity.type==='fragile'?'Carga delicada: máximo 1 impacto registrado. El segundo termina el encargo.':activity.type==='sprint'?'Contrarreloj de cuatro controles. Cruza todos los puntos en coche.':'Entrega los tres pedidos conduciendo hasta cada marcador.';
}
let mission=newMission();
let streetTraffic=createTraffic();
let suspect=createSuspect();
let urbanElapsed=0;
let police=createPolice();
let ambushPatrols=[];
let pedestrian=makePedestrian();
let renderer,car=createCar(),race=makeRace(),audio=new EngineAudio(),started=false,paused=true,helpOpen=false,toastTimeout,urbanMode=false;
const settings=readSettings({getItem:k=>{try{return storage.getItem(k)}catch{return null}}});
audio.setVolume(settings.audioVolume/100);
const automaticQuality=new AutoQuality();let appliedScale=1, settingsOpen=false, settingsFocus=null;
let effectsEnabled=(()=>{try{return storage.getItem('chase404.effects.v6')!=='off'}catch{return true}})();
let lightingMode=readLighting({getItem:k=>storage.getItem(k)});
let profile=(()=>{try{return readProfile(storage);}catch{return readProfile({getItem:()=>null});}})(),mode='arcade',runId='',cupResult=null,finishResolved=false;
const qualityModes=[{name:'AUTO',id:'auto'},{name:'ALTA',id:'high'},{name:'MEDIA',id:'medium'},{name:'ECO',id:'eco'}];
const inputs={throttle:false,brake:false,left:false,right:false,handbrake:false};
const keymap=settings.bindings;
const controls=new Controls(code=>actionForKey(code,keymap));
function syncControls(){Object.assign(inputs,controls.snapshot());}

function pollGamepad(){
 let pad;
 try{pad=readGamepad(navigator.getGamepads?.());}catch{}
 if(!pad){
  if(gamepadWasActive){gamepadActions={};gamepadWasActive=false;syncControls();}
  return;
 }
 const previous=gamepadActions;
 const active=gamepadWasActive;
 gamepadActions=pad.actions;
 gamepadWasActive=true;
 syncControls();
 const justPressed=action=>active&&pad.actions[action]&&!previous[action];
 if(document.hidden||!document.hasFocus())return;
 if(justPressed('pause')&&ui.finish.hidden){togglePause();return;}
 if(justPressed('confirm')){
  if(storyOpen){closeStoryBeat();return;}
  if(!ui.finish.hidden&&explorationMode()){restartRace();return;}
  if(ui.finish.hidden&&paused&&!ui.overlay.hidden&&!helpOpen&&!settingsOpen){unpause();return;}
 }
 if(paused||helpOpen||settingsOpen||storyOpen||!started)return;
 if(justPressed('vehicle')){toggleVehicle();return;}
 if(justPressed('camera'))camera();
 const movement=pedestrian.active?pad.walking:pad.driving;
 for(const action of Object.keys(movement))inputs[action]||=movement[action];
}
function notice(message){ui.notice.textContent=message;ui.notice.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>ui.notice.classList.remove('show'),2300);}
function recordKey(){return mode==='arcade'?`chase404.best.v4.${getTrack().id}.${$('carSelect').value}`:`chase404.bestlap.v5.${mode}.${getTrack().id}.${$('carSelect').value}`;}
function readRecord(){try{const v=Number(storage.getItem(recordKey()));return v>0&&v<100000?v:null;}catch{return null;}}
function saveRecord(t){try{storage.setItem(recordKey(),String(t));}catch{notice('EL NAVEGADOR NO PERMITE GUARDAR RÉCORDS');}}
let savedBest=readRecord();
const currentMode=()=>MODES.find(m=>m.id===mode)||MODES[0];
const cupActive=()=>mode==='championship'&&profile.cup;
const storageSave=()=>{let saved=false;try{saved=writeProfile(storage,profile);}catch{}if(!saved&&started)notice('NO SE PUDO GUARDAR EL PERFIL');};
function initRace(){streetJob=null;sideRun=sideMode()?newSideRun(selectedSideId):null;pedestrian=makePedestrian();mission=newMission(selectedChapter,campaign.routeChoice,campaign.finalChoice);streetTraffic=createTraffic(urbanMode?12:9);suspect=createSuspect();urbanElapsed=0;police=createPolice();ambushPatrols=[];car=urbanMode?createUrbanCar():createCar();if(urbanMode&&!sideMode()&&!explorationMode())Object.assign(car,campaignStartPose(selectedChapter,mission.finalChoice));car.vehicleId=getCar($('carSelect').value).id;car.tune=urbanMode?tuneWithUpgrades(car.vehicleId,sideStats):{...getCar(car.vehicleId).tune};renderer?.changeVehicle(car.vehicleId);race=makeRace({laps:currentMode().laps,rivals:currentMode().rivals});race.order=standings(race,car);race.position=race.order.find(e=>e.id==='YOU').position;runId=Date.now()+'-'+Math.random().toString(36).slice(2);cupResult=null;finishResolved=false;}
/** Taller contextual: solo cuando Gael está junto a la entrada y no hay persecución. */
function workshopAvailable(){const pos=pedestrian.active?pedestrian:car;return canUseWorkshop({urban:urbanMode,onFoot:pedestrian.active,x:pos.x,z:pos.z,speed:car.speed,policeActive:police.active||ambushPatrols.some(p=>p.active),vehicleX:car.x,vehicleZ:car.z});}
function showWorkshop(){
 if(contactOpen||workshopOpen||collectionOpen||archiveOpen||settingsOpen||helpOpen||!started||paused)return;
 if(!workshopAvailable()){notice('TALLER · ACÉRCATE AL TALLER DEL CARMEL, DETENTE Y EVITA A LA POLICÍA');return;}
 workshopOpen=true;workshopFocus=document.activeElement;setPaused(true);ui.overlay.hidden=true;
 $('workshopOverlay').hidden=false;renderWorkshop();$('workshopClose').focus();
}
function closeWorkshop(){if(!workshopOpen)return;workshopOpen=false;$('workshopOverlay').hidden=true;setPaused(false);workshopFocus?.focus?.();}
function workshopTransaction(result,message){
 if(!result.ok){$('workshopMessage').textContent=result.reason;return;}
 // Persist first; a blocked/full storage must never debit without keeping the transaction.
 if(!saveSideStats(storage,result.next)){$('workshopMessage').textContent='ERROR DE GUARDADO · NO SE HA COBRADO';return;}
 sideStats=result.next;
 if(result.damage===0){car.damage=0;car.damageCooldown=0;car.damageEvents=0;}
 car.tune=tuneWithUpgrades(car.vehicleId,sideStats);updateSideMenu();renderWorkshop();renderHUD();
 $('workshopMessage').textContent=message+' · -'+result.cost+' ₧';
}
function renderWorkshop(){
 const id=car.vehicleId||'racer',levels=upgradeLevels(sideStats,id),cost=repairPrice(car),services=$('workshopServices');
 $('shopVehicle').textContent=getCar(id).name;$('shopCondition').textContent=damageCondition(car).health+'%';$('shopCredits').textContent=sideStats.credits+' ₧';
 services.replaceChildren();
 const service=(name,description,price,disabled,action)=>{
  const line=document.createElement('div');line.className='workshop-service';
  const left=document.createElement('div'),title=document.createElement('strong'),hint=document.createElement('p'),button=document.createElement('button');
  title.textContent=name;hint.textContent=description;left.append(title,hint);
  button.type='button';button.disabled=disabled;button.textContent=price===null?'MÁXIMO':price===0?'SIN DAÑOS':price+' ₧';
  button.setAttribute('aria-label',name+' · '+button.textContent);button.addEventListener('click',action);
  line.append(left,button);services.append(line);
 };
 service('REPARACIÓN GENERAL','Recupera motor, dirección y frenos tras impactos.',cost,cost===0||sideStats.credits<cost,()=>workshopTransaction(purchaseRepair(sideStats,car),'VEHÍCULO REPARADO'));
 for(const type of UPGRADE_TYPES){
  const level=levels[type.id],price=type.prices[level]??null;
  service(type.name+' · NIVEL '+level+'/2',`Puesta a punto de ${type.name.toLowerCase()} · +${Math.round(type.step*100)} % por nivel. Mejora permanente en este modelo.`,price,price===null||sideStats.credits<price,()=>workshopTransaction(purchaseUpgrade(sideStats,id,type.id),type.name+' MEJORADA'));
 }
}
/** Colección independiente: nunca cambia los datos de la campaña o saldo. */
function collectionAvailable(){return garageAvailable({urban:urbanMode,onFoot:pedestrian.active,x:car.x,z:car.z,speed:car.speed,policeActive:police.active||ambushPatrols.some(p=>p.active)});}
function showCollection(){
 if(contactOpen||collectionOpen||workshopOpen||archiveOpen||settingsOpen||helpOpen||!started||paused)return;
 if(!collectionAvailable()){notice('GARAJE · LLEVA EL COCHE AL CARMEL, DETENTE Y PIERDE A LA POLICÍA');return;}
 collectionOpen=true;collectionFocus=document.activeElement;setPaused(true);ui.overlay.hidden=true;
 $('collectionOverlay').hidden=false;renderCollection();$('collectionClose').focus();
}
function closeCollection(){if(!collectionOpen)return;collectionOpen=false;$('collectionOverlay').hidden=true;setPaused(false);collectionFocus?.focus?.();}
function parkCurrentVehicle(){
 const proposal=parkVehicle(vehicleCollection,car);
 if(!proposal.ok){$('collectionMessage').textContent=proposal.reason;return;}
 if(!saveCollection(storage,proposal.next)){$('collectionMessage').textContent='ERROR DE GUARDADO · NINGÚN CAMBIO';return;}
 vehicleCollection=proposal.next;renderCollection();$('collectionMessage').textContent=proposal.updated?'ESTADO DEL VEHÍCULO ACTUALIZADO':'VEHÍCULO AÑADIDO A TU COLECCIÓN';
}
function takeStoredVehicle(id){
 const proposal=swapParkedVehicle(vehicleCollection,car,id);
 if(!proposal.ok){$('collectionMessage').textContent=proposal.reason;return;}
 if(!saveCollection(storage,proposal.next)){$('collectionMessage').textContent='ERROR DE GUARDADO · NO SE HA CAMBIADO DE COCHE';return;}
 vehicleCollection=proposal.next;
 // Swap the active vehicle in place; the previous car's real damage is preserved.
 Object.assign(car,{vehicleId:id,damage:proposal.vehicle.damage,damageCooldown:0,damageEvents:0,speed:0,vx:0,vz:0,kmh:0,steer:0,wheel:0,wall:false,offroad:false});
 car.tune=tuneWithUpgrades(id,sideStats);renderer.changeVehicle(id);renderer.startCam=true;
 clearControls();renderCollection();renderHUD();
 $('collectionMessage').textContent='LISTO PARA SALIR · '+getCar(id).name+' · '+damageCondition(car).health+'%';
}
function renderCollection(){
 $('collectionCount').textContent=vehicleCollection.vehicles.length+' / '+GARAGE_CAPACITY;
 $('collectionCurrent').textContent=getCar(car.vehicleId).name+' · '+damageCondition(car).health+'%';
 const list=$('collectionVehicles');list.replaceChildren();
 const canPark=vehicleCollection.vehicles.length<GARAGE_CAPACITY||vehicleCollection.vehicles.some(v=>v.id===car.vehicleId);
 $('collectionPark').disabled=!canPark;$('collectionPark').textContent=vehicleCollection.vehicles.some(v=>v.id===car.vehicleId)?'ACTUALIZAR COCHE ACTUAL':'GUARDAR COCHE ACTUAL';
 for(const vehicle of vehicleCollection.vehicles){
  const row=document.createElement('div');row.className='collection-vehicle';
  const info=document.createElement('div'),name=document.createElement('strong'),hint=document.createElement('p'),button=document.createElement('button');
  name.textContent=getCar(vehicle.id).name;hint.textContent='CONDICIÓN '+(100-vehicle.damage).toFixed(0)+'% · '+['MOTOR','DIRECCIÓN','FRENOS'].map((label,i)=>{const levels=upgradeLevels(sideStats,vehicle.id);return label+' '+[levels.engine,levels.steering,levels.brakes][i]+'/2';}).join(' · ');info.append(name,hint);
  button.type='button';button.disabled=vehicle.id===car.vehicleId;button.textContent=button.disabled?'EN USO':'RECUPERAR';button.setAttribute('aria-label','Recuperar '+getCar(vehicle.id).name);
  button.addEventListener('click',()=>takeStoredVehicle(vehicle.id));row.append(info,button);list.append(row);
 }
 if(!vehicleCollection.vehicles.length){const msg=document.createElement('p');msg.className='collection-empty';msg.textContent='Todavía no tienes coches guardados. Conduce hasta este garaje y guarda el vehículo actual.';list.append(msg);}
}
function updateProfileUI(){
 $('pilotXp').textContent=profile.xp+' XP';$('pilotLevel').textContent=profile.xp>=700?'LEYENDA':profile.xp>=350?'PRO':profile.xp>=120?'PILOTO':'ROOKIE';
 $('pilotMedals').textContent=Object.values(profile.medals).length+' MEDALLAS · '+profile.cups+' COPAS';
 for(const option of $('themeSelect').options){const theme=THEMES.find(t=>t.id===option.value);option.disabled=profile.xp<theme.xp;}
 if(!unlockedThemes(profile).some(t=>t.id===profile.theme))profile.theme='classic';
 $('themeSelect').value=profile.theme;$('app').dataset.theme=profile.theme;
 const cup=cupActive();$('trackSelect').disabled=Boolean(cup);$('carSelect').disabled=Boolean(cup);
 $('cupStatus').hidden=!cup;$('newCupBtn').hidden=!cup;
 if(cup){const table=cupTable(cup);$('cupStatus').textContent=`WORLD CUP · RONDA ${table.round+1}/3 · ${table.points} PUNTOS · ${table.results.map(r=>r.track.toUpperCase()+' '+r.points+'PT').join(' · ')||'CAMPEONATO INICIADO'}`;}
 $('modeDescription').textContent=currentMode().desc;
 $('metricCars').textContent=String(race.rivals.length+1).padStart(2,'0');$('metricLaps').textContent=Number.isFinite(race.laps)?String(race.laps).padStart(2,'0'):'∞';$('metricAI').textContent=race.rivals.length?'IA':'SOLO';
 if(urbanMode){$('modeDescription').textContent=explorationMode()?'EXPLORACIÓN LIBRE · pistas, talleres y garaje':sideMode()?selectedActivity().title+' · desafío secundario':missionChapter(selectedChapter).title+' · misión '+String(selectedChapter).padStart(2,'0');$('metricCars').textContent='01';$('metricLaps').textContent='∞';$('metricAI').textContent='MISIÓN';}
 $('modeTag').textContent=mode==='free'?'▰ VUELTAS ILIMITADAS · PRACTICA LIBRE':mode==='time'?'▰ TIME ATTACK · SIN RIVALES':mode==='championship'?'▰ WORLD CUP · 3 CIRCUITOS':'▰ 8 PILOTOS · 3 VUELTAS';
 $('modeHUD').textContent=urbanMode?'BARCELONA · 1984':mode==='championship'?'WORLD CUP · '+(cupTable(cup)?.round+1||1)+'/3':currentMode().name+' · '+(race.rivals.length+1)+' PILOTO(S)';
 $('gapLabel').textContent=race.rivals.length?'SIGUIENTE COCHE':'OBJETIVO';
}

function showStoryBeat(beat){
 if(!beat||storyOpen||!started||paused)return false;
 if((!pedestrian.active&&car.kmh>3)||police.active||ambushPatrols.some(patrol=>patrol.active)){
  const radio=$('storyRadio');
  radio.textContent=beat.speaker+' · '+beat.text;
  radio.hidden=false;
  return false;
 }
 storyOpen=true;storyFocus=document.activeElement;clearControls();audio.pause(true);
 $('storySpeaker').textContent=beat.speaker;$('storyPlace').textContent=beat.place;
 $('storyTitle').textContent=beat.title;$('storyText').textContent=beat.text;
 $('storyOverlay').hidden=false;$('storyContinue').focus();return true;
}
function closeStoryBeat(){
 if(!storyOpen)return;storyOpen=false;$('storyOverlay').hidden=true;acc=0;
 audio.pause(paused);if(storyFocus?.isConnected)storyFocus.focus();else $('scene').focus({preventScroll:true});storyFocus=null;
}
function clearControls(){controls.clear();syncControls();}
function setPaused(value){paused=value;audio.pause(paused);ui.overlay.hidden=!paused;if(paused){clearControls();if(started){ui.introTitle.innerHTML=urbanMode?'EL CARMEL<br><em>EN PAUSA.</em>':'CARRERA<br><em>EN PAUSA.</em>';ui.start.innerHTML='CONTINUAR <span>↗</span>';ui.start.focus({preventScroll:true});}}$('pauseBtn').innerHTML=paused?'▶ <span>SEGUIR</span>':'Ⅱ <span>PAUSA</span>';}
function unpause(){
 if(mode==='championship'&&!profile.cup){beginCup(profile,$('carSelect').value);syncCupSelection();reset();updateProfileUI();savedBest=readRecord();}
 if(!started){recordStart(profile);storageSave();}
 started=true;hideHelp();setPaused(false);$('scene').focus({preventScroll:true});activateUrbanRun({urbanMode,sideMode:sideMode(),explorationMode:explorationMode(),mission,sideRun,damageEvents:car.damageEvents});updateCampaignUI();audio.cue('start');notice(explorationMode()?'EXPLORACIÓN LIBRE · BUSCA LAS PLACAS DORADAS':sideMode()?('DESAFÍO · '+selectedActivity().title):urbanMode?('GAEL VERENNE · '+missionChapter(selectedChapter).title):mode==='free'?'FREE RUN · SIN LÍMITE':'GREEN LIGHT · GO!');
}
function showHelp(){if(helpOpen||storyOpen||contactOpen||archiveOpen||workshopOpen||collectionOpen||settingsOpen)return;helpOpen=true;clearControls();ui.help.hidden=false;audio.pause(true);}
function hideHelp(){ui.help.hidden=true;helpOpen=false;audio.pause(paused);}
function togglePause(){if(!ui.finish.hidden)return;if(storyOpen){closeStoryBeat();return;}if(contactOpen){closeContactPanel();return;}if(archiveOpen){closeArchive();return;}if(collectionOpen){closeCollection();return;}if(workshopOpen){closeWorkshop();return;}if(settingsOpen){closeSettings();return;}if(helpOpen){hideHelp();return;}if(!started){unpause();return;}if(paused)unpause();else setPaused(true);}
function reset(){
 closeStoryBeat();clearControls();acc=0;$('storyRadio').hidden=true;clearObjectivePresentation();initRace();renderer.startCam=true;renderer.effects?.clear();ui.finish.hidden=true;
 if(started&&!paused)activateUrbanRun({urbanMode,sideMode:sideMode(),explorationMode:explorationMode(),mission,sideRun,damageEvents:car.damageEvents});
 if(paused&&started)ui.overlay.hidden=false;
 notice(explorationMode()?'EXPLORACIÓN REINICIADA':sideMode()?'DESAFÍO REINICIADO · '+selectedActivity().title:urbanMode?'MISIÓN REINICIADA · '+missionChapter(selectedChapter).title:'CARRERA REINICIADA · NUEVA PARRILLA');
}
function restartRace(){if(mode==='championship'&&!profile.cup)beginCup(profile,$('carSelect').value);if(cupActive()){syncCupSelection();}reset();updateProfileUI();storageSave();unpause();}
function backToGarage(){
 selectedChapter=campaign.nextChapter;sideSelected=false;freeExploration=false;updateSideMenu();
 if(cupActive())syncCupSelection();reset();updateProfileUI();started=false;paused=true;audio.pause(true);ui.finish.hidden=true;ui.overlay.hidden=false;
 ui.introTitle.innerHTML=urbanMode?'EL CARMEL<br><em>1984.</em>':'ELIGE<br>TU <em>COCHE.</em>';
 ui.start.innerHTML='INICIAR MOTOR <span>↗</span>';
 updateCampaignUI();
 clearControls();$('trackSelect').focus();
}
function updateCampaignUI(){
 const available=urbanMode&&(campaign.nextChapter>1||campaign.completed);
 $('newCampaignBtn').hidden=!available||started||sideMode()||explorationMode();
 $('campaignStatus').hidden=!urbanMode;
 $('campaignStatus').textContent=sideMode()?'DESAFÍO URBANO · NO ALTERA LA CAMPAÑA':explorationMode()?'EXPLORACIÓN LIBRE · SIN RELOJ':campaign.completed?'CAMPAÑA COMPLETADA · REPITE LA MISIÓN FINAL O INICIA UNA NUEVA':available?(campaignSaveOk?'PROGRESO GUARDADO':'SOLO EN ESTA SESIÓN')+' · CONTINUAR MISIÓN '+String(selectedChapter).padStart(2,'0'):(campaignSaveOk?'CAMPAÑA · MISIÓN 01':'MISIÓN 01 · GUARDADO NO DISPONIBLE');
 if(urbanMode){
  document.querySelector('.intro-index b').textContent=sideMode()?'DESAFÍO':explorationMode()?'LIBRE':'MISIÓN '+String(selectedChapter).padStart(2,'0');
  document.querySelector('.topline span:last-child').textContent=sideMode()?selectedActivity().title:explorationMode()?'EXPLORACIÓN LIBRE':'MISIÓN '+String(selectedChapter).padStart(2,'0')+' · '+missionChapter(selectedChapter).title;
  $('introStory').textContent=sideMode()?'Recorre Barcelona para completar el encargo. No altera el capítulo desbloqueado.':explorationMode()?'Explora los barrios del Carmel y conversa con sus habitantes a tu ritmo.':campaignBriefing(selectedChapter,campaign.finalChoice);
 }
 if(urbanMode&&!started)ui.start.innerHTML=sideMode()?'INICIAR DESAFÍO <span>↗</span>':explorationMode()?'EXPLORAR BARCELONA <span>↗</span>':available?'CONTINUAR MISIÓN '+String(selectedChapter).padStart(2,'0')+' <span>↗</span>':'INICIAR MOTOR <span>↗</span>';
}
function newCampaign(){
 if(started||!urbanMode)return;
 try{
  storage.setItem(CAMPAIGN_PROGRESS_KEY,JSON.stringify(hydrateCampaign(freshCampaign())));
 }catch{notice('NO SE PUDO REINICIAR LA CAMPAÑA · ALMACENAMIENTO BLOQUEADO');return;}
 campaign=hydrateCampaign(freshCampaign());campaignSaveOk=true;selectedChapter=1;sideSelected=false;freeExploration=false;
 reset();updateSideMenu();updateCampaignUI();renderHUD();notice('NUEVA CAMPAÑA · MISIÓN 01');
}
function finishRace(){
 if(finishResolved)return;finishResolved=true;
 audio.cue('finish');paused=true;started=false;audio.pause(true);clearControls();ui.overlay.hidden=true;
 ui.finish.hidden=false;
 const isCup=mode==='championship',isTime=mode==='time';
 ui.finishTitle.textContent=isTime?'CRONO FINAL':race.position===1?'¡VICTORIA!':'BANDERA A CUADROS';
 ui.finishPosition.textContent=isTime?'TIME ATTACK':String(race.position).padStart(2,'0')+' / '+String(race.rivals.length+1).padStart(2,'0');
 ui.finishTime.textContent=formatTime(race.playerFinish);
 $('finishSelection').textContent=`${currentMode().name} · ${getTrack().name} · ${getCar($('carSelect').value).name}`;
 ui.finishBoard.replaceChildren();
 for(const racer of race.finalResults){
  const line=document.createElement('div');line.className='finish-row'+(racer.id==='YOU'?' you':'');
  const label=document.createElement('span');label.textContent=String(racer.position).padStart(2,'0')+'  '+racer.name;
  const data=document.createElement('b');data.textContent=racer.finishTime===null?'EN PISTA':formatTime(racer.finishTime);
  line.append(label,data);ui.finishBoard.append(line);
 }
 const award=awardFinish(profile,{id:runId,mode,track:getTrack().id,car:$('carSelect').value,position:race.position,time:race.playerFinish,validBest:car.invalidLaps===0});
 let message=`+${award.xp} XP · ${award.newBest?'NUEVO MEJOR TIEMPO TOTAL':'TIEMPO REGISTRADO'}`;
 $('nextCupBtn').hidden=true;$('restartRaceBtn').hidden=false;$('restartRaceBtn').textContent='REPETIR CARRERA ↗';$('backToGarageBtn').textContent='CAMBIAR COCHE O PISTA ↗';
 if(isTime&&car.invalidLaps)message+=' · '+car.invalidLaps+' VUELTA(S) NO VÁLIDA(S)';
 if(isCup){
  cupResult=completeCupRound(profile,race.position,race.playerFinish);
  message+=` · COPA +${cupResult.results.at(-1).points} PUNTOS · ACUMULADO ${cupResult.points}`;
  if(cupResult.round<3){$('nextCupBtn').hidden=false;$('restartRaceBtn').hidden=true;}
  else{$('finishTitle').textContent='COPA FINALIZADA';$('restartRaceBtn').textContent='NUEVA COPA ↗';message+=` · ${cupResult.points} PUNTOS FINALES · ${cupResult.points>=25?'TROFEO DE ORO':cupResult.points>=17?'TROFEO DE PLATA':'TROFEO DE BRONCE'}`;}
 }
 $('rewardReport').textContent=message;
 storageSave();updateProfileUI();
}
function sideEnd(state,reason=''){
 clearObjectivePresentation();
 const activity=selectedActivity(),won=state==='won',next={...sideStats};
 // Reward claims are transactional: a failed storage write must not mutate the active run.
 const proposedRun={...sideRun};
 let stored=false;
 if(won&&awardSideRun(next,proposedRun)){
  stored=saveSideStats(storage,next);
  if(stored){sideStats=next;sideRun.claimed=true;}
 }
 paused=true;started=false;finishResolved=true;clearControls();audio.pause(true);ui.overlay.hidden=true;ui.finish.hidden=false;
 ui.finishTitle.textContent=won?'¡DESAFÍO COMPLETADO!':'ENCARGO FALLIDO';
 ui.finishPosition.textContent=won?'FINALIZADO / OK':'SIN RECOMPENSA';
 ui.finishTime.textContent=formatTime(sideRun.elapsed);
 $('finishSelection').textContent='BARCELONA 1984 · '+activity.title;
 ui.finishBoard.replaceChildren();
 const row=document.createElement('div');row.className='finish-row you';
 const label=document.createElement('span');label.textContent='CONTROLES SUPERADOS';
 const count=document.createElement('b');count.textContent=sideRun.index+' / '+activity.points.length;
 row.append(label,count);ui.finishBoard.append(row);
 $('rewardReport').textContent=won?(stored?`+${activity.reward} ₧ · SALDO: ${sideStats.credits} ₧ · RÉCORD: ${sideRecord(sideStats,activity.id).best?.toFixed(1)||'—'} s`:'DESAFÍO TERMINADO · NO SE PUDO GUARDAR LA RECOMPENSA'):(reason|| (activity.type==='fragile'&&sideRun.impacts>activity.maxImpacts?'DEMASIADOS IMPACTOS · CARGA DAÑADA':'TIEMPO AGOTADO · SIN RECOMPENSA'));
 $('restartRaceBtn').hidden=false;$('restartRaceBtn').textContent='REPETIR DESAFÍO ↗';
 $('nextCupBtn').hidden=true;$('backToGarageBtn').textContent='CAMBIAR DESAFÍO ↗';
 updateSideMenu();
}
function syncCupSelection(){
 const cup=cupActive();if(!cup)return;
 $('trackSelect').value=cupTrack(profile);$('carSelect').value=cup.car;
 selectTrack($('trackSelect').value);renderer.changeTrack();renderer.changeVehicle(cup.car);
}
function nextCupRound(){if(urbanMode&&selectedChapter<15&&mission.phase==='won'){selectedChapter++;reset();updateProfileUI();unpause();return;}if(!cupActive())return;syncCupSelection();reset();savedBest=readRecord();updateSelectionUI();updateProfileUI();storageSave();unpause();}
function selectMode(){
 mode=MODES.some(x=>x.id===$('modeSelect').value)?$('modeSelect').value:'arcade';
 if(mode==='championship'){
  if(!profile.cup)beginCup(profile,$('carSelect').value);
  syncCupSelection();
 }
 changeSelection();updateProfileUI();storageSave();
}
function resetCup(){
 if(mode!=='championship')return;
 if(!confirm('¿Reiniciar la copa actual y perder sus rondas guardadas?'))return;
 beginCup(profile,profile.cup?.car||$('carSelect').value);syncCupSelection();changeSelection();storageSave();notice('WORLD CUP REINICIADA');
}

function camera(){if(pedestrian.active){if(recenterPedestrianCamera(pedestrian)){renderer.startCam=true;notice('CÁMARA A PIE · CENTRADA DETRÁS DE GAEL');}return;}const name=renderer.nextCamera();notice('CÁMARA · '+name);}
function applyLighting(){
 const look=getLighting(lightingMode);
 renderer?.setLighting(lightingMode);
 $('app').dataset.lighting=lightingMode;
 const button=$('lightingBtn');button.innerHTML='☼ <span>'+look.label+'</span>';
 button.title='Cambiar iluminación de Barcelona: '+look.label+' (B)';
 button.setAttribute('aria-label','Iluminación de Barcelona: '+look.label+'. Cambiar con B');
 button.hidden=!urbanMode;
 $('lightingLabel').textContent=urbanMode?look.label+' · BARCELONA 1984':'';
 $('lightingLabel').hidden=!urbanMode;
}
function cycleLighting(){
 if(helpOpen||settingsOpen||contactOpen||archiveOpen||collectionOpen||workshopOpen)return;
 if(!urbanMode){notice('ILUMINACIÓN · DISPONIBLE EN BARCELONA');return;}
 lightingMode=nextLighting(lightingMode);applyLighting();
 if(!saveLighting({setItem:(k,v)=>storage.setItem(k,v)},lightingMode))notice('ILUMINACIÓN '+getLighting(lightingMode).label+' · NO SE PUDO GUARDAR');
 else notice('ILUMINACIÓN · '+getLighting(lightingMode).label);
}
function effectiveReducedMotion(){return settings.reducedMotion||Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);}
function persistSettings(){let ok=false;try{ok=saveSettings(storage,settings);}catch{}if(!ok)notice('AJUSTES NO GUARDADOS: ALMACENAMIENTO BLOQUEADO');}
function quality(){const i=qualityModes.findIndex(x=>x.id===settings.quality);settings.quality=qualityModes[(i+1)%qualityModes.length].id;applyQuality();persistSettings();notice('GRÁFICOS · '+settings.quality.toUpperCase());}
function applyQuality(){
 if(settings.quality==='auto')automaticQuality.reset();
 const scale=settings.quality==='auto'?automaticQuality.scale:qualityScale(settings.quality);
 if(renderer&&scale!==appliedScale){renderer.setQuality(scale);appliedScale=scale;}
 const label=qualityModes.find(x=>x.id===settings.quality)?.name||'AUTO';
 $('graphicsBtn').innerHTML='◇ <span>'+label+'</span>'; $('graphicsBtn').setAttribute('aria-label','Calidad gráfica: '+label);
}
const BIND_LABELS={throttle:'Acelerar',brake:'Frenar',left:'Girar izquierda',right:'Girar derecha',handbrake:'Derrapar'};
const codeName=code=>code==='Space'?'ESPACIO':code.startsWith('Key')?code.slice(3):code==='ShiftLeft'?'SHIFT IZQ':code==='ShiftRight'?'SHIFT DER':code.replace('Arrow','FLECHA ');
function showSettings(){
 if(settingsOpen)return;
 settingsFocus=document.activeElement;settingsOpen=true;clearControls();audio.pause(true);
 $('settingQuality').value=settings.quality;$('settingVolume').value=String(settings.audioVolume);$('settingSteering').value=String(settings.steeringSensitivity);$('settingScale').value=String(settings.hudScale);$('settingContrast').checked=settings.contrast;$('settingMotion').checked=settings.reducedMotion;
 $('bindingGrid').replaceChildren();$('settingsError').textContent='';
 for(const [action,label] of Object.entries(BIND_LABELS)){
  const lab=document.createElement('label');lab.htmlFor='bind-'+action;lab.textContent=label;
  const select=document.createElement('select');select.id='bind-'+action;select.dataset.action=action;select.setAttribute('aria-label','Tecla para '+label.toLowerCase());
  for(const code of BINDABLE_CODES){const o=document.createElement('option');o.value=code;o.textContent=codeName(code);select.append(o);}
  select.value=keymap[action];$('bindingGrid').append(lab,select);
 }
 $('settingsOverlay').hidden=false;$('settingsOverlay').querySelector('.settings-card').focus();
}
function closeSettings(){if(!settingsOpen)return;settingsOpen=false;$('settingsOverlay').hidden=true;audio.pause(paused||helpOpen);settingsFocus?.focus?.();}
function resetSettingsForm(){const defaults=normalizeSettings(null);$('settingQuality').value=defaults.quality;$('settingVolume').value=String(defaults.audioVolume);$('settingSteering').value=String(defaults.steeringSensitivity);$('settingScale').value=String(defaults.hudScale);$('settingContrast').checked=false;$('settingMotion').checked=false;for(const action of Object.keys(BIND_LABELS))$('bind-'+action).value=defaults.bindings[action];$('settingsError').textContent='';}
function commitSettings(){
 const next={version:1,quality:$('settingQuality').value,audioVolume:Number($('settingVolume').value),steeringSensitivity:Number($('settingSteering').value),hudScale:Number($('settingScale').value),contrast:$('settingContrast').checked,reducedMotion:$('settingMotion').checked,bindings:{}};
 for(const action of Object.keys(BIND_LABELS))next.bindings[action]=$('bind-'+action).value;
 if(!validateBindings(next.bindings)){$('settingsError').textContent='Cada función necesita una tecla propia y no reservada para interactuar.';return;}
 Object.assign(settings,normalizeSettings(next));Object.assign(keymap,settings.bindings);audio.setVolume(settings.audioVolume/100);clearControls();
 $('app').dataset.contrast=String(settings.contrast);$('app').dataset.hudScale=String(settings.hudScale);$('app').dataset.reducedMotion=String(settings.reducedMotion);renderer.setEffectsEnabled(effectsEnabled&&!effectiveReducedMotion());
 $('scene').setAttribute('aria-label','Carrera 3D. Controles personalizados configurables desde Ajustes.');
 automaticQuality.reset();appliedScale=-1;applyQuality();persistSettings();closeSettings();notice('AJUSTES DE ACCESIBILIDAD APLICADOS');
}

function effects(){effectsEnabled=!effectsEnabled;renderer.setEffectsEnabled(effectsEnabled&&!effectiveReducedMotion());$('fxBtn').setAttribute('aria-pressed',String(effectsEnabled));$('fxBtn').innerHTML=effectsEnabled?'✦ <span>FX ON</span>':'✧ <span>FX OFF</span>';try{storage.setItem('chase404.effects.v6',effectsEnabled?'on':'off')}catch{}notice(effectsEnabled?'EFECTOS VISUALES ACTIVADOS':'EFECTOS VISUALES DESACTIVADOS');}
async function sound(){try{const on=await audio.toggle();$('soundBtn').setAttribute('aria-pressed',String(on));$('soundBtn').innerHTML=on?'♫ <span>AUDIO ON</span>':'♫ <span>AUDIO OFF</span>';audio.pause(paused||helpOpen||settingsOpen||archiveOpen||contactOpen||collectionOpen||workshopOpen);}catch(e){notice(e.message.toUpperCase());}}
let cityMapOverview=false;
function toggleCityMap(){
 cityMapOverview=!cityMapOverview;
 const button=$('cityMapBtn');
 button.textContent=cityMapOverview?'VISTA DE CALLE':'MAPA GENERAL';
 button.setAttribute('aria-pressed',String(cityMapOverview));
 button.setAttribute('aria-label',cityMapOverview?'Volver al mapa de calles cercanas':'Ver mapa general de Barcelona');
 $('minimap').setAttribute('aria-label',cityMapOverview?'Mapa general de Barcelona':'Minimapa de calles cercanas');
 drawMap();
}

const ctx=ui.minimap.getContext('2d');
function drawNavigation(target,actor,loc){
 const now=performance.now();
 if(target&&target.kind!=='branch'){
  if(!navigationCache||navigationCache.target!==target||now>=navigationCache.until){
   navigationCache={target,until:now+450,points:roadPath(actor.x,actor.z,target.x,target.z)};
  }
  if(navigationCache.points.length>1){
   ctx.strokeStyle='#402e28';ctx.lineWidth=6;ctx.beginPath();
   navigationCache.points.forEach((point,index)=>{
    const [x,y]=loc([point.x,point.z]);
    if(index)ctx.lineTo(x,y);else ctx.moveTo(x,y);
   });
   ctx.stroke();ctx.strokeStyle='#ffd47a';ctx.lineWidth=3;ctx.stroke();
  }
 }
 for(const patrol of [police,...ambushPatrols]){
  if(!patrol.active)continue;
  ctx.fillStyle='#ff826d';ctx.beginPath();ctx.arc(...loc([patrol.agent.x,patrol.agent.z]),4,0,Math.PI*2);ctx.fill();
 }
}

function drawHeading(actor,loc){
 const [x,y]=loc([actor.x,actor.z]);
 ctx.save();ctx.translate(x,y);ctx.rotate(-actor.yaw);ctx.beginPath();
 ctx.moveTo(0,7);ctx.lineTo(-4.5,-5);ctx.lineTo(0,-3);ctx.lineTo(4.5,-5);ctx.closePath();
 ctx.strokeStyle='#201911';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff0bc';ctx.fill();ctx.restore();
}

function drawMap(){
 const c=ui.minimap,w=c.width,h=c.height,pad=20;
 if(urbanMode){
  const actor=pedestrian.active?pedestrian:car;
  const {locate:loc,scale}=cityMapView(w,h,actor,cityMapOverview);
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#243c3a';ctx.fillRect(0,0,w,h);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const [index,road] of CITY.streets.entries()){
   const width=cityMapOverview?4:Math.max(4,streetProfile(index).roadHalf*scale*2);
   ctx.beginPath();road.forEach((p,i)=>i?ctx.lineTo(...loc(p)):ctx.moveTo(...loc(p)));
   ctx.strokeStyle='#171f21';ctx.lineWidth=width+2;ctx.stroke();
   ctx.strokeStyle='#aaa28b';ctx.lineWidth=width;ctx.stroke();
  }
  ctx.fillStyle='#84ebd1';ctx.fillRect(...loc([WORKSHOP.x,WORKSHOP.z]).map(n=>n-3),6,6);
  ctx.fillStyle='#e9b97b';ctx.fillRect(...loc([CARMEL_GARAGE.x,CARMEL_GARAGE.z]).map(n=>n-4),8,8);
 // Personajes fijos (verde) y pruebas activas (ámbar): puntos geográficos ficticios.
 if(explorationMode())for(const job of STREET_JOBS){
  const [x,y]=loc([job.start.x,job.start.z]);
  ctx.fillStyle='#75d7ff';ctx.strokeStyle='#1f3541';ctx.lineWidth=1.5;
  ctx.fillRect(x-3,y-3,6,6);ctx.strokeRect(x-3,y-3,6,6);
 }
 if(explorationMode())for(const npc of CONTACTS){const stage=contactStage(sideStats,npc.id),[cx,cy]=loc([npc.x,npc.z]);ctx.fillStyle=stage==='done'?'#799e91':'#7decc0';ctx.strokeStyle='#18372e';ctx.lineWidth=2;ctx.fillRect(cx-4,cy-4,8,8);ctx.strokeRect(cx-4,cy-4,8,8);
  if(stage==='active'){const [ex,ey]=loc([npc.location.x,npc.location.z]);ctx.fillStyle='#ffb86f';ctx.beginPath();ctx.arc(ex,ey,5,0,Math.PI*2);ctx.fill();ctx.stroke();}
 }
 const found=new Set(cleanDiscoveries(sideStats.discoveries));
 for(const spot of DISCOVERIES){const [sx,sy]=loc([spot.x,spot.z]);ctx.fillStyle=found.has(spot.id)?'#608a80':'#f4cd73';ctx.strokeStyle='#17282f';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy,found.has(spot.id)?2.5:4.1,0,Math.PI*2);ctx.fill();ctx.stroke();}const target=explorationMode()?(streetJob?.job.stops[streetJob.index]??null):sideMode()?sideTarget(sideRun):missionTarget(mission);
 drawNavigation(target?.kind==='tail'&&suspect.active?suspect:target,actor,loc);
 const showDestination=(position,label)=>{
  const pin=cityMapTarget(loc([position.x,position.z]),w,h);
  ctx.fillStyle='#ff8060';ctx.strokeStyle='#fff0c5';ctx.lineWidth=2;ctx.beginPath();
  if(pin.outside){
   ctx.save();ctx.translate(pin.x,pin.y);ctx.rotate(pin.angle);
   ctx.moveTo(8,0);ctx.lineTo(-5,5);ctx.lineTo(-5,-5);ctx.closePath();ctx.restore();
  }else ctx.arc(pin.x,pin.y,6,0,Math.PI*2);
  ctx.fill();ctx.stroke();
  if(label){
   ctx.fillStyle='#fff0bc';ctx.font='bold 11px system-ui';
   ctx.fillText(label,pin.x+8,pin.y+3);
  }
 };
 if(target?.kind==='branch'){
  for(const [i,option] of target.alternatives.entries())showDestination(option,i===0?'A':'B');
 }else if(target)showDestination(target.kind==='tail'&&suspect.active?suspect:target);
 drawHeading(actor,loc);return;}
 const ps=Array.from({length:200},(_,i)=>sample(LENGTH*i/200));
 const minX=Math.min(...ps.map(p=>p.x)),maxX=Math.max(...ps.map(p=>p.x));
 const minZ=Math.min(...ps.map(p=>p.z)),maxZ=Math.max(...ps.map(p=>p.z));
 const scale=Math.min((w-pad*2)/(maxX-minX+28),(h-pad*2)/(maxZ-minZ+28));
 const loc=p=>[w/2+(p.x-(minX+maxX)/2)*scale,h/2+(p.z-(minZ+maxZ)/2)*scale];
 ctx.clearRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';
 for(const [size,color] of [[16,'#466c6e'],[9,'#c9d9d9'],[5,'#1e374a']]){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ps.forEach((p,i)=>i?ctx.lineTo(...loc(p)):ctx.moveTo(...loc(p)));ctx.closePath();ctx.stroke();
 }
 for(const rival of race.rivals){ctx.fillStyle='#9ad4ee';ctx.beginPath();ctx.arc(...loc(rival),3.2,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#ffd47a';ctx.shadowColor='#ffe2ad';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(...loc(car),5.6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle='#cbd6df';ctx.font='bold 11px monospace';ctx.fillText('START / FINISH',6,17);
}
function updateSelectionUI(){
 const track=getTrack(),spec=getCar($('carSelect').value),index=TRACKS.findIndex(t=>t.id===track.id)+1;$('app').dataset.world=urbanMode?'urban':'track';applyLighting();updateSideMenu();$('vehicleHealthRow').hidden=!urbanMode;$('workshopBtn').hidden=!urbanMode;$('workshopHint').hidden=true;$('collectionBtn').hidden=!urbanMode;$('collectionHint').hidden=true;$('archiveBtn').hidden=!urbanMode;$('cityMapBtn').hidden=!urbanMode;$('touchVehicle').hidden=!urbanMode;document.querySelector('.touch-actions').hidden=!urbanMode;$('discoveryHint').hidden=true;$('discoveryCollect').hidden=true;
 $('carType').textContent=spec.type;$('carDescription').textContent=spec.tag;
 const stats=[['POTENCIA','power'],['PUNTA','topSpeed'],['AGARRE','grip'],['DIRECCIÓN','steer']];$('carStats').replaceChildren();
 for(const [label,key] of stats){const row=document.createElement('label');row.className='garage-stat';const span=document.createElement('span');span.textContent=label;const meter=document.createElement('meter');meter.min=.75;meter.max=1.3;meter.value=spec.tune[key];meter.setAttribute('aria-label',label);row.append(span,meter);$('carStats').append(row);}
 if(urbanMode){$('headerTrack').textContent='EL CARMEL · BARCELONA';$('trackIndex').innerHTML='1984<span>/BCN</span>';$('trackName').textContent='EL CARMEL';$('trackKind').textContent='LADERA · TURÓ DE LA ROVIRA';$('trackDescription').textContent='EL CARMEL · BARCELONA · 1984';$('modeDescription').textContent='Recorre las calles de ladera del Carmel';$('modeTag').textContent='▰ EL CARMEL · BARCELONA · 1984';$('modeHUD').textContent='GAEL VERENNE · LA CINTA DEL TURÓ';$('metricCars').textContent='01';$('metricLaps').textContent='∞';$('metricAI').textContent='MISIÓN';$('modeSelect').value='free';$('modeSelect').disabled=true;$('clockHeading').textContent=freeExploration?'TIEMPO EXPLORANDO':'TIEMPO RESTANTE';$('recordLines').hidden=true;$('raceScore').hidden=true;$('raceTimerPanel').hidden=true;$('raceGapPanel').hidden=true;$('leaderboard').hidden=true;$('lapDataRow').hidden=true;$('sectorDataRow').hidden=true;$('minimap').setAttribute('aria-label',cityMapOverview?'Mapa general de Barcelona':'Minimapa de calles cercanas');$('cupStatus').hidden=true;$('newCupBtn').hidden=true;$('trackSelect').disabled=false;$('carSelect').disabled=false;$('scene').setAttribute('aria-label','Conducción 3D por El Carmel, Barcelona, 1984');updateCampaignUI();return;}
 $('modeSelect').disabled=false;$('clockHeading').textContent='TIEMPO DE VUELTA';$('recordLines').hidden=false;$('raceScore').hidden=false;$('raceTimerPanel').hidden=false;$('raceGapPanel').hidden=false;$('leaderboard').hidden=false;$('lapDataRow').hidden=false;$('sectorDataRow').hidden=false;$('minimap').setAttribute('aria-label','Minimapa del circuito');
 $('headerTrack').textContent=track.name;
 $('trackIndex').innerHTML=String(index).padStart(2,'0')+'<span>/03</span>';
 $('trackName').textContent=track.name;
 $('trackKind').textContent=track.subtitle.toUpperCase()+' · '+track.difficulty;
 $('trackDescription').textContent=`${track.subtitle} · ${Math.round(LENGTH)} m · ${track.difficulty}`;
 $('scene').setAttribute('aria-label',`Carrera 3D en ${track.name} con ${spec.name}`);
 updateCampaignUI();
}
function changeSelection(){
 if(started&&!paused)setPaused(true);
 if(cupActive()){ $('trackSelect').value=cupTrack(profile);$('carSelect').value=profile.cup.car; }
 const chosen=$('trackSelect').value;urbanMode=chosen==='barcelona';if(!urbanMode)selectTrack(chosen);else mode='free';
 const selected=getCar($('carSelect').value);
 renderer.setUrbanMode(urbanMode);if(!urbanMode)renderer.changeTrack();renderer.changeVehicle(selected.id);
 initRace();
 savedBest=readRecord();started=false;paused=true;clearControls();ui.finish.hidden=true;ui.overlay.hidden=false;
 ui.introTitle.innerHTML=urbanMode?'EL CARMEL<br><em>1984.</em>':'ELIGE<br>TU <em>COCHE.</em>';
 ui.start.innerHTML='INICIAR MOTOR <span>↗</span>';
 $('pauseBtn').innerHTML='▶ <span>SEGUIR</span>';
 updateSelectionUI();updateProfileUI();renderHUD();
 try{storage.setItem('chase404.track.v4',chosen);storage.setItem('chase404.car.v4',selected.id);}catch{}
 notice(urbanMode?`EL CARMEL · ${selected.name}`:`PARRILLA · ${getTrack().name} · ${selected.name}`);
}
function renderMissionReport(won){
 const chapter=missionChapter(selectedChapter);
 const report=missionReport({won,chapter:selectedChapter,elapsed:mission.elapsed,limit:chapter.limit,damage:car.damage||0,impacts:car.damageEvents||0,routeChoice:mission.routeChoice,finalChoice:mission.finalChoice,failure:ui.finishTitle.textContent});
 const entries=[['EVALUACIÓN',report.grade],['TIEMPO DISPONIBLE',formatTime(report.remaining)],['ESTADO DEL VEHÍCULO',Math.round(100-report.damage)+' %'],['IMPACTOS',String(report.impacts)]];
 if(report.consequence)entries.push(['DECISIÓN',report.consequence]);
 for(const [name,value] of entries){const row=document.createElement('div');row.className='finish-row';const label=document.createElement('span');label.textContent=name;const strong=document.createElement('b');strong.textContent=value;row.append(label,strong);ui.finishBoard.append(row);}
 const message=document.createElement('p');message.className='mission-report-summary';message.textContent=report.summary;ui.finishBoard.append(message);
 return report;
}
function showExplorationCapture(){
 clearControls();
 acc=0;
 paused=true;
 started=false;
 audio.pause(true);
 ui.overlay.hidden=true;
 ui.finish.hidden=false;
 ui.finishTitle.textContent='LA PATRULLA TE HA DETENIDO';
 ui.finishPosition.textContent='EXPLORACIÓN LIBRE';
 ui.finishTime.textContent=formatTime(urbanElapsed);
 ui.finishBoard.replaceChildren();
 $('finishSelection').textContent='BARCELONA · 1984';
 $('rewardReport').textContent='Al continuar volverás al punto de salida del Carmel. Las recompensas guardadas se conservan.';
 $('nextCupBtn').hidden=true;
 $('backToGarageBtn').textContent='VOLVER A PORTADA ↗';
 const restart=$('restartRaceBtn');
 restart.hidden=false;
 restart.textContent='VOLVER AL CARMEL ↗';
 restart.focus();
}
function missionEnd(won,{captured=false}={}){
 clearObjectivePresentation();
 if(won){
  campaign=advanceCampaign(campaign,selectedChapter,mission);
  campaignSaveOk=writeCampaign(storage,campaign);
 }
 paused=true;started=false;clearControls();audio.pause(true);
 ui.overlay.hidden=true;ui.finish.hidden=false;
 ui.finishTitle.textContent=missionFailureTitle({won,captured,chapter:selectedChapter,tailLost:mission.tailLost});
 ui.finishPosition.textContent='MISIÓN '+String(selectedChapter).padStart(2,'0')+(won?' / OK':' / FALLO');
 ui.finishTime.textContent=formatTime(mission.elapsed);
 $('finishSelection').textContent='GAEL VERENNE · EL CARMEL · OCTUBRE 1984';
 ui.finishBoard.replaceChildren();
 const report=renderMissionReport(won);
 let campaignReward=0,campaignRewardSaved=true;
 if(won){
  const nextStats={...sideStats,campaignRewards:[...(sideStats.campaignRewards||[])]};
  campaignReward=awardCampaignReward(nextStats,selectedChapter,report.grade);
  if(campaignReward){campaignRewardSaved=saveSideStats(storage,nextStats);if(campaignRewardSaved){sideStats=nextStats;updateSideMenu();}else campaignReward=0;}
 }
 $('rewardReport').textContent=won?campaignOutcome(mission)+(campaignReward?' · +'+campaignReward+' ₧ · SALDO: '+sideStats.credits+' ₧':campaignRewardSaved?'':' · RECOMPENSA NO GUARDADA'):'Reintenta la misión desde su primer objetivo.';
 if(won&&!campaignSaveOk){
  const warning=document.createElement('p');
  warning.className='mission-report-summary';
  warning.textContent='Avance conservado en esta sesión. El navegador no ha podido guardarlo.';
  ui.finishBoard.append(warning);
 }
 const next=$('nextCupBtn');
 next.hidden=!won||selectedChapter>=15;
 if(!next.hidden)next.textContent='SIGUIENTE · '+missionChapter(selectedChapter+1).title+' ↗';
 const restart=$('restartRaceBtn');
 restart.hidden=false;restart.textContent='REPETIR MISIÓN ↗';
 $('backToGarageBtn').textContent=won&&selectedChapter===15?'VOLVER A PORTADA ↗':'VOLVER AL GARAJE ↗';
 (next.hidden?restart:next).focus();
}
function renderHUD(){refreshDiscoveryHUD();refreshContactHUD();
 const walking=pedestrian.active;
 if($('app').dataset.onFoot!==String(walking)){
 $('app').dataset.onFoot=String(walking);
 $('touchGas').textContent=walking?'AVANZAR':'GAS';
 $('touchBrake').textContent=walking?'ATRÁS':'FRENO';
 $('touchSprint').textContent=walking?'CORRER':'DERRAPE';
 $('touchGas').setAttribute('aria-label',walking?'Avanzar':'Acelerar');
 $('touchBrake').setAttribute('aria-label',walking?'Retroceder':'Frenar o dar marcha atrás');
 $('touchSprint').setAttribute('aria-label',walking?'Correr':'Freno de mano');
 }
 const listener=walking?pedestrian:car;const district=soundDistrictAt(listener.x,listener.z,urbanMode);$('districtLabel').textContent=urbanMode?SOUND_DISTRICTS[district]+' · 1984':'ARCADE · 1984';ui.speed.textContent=pedestrian.active?'PIE':String(car.kmh).padStart(3,'0');ui.fill.style.width=(Math.min(100,car.kmh/((car.urban?35:73)*car.tune.topSpeed*3.6)*100)).toFixed(1)+'%';ui.gear.textContent=car.speed<-.3?'R':car.kmh<2?'N':Math.min(5,Math.floor(car.kmh/50)+1);ui.clock.textContent=urbanMode?formatTime(explorationMode()?urbanElapsed:sideMode()?sideRun.remaining:mission.remaining):formatTime(car.lapTime);ui.lap.textContent=String(car.lap).padStart(2,'0');ui.best.textContent=formatTime(savedBest??car.best);ui.last.textContent=formatTime(car.lastLap);ui.sector.textContent=String(car.gate+1).padStart(2,'0')+' / 04';ui.surface.textContent=car.wall?'IMPACTO':car.atStreetEdge?'BORDE DE CALLE':car.offroad?'GRAVA':slipstream(race,car)>.4?'REBUFO':'ASFALTO';ui.surface.style.color=car.offroad||car.wall?'#ffc181':'#fff';ui.fps.textContent=renderer.fps?renderer.fps+' FPS':'-- FPS';ui.model.textContent=(renderer.modelSource==='GLB'?'GLB · ':'3D · ')+getCar(urbanMode?car.vehicleId:$('carSelect').value).name;ui.model.title=renderer.modelError||'Modelo local sin dependencias de red';
 updateObjectivePresentation();if(urbanMode){$('workshopHint').hidden=!workshopAvailable();$('collectionHint').hidden=!collectionAvailable();const condition=damageCondition(car);$('vehicleHealth').textContent=condition.health+'%';$('vehicleHealth').style.color=condition.health<35?'#ff897e':condition.health<70?'#ffd18a':'#b6efc5';const damageCue=damageFeedback(car);const threatCue=pursuitThreat([police,...ambushPatrols],pedestrian.active?pedestrian:car);const warning=$('dangerIndicator');const alert=threatCue.level==='none'?speedWarning(police.heat):null;warning.hidden=damageCue.level==='good'&&threatCue.level==='none'&&!alert;warning.dataset.level=threatCue.level==='critical'||damageCue.level==='critical'?'critical':threatCue.level==='high'||damageCue.level==='high'?'high':'info';warning.textContent=threatCue.level!=='none'?threatCue.label+(damageCue.level!=='good'?' · '+damageCue.health+'% MOTOR':''):alert?.label??damageCue.label;const target=explorationMode()?(streetJob?.job.stops[streetJob.index]??null):sideMode()?sideTarget(sideRun):missionTarget(mission);$('missionHUD').hidden=false;$('missionObjective').title=pedestrian.active?'A PIE · E para subir al coche más cercano':'E para salir del coche cuando esté detenido';$('missionHUD').querySelector('strong').textContent=explorationMode()?'EXPLORACIÓN · BARCELONA 1984':sideMode()?selectedActivity().title:missionChapter(selectedChapter).title;$('missionObjective').textContent=explorationMode()?'ENCARGOS AZULES · ACÉRCATE DESPACIO Y PULSA U · PISTAS X':target?`${sideMode()?sideRun.index+1:mission.index+1}/${sideMode()?selectedActivity().points.length:missionChapter(selectedChapter).points.length} · ${sideMode()?'Control: '+target.name:target.text}${['stakeout','tail','evade','contact','rescue','investigate','extract','decision','precision-drive'].includes(target.kind)?' ('+Math.floor(mission.holdProgress)+'/'+target.hold+' s)':''}`:(sideMode()?sideRun.phase:mission.phase)==='won'?'OBJETIVO COMPLETADO':(sideMode()?sideRun.phase:mission.phase)==='lost'?'OBJETIVO FALLIDO':'Preparando misión';$('missionDistance').textContent=explorationMode()?discoveryProgress(sideStats).count+' / '+DISCOVERIES.length+' PISTAS':target?(target.kind==='tail'?Math.round(Math.hypot((pedestrian.active?pedestrian:car).x-suspect.x,(pedestrian.active?pedestrian:car).z-suspect.z)):sideMode()?Math.round(Math.hypot((pedestrian.active?pedestrian:car).x-target.x,(pedestrian.active?pedestrian:car).z-target.z)):missionDistance(mission,pedestrian.active?pedestrian:car))+' m'+(police.active?' · POLICÍA EN PERSECUCIÓN':police.heat>0?' · ALERTA':''):'--';}else $('missionHUD').hidden=true;
 drawStreetJobHUD();
 ui.position.textContent=String(race.position).padStart(2,'0');ui.positionTotal.textContent=String(race.rivals.length+1).padStart(2,'0');
 ui.raceLap.textContent=String(Math.min(Number.isFinite(race.laps)?race.laps:99,car.lap)).padStart(2,'0');ui.raceLaps.textContent=Number.isFinite(race.laps)?String(race.laps).padStart(2,'0'):'∞';
 ui.raceClock.textContent=formatTime(race.elapsed);
 const gap=positionDelta(race,car);ui.gap.textContent=!race.rivals.length?(mode==='free'?'LIBRE':'MEJOR TIEMPO'):gap===null?'LÍDER':Math.round(gap)+' m';
 if(!urbanMode){
 ui.list.replaceChildren();
 for(const item of race.order.slice(0,8)){
  const row=document.createElement('div');row.className='leader-row'+(item.id==='YOU'?' is-you':'');
  const pos=document.createElement('span');pos.textContent=String(item.position).padStart(2,'0');
  const name=document.createElement('b');name.textContent=item.name;
  const state=document.createElement('small');state.textContent=item.finishTime!==null?'META':item.id==='YOU'?String(car.kmh)+' km/h':Math.round(race.rivals.find(r=>r.id===item.id).kmh)+' km/h';
  row.append(pos,name,state);ui.list.append(row);
 }
 }
 drawMap();}
function toggleVehicle(){
 if(!urbanMode||!started||paused||helpOpen||contactOpen||archiveOpen||workshopOpen||collectionOpen||settingsOpen)return;
 if(pedestrian.active){
  const vehicle=enterVehicle(pedestrian,car,streetTraffic);
  if(!vehicle){notice('ACÉRCATE A UN VEHÍCULO DETENIDO');return;}
  car.tune=tuneWithUpgrades(car.vehicleId,sideStats);
  renderer.changeVehicle(car.vehicleId);
  notice('GAEL · '+getCar(car.vehicleId).name+' · VEHÍCULO RECUPERADO');
 }else{
  const traffic=[...streetTraffic,...(police.active?[police.agent]:[]),
   ...ambushPatrols.filter(p=>p.active).map(p=>p.agent)];
  if(!exitVehicle(pedestrian,car,traffic)){
   notice(Math.abs(car.speed)>.8?'DETÉN EL COCHE ANTES DE BAJAR':'SALIDA BLOQUEADA · APARCA CON ESPACIO PARA ABRIR LA PUERTA');
   return;
  }
  notice('GAEL · A PIE · WASD SEGÚN CÁMARA · ESPACIO CORRER · C RECENTRAR · E SUBIR');
 }
 clearControls();renderHUD();
}
function attachTouch(id,key){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch{}controls.pointerDown(e.pointerId,key);syncControls();});for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{controls.pointerUp(e.pointerId);syncControls();});}
function bindEvents(){
 $('streetJobBtn').addEventListener('click',offerStreetJob);
 $('cityMapBtn').addEventListener('click',()=>{toggleCityMap();$('scene').focus({preventScroll:true});});
 $('newCampaignBtn').addEventListener('click',newCampaign);
 $('storyContinue').addEventListener('click',closeStoryBeat);
 $('contactJournalBtn').addEventListener('click',contactJournal);$('contactInteract').addEventListener('click',contactInteract);$('contactClose').addEventListener('click',closeContactPanel);$('contactContinue').addEventListener('click',closeContactPanel);
 $('touchVehicle').addEventListener('click',toggleVehicle);$('touchInteract').addEventListener('click',contactInteract);$('touchCollect').addEventListener('click',collectNearbyDiscovery);$('touchJournal').addEventListener('click',contactJournal);$('archiveBtn').addEventListener('click',showArchive);$('archiveClose').addEventListener('click',closeArchive);$('archiveContinue').addEventListener('click',closeArchive);$('discoveryCollect').addEventListener('click',collectNearbyDiscovery);
 $('collectionBtn').addEventListener('click',showCollection);$('collectionClose').addEventListener('click',closeCollection);$('collectionContinue').addEventListener('click',closeCollection);$('collectionPark').addEventListener('click',parkCurrentVehicle);
 $('workshopBtn').addEventListener('click',showWorkshop);$('workshopClose').addEventListener('click',closeWorkshop);$('workshopContinue').addEventListener('click',closeWorkshop);
 $('exploreBtn').addEventListener('click',()=>{
  if(started&&!paused)return;
  freeExploration=!freeExploration;sideSelected=false;reset();updateProfileUI();updateSideMenu();updateCampaignUI();renderHUD();
  notice(freeExploration?'EXPLORACIÓN LIBRE SELECCIONADA · SIN LÍMITE':'CAMPAÑA PRINCIPAL');
 });
 $('sideBtn').addEventListener('click',()=>{
  if(started&&!paused)return;
  sideSelected=!sideSelected;freeExploration=false;reset();updateProfileUI();updateSideMenu();updateCampaignUI();
  notice(sideSelected?'DESAFÍO ACTIVO · NO ALTERA LA CAMPAÑA':'CAMPAÑA PRINCIPAL');
 });
 $('sideSelect').addEventListener('change',()=>{
  if(started&&!paused){$('sideSelect').value=selectedSideId;return;}
  selectedSideId=getSideActivity($('sideSelect').value).id;
  reset();updateProfileUI();updateSideMenu();updateCampaignUI();notice('DESAFÍO SELECCIONADO · '+selectedActivity().title);
 });
 $('settingsBtn').addEventListener('click',showSettings);$('closeSettings').addEventListener('click',closeSettings);$('saveSettings').addEventListener('click',commitSettings);$('resetSettings').addEventListener('click',resetSettingsForm);
 $('settingsOverlay').addEventListener('click',e=>{if(e.target===$('settingsOverlay'))closeSettings();});
 ui.start.addEventListener('click',unpause);$('trackSelect').addEventListener('change',changeSelection);$('carSelect').addEventListener('change',changeSelection);$('pauseBtn').addEventListener('click',togglePause);$('resetBtn').addEventListener('click',reset);$('cameraBtn').addEventListener('click',camera);$('graphicsBtn').addEventListener('click',quality);$('soundBtn').addEventListener('click',sound);$('fxBtn').addEventListener('click',effects);$('lightingBtn').addEventListener('click',cycleLighting);
 $('modeSelect').addEventListener('change',selectMode);$('themeSelect').addEventListener('change',()=>{if(changeTheme(profile,$('themeSelect').value)){storageSave();updateProfileUI();notice('ESTILO DESBLOQUEADO · '+profile.theme.toUpperCase());}});$('newCupBtn').addEventListener('click',resetCup);$('nextCupBtn').addEventListener('click',nextCupRound);
 $('restartRaceBtn').addEventListener('click',restartRace);$('backToGarageBtn').addEventListener('click',backToGarage);$('helpBtn').addEventListener('click',showHelp);$('closeHelp').addEventListener('click',hideHelp);$('closeHelpBottom').addEventListener('click',hideHelp);
 ui.help.addEventListener('click',e=>{if(e.target===ui.help)hideHelp();});
 document.addEventListener('keydown',e=>{
  if(storyOpen){if(['Escape','Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)closeStoryBeat();}else if(e.code==='Tab'){e.preventDefault();$('storyContinue').focus();}return;}
  if(contactOpen){if(e.code==='Escape'||e.code==='KeyN'||e.code==='KeyJ'){e.preventDefault();closeContactPanel();return;}
   if(e.code==='Tab'){const focusables=[...$('contactOverlay').querySelectorAll('button:not(:disabled)')];const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
   return;}
  if(archiveOpen){if(e.code==='Escape'||e.code==='KeyI'){e.preventDefault();closeArchive();return;}
   if(e.code==='Tab'){const focusables=[...$('archiveOverlay').querySelectorAll('button:not(:disabled)')],first=focusables[0],last=focusables.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
   return;
  }
  if(collectionOpen){if(e.code==='Escape'||e.code==='KeyY'){e.preventDefault();closeCollection();return;}if(e.code==='Tab'){const focusables=[...$('collectionOverlay').querySelectorAll('button:not(:disabled)')];const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}
  if(workshopOpen){if(e.code==='Escape'||e.code==='KeyT'){e.preventDefault();closeWorkshop();return;}if(e.code==='Tab'){const focusables=[...$('workshopOverlay').querySelectorAll('button:not(:disabled)')];const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}
  if(settingsOpen){
   if(e.code==='Escape'){e.preventDefault();closeSettings();return;}
   if(e.code==='Tab'){
    const focusables=[...$('settingsOverlay').querySelectorAll('button,select,input:not([disabled])')].filter(x=>!x.disabled);
    const first=focusables[0],last=focusables.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
   }
   return;
  }
  if(e.target?.matches('select,input,textarea'))return;
  const code=e.code;
  if(!shortcutAllowed(code,{paused,helpOpen,started,focusedControl:Boolean(e.target?.closest?.('button,[role=button]'))}))return;
  const action=actionForKey(code,keymap);
  if(action||['KeyC','KeyR','KeyP','Escape','KeyM','KeyH','KeyG','KeyF','KeyO','KeyE','KeyT','KeyY','KeyI','KeyX','KeyN','KeyJ','KeyB','KeyU'].includes(code))e.preventDefault();
  if(action){if(!paused&&!…13080 tokens truncated…va los récords, mejoras, garaje, secretos y la campaña anterior.
- Conversaciones y entradas del diario renderizadas usando `textContent`, no HTML inyectado.

### Tests & limitations
- 214/214 pruebas automatizadas, comprobación de sintaxis JS, 6/6 GLB, posiciones cercanas a calles y referencias HTML.
- Servidor HTTP local responde; Chromium sin sesión visual WebGL fiable en este entorno. Falta validar interacciones y FPS en dispositivos reales.
- PNJ geométricos sin animación ni voces; no altera la historia principal. ALPHA, publicación GitHub no autorizada.
- Ver `QA_FASE_5_6.md`.

## 0.8.4 — Fase 5.5 · Secretos de Barcelona (2026-10-12)

### Added
- Ocho archivos originales de misterio urbano (El Carmel, Turó, Guinardó, Gràcia, Eixample x2, puerto y Montjuïc), placas procedimentales 3D y marcadores diferenciados en el minimapa.
- Modo **EXPLORACIÓN LIBRE** sin objetivo ni límite de campaña para recorrer los barrios y descubrir las pistas a pie.
- **ARCHIVO DE LA CIUDAD** con relatos, pista para localizar lugares, porcentaje registrado y premios.
- Recogida contextual con X y botón táctil; botón E táctil para salir del coche y volver a subir.
- Recompensas: 45 ₧ por pista y 180 ₧ extra por ocho pistas, solo una vez por hallazgo.

### Compatibility / Fixed
- Almacenamiento atómico con `chase404.side.v1` compartido por mejoras, saldo, récords y colección de hallazgos; lectura compatible con v0.8.3.
- Un punto de Montjuïc fuera del vial detectado por los tests se trasladó a un acceso transitable según la malla de carreteras.
- Desplazamiento vertical del menú en pantallas pequeñas para que la nueva opción siga accesible.
- La detención policial en exploración libre devuelve a Gael al inicio, sin registrar derrota de campaña.

### Tests & limitations
- 204/204 tests Node, sintaxis JavaScript, 6/6 GLB, IDs HTML y conexiones estáticas de interfaz.
- No verificado visualmente en WebGL ni en Windows/Linux; no hay documentos reales y los relatos son ficción original.
- QA gate pendiente; **ALPHA**, sin publicación en GitHub. Ver `QA_FASE_5_5.md`.

## 0.8.3 — Fase 5.4 · Actividades urbanas (2026-10-12)

### Added
- Selector de actividades secundarias desde el menú BCN; mantiene la campaña de 15 capítulos y la actividad original.
- Contrarreloj «La ronda de los miradores»: cuatro controles, 310 segundos, 180 ₧.
- Transporte delicado «La cinta de cristal»: tres controles, 410 segundos, 235 ₧, máximo un impacto mecánico registrado tras iniciar el encargo.
- Pantalla de resultados de desafío con tiempo, controles y recompensa o causa de derrota.
- Mejor tiempo y completados independientes para cada actividad; el saldo se comparte con el taller y las mejoras.

### Changed / Fixed
- Mismo `chase404.side.v1` para conservar el guardado de v0.8.2 sin migraciones destructivas.
- El contador global no aumenta erróneamente el historial de «El recado del taller» al jugar otros desafíos.
- El segundo impacto del transporte delicado termina el encargo aunque ocurra en el primer frame simulado.
- Premios de una ejecución no se pueden reclamar dos veces; la pantalla indica si no pudo guardarse el premio.
- Los puntos están situados sobre carreteras de la malla urbana existente.

### Validation / Limitations
- Node: comprobación de sintaxis, tests automatizados, seis GLB y estructura estática de la UI.
- Faltan navegador/WebGL interactivo, prueba jugable completa, equilibrado con volante/teclado y FPS Windows/Linux.
- Chromium de este entorno rechaza incluso `file:///` con `ERR_BLOCKED_BY_ADMINISTRATOR`; el servidor local tampoco ha sido accesible.
- El transporte delicado registra impactos mecánicos; no incluye paquete físico visible, animaciones ni interfaz de mecánico.
- **Estado: ALPHA. Sin publicar en GitHub.**

## 0.8.2 — Fase 5.3 · Garaje Verenne (2026-10-12)

### Added
- Garaje del Carmel con edificio procedimental, marcador ámbar en minimapa y acceso contextual Y / botón.
- Colección local de hasta seis coches diferentes, saneamiento de datos y recuperaciones gratuitas.
- Modal dedicado, estado de condición por vehículo y niveles de mejoras asociados a cada modelo.
- Intercambio atómico: guarda los daños del coche que dejas antes de activar el vehículo elegido.
- Archivo `QA_FASE_5_3.md` y 7 pruebas adicionales de economía/colección/persistencia.

### Verified
- Node.js 182/182 pruebas automáticas, comprobación de sintaxis, seis GLB y 127 IDs HTML únicos.

### Known limitations
- Navegador Chromium bloqueado por política de administración al visitar servidor local; el QA jugable y métricas de FPS quedan pendientes.
- Sin interior de garaje, compra/venta de coches ni visualización física de todos los vehículos aparcados.

## 0.8.1 — Fase 5.2 · Taller del Carmel (2026-10-12)

### Added
- Taller 3D reconocible en El Carmel, acceso contextual con T/botón y minimapa.
- Reparación integral por coste variable y tres mejoras (motor, dirección, frenos) de hasta dos niveles por modelo.
- Menú interactivo con saldo, estado, precios, limitaciones y mensajes de compra.
- Extensión saneada del guardado `chase404.side.v1` preservando progreso v0.8.0; mejoras permanentes por coche urbano.
- Pruebas de saldo, daños, compra máxima, fallos de guardado, migración y física arcade.

### Fixed
- Los ingresos del encargo secundario no se mantienen en memoria si falla el guardado local.

### Known limitations
- Pruebas de navegador real bloqueadas por la política del entorno; FPS y jugabilidad completa en Windows/Linux pendientes.
- Taller simplificado, sin interior 3D ni mecánicos animados.

## 0.8.0 — Fase 5.1 (2026-10-12)

- Added: encargo secundario del taller en El Carmel, tres entregas y límite.
- Added: saldo ficticio, mejor tiempo y estadísticas locales versionadas independientes de la campaña.
- Added: pruebas de vencimiento, finalización y saneamiento de estadísticas.
- Known: comprobación jugable visual pendiente.

## 0.7.4 — Fase 4.15 · Barcelona no perdona

### Added
- Misión 15, dos rutas según la decisión guardada de la misión 14 y dos epílogos diferentes.
- Persecución final con patrullas, rescate/recuperación a pie y encuentro con Salvat.
- Pruebas automatizadas de ambos desenlaces, validación del guardado y límite de tiempo.

### Fixed
- Los objetivos de evasión y extracción intermedios avanzan de etapa sin terminar prematuramente la misión.
- Botón de continuar disponible de la misión 14 a la 15.

### Known limitations
- Interacciones narrativas sin personajes 3D ni cinemáticas; QA visual y rendimiento pendientes.

## 0.7.0 — Fase 4.11 · El precio del rescate

### Added
- Misión 11: acceso al almacén, rescate a pie cronometrado y huida hasta un refugio.
- Dos patrullas aparecen tras rescatar al testigo.
- Objetivo de extracción que exige conducir y perder la proximidad policial.
- Pruebas de rescate, extracción, derrota y progresión.

### Known limitations
- El testigo todavía se representa mediante el objetivo interactivo; no existe NPC 3D ni traslado físico de pasajero.
- Prueba visual de navegador y FPS en Windows/Linux pendientes.

## 0.6.9 — Fase 4.10 · La voz de Clara
- Added: misión 10 con encuentro a pie y 5 segundos de contacto.
- Added: cuatro pruebas de la interacción y finalización.
- Changed: progresión y desenlace de la campaña hasta el capítulo 10.
- Known: diálogo representado por HUD y relato, sin personaje 3D independiente.

## 0.6.8 — Fase 4.9 — Los testigos de la noche (2026-10-12)

### Added
- Misión 09 con objetivo intermedio distinto para AVENIDA OESTE y CALLE DE SERVICIO.
- Persistencia local versionada de la elección tomada al completar la misión 08.
- Validación y fallback ante guardados corruptos o almacenamiento bloqueado.
- Cinco nuevas pruebas para ramificación, finalización y persistencia.

### Changed
- Botón de continuación de la campaña disponible hasta la misión 09.
- Mensaje narrativo de misión 09 y eliminación de duplicación en el final de misión 08.

### Known limitations
- Las consecuencias consisten en objetivos y texto distintos; todavía no hay NPC ni escenas animadas.
- Campaña desbloqueada en la sesión actual; no se implementa aún un selector de capítulos persistente.
- Pendientes prueba visual WebGL, FPS y ejecución Windows/Linux.

## 0.6.7 — Fase 4.8 — La emboscada (2026-10-12)

### Added
- Misión 08 «La emboscada», con dos patrullas de evento y rutas alternativas por avenida oeste y calle de servicio.
- Objetivo de evasión: llegar al refugio y mantener al menos 75 metros de separación durante cinco segundos.
- Indicadores de objetivos para bifurcación y progreso de evasión.
- Cuatro pruebas nuevas de misión y rutas.

### Changed
- Progresión de campaña y botones de continuación extendidos hasta misión 08.

### Known limitations
- Las patrullas reutilizan IA básica; no existe comportamiento táctico coordinado ni señalización de elección de ruta más allá del minimapa.
- Pruebas interactivas visuales, FPS y ejecución Windows/Linux pendientes.

## 0.6.4 — Fase 4.5 — Montjuïc y misión 05 (2026-10-11)

### Added
- Acceso ficticio desde los muelles a Montjuïc con carreteras serpenteantes, desnivel, mirador, arbolado y fortificación simplificada.
- Misión 05 «La última curva» con tres destinos, tiempo límite de 340 segundos y nuevo avance narrativo.
- Pruebas de rutas, terreno, misión 05 y compatibilidad con el capítulo 04.

### Changed
- Expansión de terreno y límites de ciudad; actualización del test de extensiones para no fijar los límites anteriores.
- Progresión del botón de siguiente misión hasta el capítulo 05.

### Known limitations
- Distrito estilizado y ficticio, no réplica histórica.
- Sin test interactivo completo de navegador ni mediciones FPS en Windows/Linux.

## 0.5.4 — Fase 3.5 (ALPHA)
- Added: estado a pie para Gael Verenne, desplazamiento por el barrio y control E para salir/entrar en vehículos detenidos.
- Added: avatar 3D low-poly local y seguimiento de cámara.
- Added: cuatro tests de transiciones y seguridad de interacción.
- Changed: HUD y minimapa permiten representar a Gael caminando.
- Known: modelo provisional, sin animación de puertas o cambio de física según coche tomado; QA visual pendiente.

## 0.5.3 — 2026-10-11 (ALPHA, Fase 3.4)

### Added
- Daños mecánicos acumulativos en El Carmel, límites, cooldown y HUD de condición.
- Impactos contra vehículos y barreras afectan aceleración, dirección y frenada.
- Pruebas unitarias de daño, reparación por reinicio y aislamiento respecto a circuitos.

### Limitations
- Sin deformación visual ni taller; revisión interactiva real pendiente.

## 0.5.1 — 2026-10-11 (ALPHA, Fase 3.2)

### Added
- Primera persecución policial al circular a velocidad excesiva durante varios segundos.
- Mecánica básica de detención/escape y avisos de policía durante misión urbana.
- Pruebas automatizadas de IA policial.

### Changed
- Tráfico con aceleración y frenada progresivas, evaluación de proximidad sin depender del orden y cesión simplificada en extremos de vía.
- Suite de pruebas ampliada a 82.

### Limitations
- Sin navegación policial por calles, semáforos reales o colisiones entre vehículos.
- Inspección visual de Fase 2 pendiente. No es release estable.

## 0.5.0 — 2026-10-11 (ALPHA, primera iteración de Fase 3)

### Added
- Tráfico determinista de siete vehículos en El Carmel, con rutas bidireccionales y pausa cercana al jugador.
- Tres pruebas automatizadas de tráfico y documento QA de transición.

### Changed
- Render de vehículos urbanos ajustado a la elevación del terreno.
- Conservados los circuitos y modos anteriores.

### Limitations
- La Fase 2 continúa pendiente de validación visual y de rendimiento.
- No hay todavía física de colisiones del tráfico, semáforos ni IA policial.

## v0.4.0 — Fase 1 · 2026-10-11
- Protagonista rebautizado a Gael Verenne.
- Nueva misión urbana jugable `La cinta del Turó`: tres destinos en orden, cuenta atrás, victoria, derrota y reinicio.
- Señalización del objetivo activo en minimapa y panel de misión.
- Preservados los circuitos y los seis modelos GLB de la base v0.3.0.
- Nuevas pruebas unitarias para el estado de misión.

## v0.7.3 — 2026-10-11 · Sentido visual de los controles
- Corregido el sentido de giro para que A/← vaya a la izquierda y D/→ a la derecha en pantalla.
- Añadida comprobación de integración del giro derecho con la asignación predeterminada.
- 65/65 pruebas Node PASS.

## v0.7.2 — 2026-10-11 · Respuesta de dirección
- Corregido el contravolante automático que reducía la respuesta mientras el jugador mantenía una tecla de giro.
- Aumentada moderadamente la autoridad de dirección; se conserva la estabilización al soltar el control.
- Prueba reforzada para confirmar que D y la entrada `right` giran el coche hacia la derecha con desplazamiento visible.
- 65 pruebas Node; conducción WebGL/GPU real aún pendiente de validación manual.

## v0.7.1 — 2026-10-11 · Hotfix de controles y conducción
- Ajustado comportamiento arcade de dirección y derrape para prevenir virajes excesivamente bruscos y deslizamientos persistentes.
- Mejora de recuperación tras impactos contra barreras; prioridad de frenada frente a aceleración simultánea.
- Nuevo módulo `src/controls.js` con estados independientes por tecla y puntero, sin liberaciones prematuras cuando varias entradas activan la misma acción.
- Selector de sensibilidad (75/100/125 %) en el menú de ajustes, con guardado local y valor predeterminado 100 %.
- Proyección a pista acelerada mediante segmentos próximos y respaldo global; iteraciones físicas más tolerantes a FPS bajos.
- Nuevas pruebas de control, física y geometría. 64/64 pruebas Node, 91/91 UI simulada, 22/22 HTTP.
- Sin validación de conducción WebGL real, GPU ni equipos físicos; no publicado en GitHub.

## v0.7.0 — 2026-10-11 · Fase 7 / Rendimiento y accesibilidad
- Nuevo panel de AJUSTES, accesible con botón o tecla O. Se detiene la simulación sin descartar la carrera.
- Reasignación validada y persistente de teclas principales; flechas como alternativa, controles táctiles conservados.
- Contraste reforzado, tamaños de HUD 90–120% y movimiento reducido (partículas 3D y capas FX desactivadas).
- Calidad AUTO predeterminada con bajada y recuperación escalonada de resolución según FPS y periodos de espera para impedir cambios constantes.
- Evita dibujar coches muy lejanos situados detrás de la niebla; física, IA y clasificación no cambian.
- Preferencias normalizadas y almacenadas localmente, con recuperación segura si el perfil está corrupto.
- 50 pruebas Node y 83 comprobaciones de interfaz simulada; intento de Chromium WebGL real documentado como bloqueado.
- Conservados seis coches GLB, tres circuitos, cuatro modos, sonidos, progresión, récords y lanzadores.
- No publicado en GitHub. FPS y compatibilidad real Windows/Linux siguen sin verificarse.

## v0.6.0 — 2026-10-11 · Fase 6: Arcade Remix (build de prueba)

### Implementado
- Remasterización de los seis GLB locales: faldones, grille, luces, detalles aerodinámicos y colores de equipo; generador reproducible sin librerías externas.
- Identidad visual compartida en las tres pistas: puestos de comisarios, grandes mástiles, señales, monumentos y nubes 3D geométricas.
- Cielo de color específico por pista, contraste del sol ajustado en el shader de WebGL y detalles ambientales.
- Nueva capa de efectos físicos: polvo de derrape de geometría reutilizada, con límite de partículas y limpieza al cambiar de circuito.
- Efectos periféricos de velocidad e impacto, opción FX (botón y tecla F), persistencia local y respeto a `prefers-reduced-motion` para efectos de pantalla.
- Audio procedural Web Audio con motor multicapa, viento, neumáticos, señales de salida/vuelta/récord/colisión/meta; audio explícitamente opt-in, sin archivos de terceros.
- Estudio opcional de Blender para importar cualquier GLB, configurar luces/cámara y guardar un proyecto editable.
- Solucionada permanencia del sonido al volver al garaje; optimizado audio en estado de pausa.
- Pruebas nuevas de audio, efectos y dibujo de partículas; ampliado smoke test de botones FX.

### Limitaciones conocidas
- El navegador de Chromium del entorno bloquea localhost; render WebGL real y audio real escuchado pendientes de comprobación de usuario.
- Blender no está instalado aquí; el script se validó sintácticamente, no ejecutado dentro de Blender.
- No hay música compuesta por pistas, reflejos reales ni partículas transparentes; diseño deliberadamente low-poly.
- No publicado en GitHub.

# CHANGELOG — DAYTONA 404

## [0.5.0] — 2026-10-11 · Fase 5: World Cup y progresión

### Incorporado
- Cuatro modos: Arcade Race, Time Attack, Free Run y World Cup.
- World Cup de tres circuitos consecutivos con puntuación 10/8/6/5/4/3/2/1, resumen por ronda, continuación y copa nueva.
- Perfil local versión 5 con experiencia, medallas, victorias, podios, copas y récord de tiempo total por modo/circuito/coche.
- Desbloqueo de dos temas HUD: Neón con 120 XP y Oro con 350 XP; los seis coches y tres circuitos se mantienen accesibles.
- Recuperación de copa entre sesiones después de cada ronda y confirmación antes de reiniciarla.
- Selección de modo, panel de perfil, progreso de campeonato y recompensas en pantalla de resultados.
- Validación estricta de datos guardados, control de recompensas duplicadas, gestión de almacenamiento bloqueado y récords de vuelta por modo.
- Seis nuevos tests de progresión y veinte nuevas verificaciones de interfaz simulada.

### Correcciones
- Reiniciar una carrera conserva los parámetros físicos del vehículo seleccionado.
- Al finalizar una copa y volver al garaje, el inicio crea una nueva copa correctamente.
- Protección frente a la doble aplicación del evento de meta.

### Compatibilidad y límites
- Se conservan las claves de mejor vuelta Arcade v4; otros récords de vuelta se separan por modo.
- La simulación gráfica real y los scripts de Blender continúan pendientes de prueba en hardware y software reales.
- Sin publicación en GitHub. **Build de prueba, no release candidate.**

---

## [0.4.0] — 2026-10-11 · Fase 4: World Tour

### Nuevo
- Tres circuitos originales con centro de pista, longitud, entornos y minimapa distintos: Sunset Speedway, Pacific Coast y Midnight Ridge.
- Seis vehículos seleccionables con física, decoraciones y complementos de carrocería diferenciados.
- GLB locales para los seis coches, con carga diferida y representación procedural de respaldo.
- Selector de pista y garaje en menú inicial y pausa. Cambiar de contenido reinicia la clasificación para impedir estados inconsistentes.
- Botón para regresar al garaje después de terminar una carrera.
- Récords locales indexados por circuito y vehículo.
- Script Blender opcional para producir cinco modelos editables y exportaciones GLB; requiere prueba real en Blender.
- Generador Node.js reproducible de los cinco GLB nuevos.
- Pruebas de cambio de pista, tiempos de carrera, geometría de coches y carga de modelos.

### Conservado
- Física arcade, IA de siete rivales, contactos, rebufo, tres vueltas, HUD, audio, controles táctiles y lanzadores Windows/Linux.

### Limitaciones abiertas
- WebGL real, Blender real, Windows/Linux físicos y GitHub Pages todavía no validados desde este entorno.
- Circuitos sin pendiente física ni peraltes físicos; rivales comparten estructura visual simplificada.
- Sin campeonato, guardado de progresión ni variedad musical final (programados para fases posteriores).

---

# CHANGELOG — DAYTONA 404

## v0.3.0 — 2026-10-11 · Fase 3: Motor de carreras (build de prueba)

### Añadido
- Siete rivales controlados por IA determinista, vehículos con decoraciones de vértice distintas y ruedas animadas.
- Tráfico competitivo, cambios de carril, velocidades de crucero diferenciadas y adaptación básica a curvas.
- Clasificación en directo para ocho pilotos, posición, tiempos, reloj, vuelta actual y distancia al competidor anterior.
- Colisiones entre jugador y rivales, con corrección de penetración y penalización de velocidad.
- Rebufo con detección de estela y pequeño impulso de aceleración/resistencia en `physics.js`.
- Carreras de tres vueltas, pantalla de resultados, tiempos de meta IA y opción de nueva carrera.
- Minimapa con siete puntos de los rivales y estado REBUFO en el HUD.
- Nuevas pruebas Node y ampliación del test Chromium con renderizador simulado.

### Corregido
- La velocidad deseada de la IA quedaba sobrescrita a cero al construir los rivales; corregido y cubierto por pruebas.
- Las vueltas de carrera con choque de barrera ahora cuentan si cruzan sectores correctamente, pero no generan récords válidos.
- Los rivales que llegan a meta continúan circulando visualmente para evitar bloquear la línea de llegada, manteniendo clasificación y tiempo oficiales.
- R reinicia carrera y rivales juntos, en lugar de permitir reiniciar solo el coche mientras la IA sigue compitiendo.

### Conservado
- Motor 3D sin dependencias de red, GLB principal, pista, cámaras, audio, pausa, calidad gráfica, ayuda, lanzadores y récord local.

### Pendiente
- Prueba WebGL real y compatibilidad con GPU física, pruebas manuales de Windows/Linux, ajustes finos de IA y colisiones, sonido y arte definitivo, nuevos modos y circuitos.
- No publicado en GitHub.

## v0.2.0 — 2026-10-11 · Fase 2: Visual slice (build de prueba)

### Añadido
- Recurso local GLB 2.0 `assets/models/racer-04.glb`, carrocería original y decoración 04.
- Nuevo lector/validador GLB WebGL1 (`src/glb.js`) y fallback de la carrocería procedural.
- Script Blender remodelado con conversión de ejes correcta, salvado `.blend` y export GLB.
- Generador reproducible de GLB de previsualización en `tools/build_stockcar_glb.py`.
- Cuatro ruedas dibujadas independientemente con rotación y giro de dirección.
- Sombra simple bajo el vehículo y shader con sol cálido, iluminación hemisférica y niebla.
- Garajes de boxes, pista auxiliar de paddock, torre de control, pasarelas, torre de tiempos, banderas y vegetación.
- Botón y atajo G para ALTA/MEDIA/ECO; estado del asset visible en HUD.
- Nuevos tests de GLB y renderizador simulado, revisión de sintaxis, pruebas de interfaz con adaptador gráfico simulado y protocolo de QA de navegador.

### Conservado
- Pista ovalada, conducción arcade, barreras, sectores, récord local, audio, HUD, ayuda, cámaras, pausa, reset y lanzadores Windows/Linux.

### Conocido / pendiente
- El ejecutable Blender no está instalado en el entorno; el GLB incluido fue generado con la herramienta de vista previa Python.
- Chromium impide navegación HTTP por política del entorno; prueba WebGL real pendiente.
- Sin rivales ni campeonato, sin sonidos definitivos, sin render PBR y sin texturas GLB.
- No publicado en GitHub; build para validación del usuario.

## v0.1.0 — 2026-10-11 · Fase 1
- Prototipo arcade 3D WebGL nativo, física, circuito, controles, cámara, HUD, récord local, audio opcional, QA y lanzadores.

# CHASE 404 — Fase 2 · Barcelona Distrito 01 (v0.2.0)

- Añadida escena urbana procedural con siete calles por eje, cruces conectados, manzanas de edificios, ventanas, plaza, pasos de peatones y franja portuaria.
- Añadida conducción libre urbana independiente de la proyección por circuito, con velocidad máxima de 126 km/h, desaceleración al salir de calzada y corrección en bordes.
- Cámara de persecución y minimapa adaptados al distrito. La interfaz oculta información de vueltas y clasificación durante la exploración.
- Añadidas cuatro pruebas de regresión del distrito y la física urbana.
- Aún no se implementan tráfico, policía, misiones, daño ni los nuevos modelos americanos de época.


# CHASE 404 — Fase 3 · El Carmel, Barcelona, 1984 (v0.3.0)

- Sustituido el primer mapa urbano por un barrio ficticio de ladera inspirado en El Carmel.
- Añadidos terreno elevado, calles sinuosas, aceras, muros, escaleras, viviendas y mirador inspirado en el Turó de la Rovira.
- Adaptados minimapa, HUD y textos de inicio a 1984.
- Añadida orientación visual del coche y cámara sensible a la elevación local.
- Se mantienen disponibles las tres pistas heredadas.
- Añadidas pruebas de geometría, calles, salida y manejo urbano.

## 0.4.1 — Fase 2.1, preparación del pipeline 3D
- Añadido generador paramétrico de arquitectura y mobiliario de El Carmel en Blender (`blender/chase_asset_library.py`).
- Exportación GLB aislada en `assets/staging/`, sin sobrescribir los coches publicados.
- Añadido validador independiente que usa el importador real del motor WebGL.
- Documentado contrato de materiales, límites GLB y comprobaciones pendientes.
- Sin cambios intencionados en conducción, misiones o lógica de juego.

## v0.4.2 — Fase 2.2: primer vehículo remasterizado
- Nueva geometría Verenne V8 1984 original para el BLAZE V12; conserva el identificador existente.
- Se integran faros cuádruples, parrilla y parachoques cromados, cristales, techo coupé, espejos, tiradores, molduras y detalles del capó.
- Exportación offline GLB determinista y archivo fuente Blender editable mediante script.
- Pruebas específicas de malla, proporciones y decodificación con importador del videojuego.

## v0.4.3 — Fase 2: paquete de ampliación visual
- El Carmel: nueva colección de farolas, jardineras, arbolado, escaparates, cabinas y antenas.
- Verenne V8: detalles de molduras, matrícula y carrocería; GLB reconstruido.
- Test de ciudad corregido para geometrías grandes.
- 76/76 tests; navegador real bloqueado por políticas del entorno.

## 0.5.2 — Fase 3.3 (2026-10-11)
- Added: `src/road-network.js`, red de puntos y trayectorias por calles del Carmel.
- Changed: policía usa navegación por calles en lugar de orientar directamente hacia el jugador.
- Added: `src/urban-collisions.js`, colisiones arcade con tráfico y patrulla.
- Added: `tests/urban-navigation.test.js`, cuatro pruebas nuevas.
- Verified: 86/86 pruebas de Node, GLB y comprobación sintáctica.
- Known limitations: revisión en navegador, FPS y ruta policial avanzada pendientes.

## v0.5.5 — Fase 3.6
- Cada coche del tráfico posee una identidad de vehículo persistente durante su circulación.
- Cambiar de coche aplica su ficha técnica original, modelo GLB y nombre en el HUD.
- Inicialización segura de daños al abordar el nuevo vehículo.
- Leve balanceo visual al caminar.
- Pruebas unitarias de cambio de identidad, físicas y valores desconocidos.

## v0.5.6 — Fase 3.7 (2026-10-11)
- Added: ciclo determinista de semáforos de prioridad para tráfico ambiental (`src/signals.js`).
- Changed: coches de Gael abandonados permanecen aparcados mientras dure la misión.
- Changed: policía recibe la posición de Gael cuando está a pie.
- Added: tres pruebas de señales, detenciones y automóviles aparcados.
- Verified: 100/100 pruebas automáticas, sintaxis y seis GLB válidos.
- Pending: señalización visual, reglas completas en intersecciones, colisiones peatonales y validación en navegador real.

## 0.5.7 — Fase 3.8 (2026-10-11)
### Added
- Semáforos tridimensionales de estados rojo/ámbar/verde sincronizados con el simulador urbano.
- Prevención básica de atravesar coches cuando Gael camina.
- Tres pruebas de integración de interacciones urbanas.
### Known limitations
- Colisión a pie radial y señalización visual simplificada; pendiente prueba interactiva real.

## 0.5.8 — Fase 3.9: movimiento de Gael

### Added
- Carrera a pie usando el botón de freno de mano.
- Animación procedural de brazos y piernas al caminar.
- Tres pruebas de interacción a pie.

### Fixed
- Avances largos entre frames ya no saltan por encima de vehículos estacionados.
- Movimiento en contacto con un coche permite deslizamiento por el eje libre.

### QA
- `npm test` 106/106, `npm run check` y `npm run assets:validate` PASS.
- Prueba visual interactiva y compatibilidad real aún pendientes.

## 0.5.9 — Auditoría de Fase 3 (2026-10-11)
- Corrección de aparición de Gael al abandonar el coche cuando otro vehículo ocupa la puerta habitual.
- Añadidas dos pruebas de seguridad de descenso y actualización del informe de QA.
- Se mantiene la Fase 3 sin cerrar por pruebas interactivas no ejecutables en este entorno.

## 0.6.0 — Fase 4.1
- Added: corredor Guinardó, malla urbana y arquitectura de transición.
- Changed: minimapa ajustado a la extensión del escenario.
- Tests: conectividad, límites y geometría.

## 0.6.1 — Fase 4.2
- Ruta ficticia conectada a Gràcia con arquitectura y pequeña plaza.
- Misión 02 «El contacto de Gràcia» desbloqueada al completar la primera.
- Minimap recalibrado para incluir ambos barrios.

## 0.6.2 — Fase 4.3 · Eixample (2026-10-11)
- Added: corredor de avenidas ficticias inspirado en el Eixample y manzanas con balcones, comercios y arbolado.
- Added: misión 03 «Las avenidas no olvidan», con tres destinos y límite de 245 segundos.
- Changed: minimapa extendido y capítulos parametrizados en `mission.js`.
- Preserved: misiones 01 y 02, conducción y modos arcade existentes.
- QA: ver `QA_FASE_4_3.md`.

## 0.6.3 — Fase 4.4
- Added: puerto industrial ficticio, almacenes, contenedores y grúas.
- Added: misión 04 «Sombras del puerto».
- Fixed: avance de capítulos 02→03 y 03→04.
- Fixed: minimapa escalable a todos los distritos.

## 0.6.5 — Fase 4.6
- Añadida misión 06 con mecánica de vigilancia estacionaria y regreso al puerto.
- HUD de observación y transición secuencial desde misión 05.
- Añadidas pruebas de vigilancia, velocidad y abandono de la zona.

## 0.6.6 — Fase 4.7 · seguimiento del convoy
- Added: capítulo 07 «La sombra del convoy» y vehículo sospechoso con movimiento determinista por vías portuarias.
- Added: seguimiento durante 14 segundos a 22–95 metros; perder contacto 9 segundos provoca fracaso.
- Changed: progresión, HUD y resultado para la séptima misión.
- Tests: cuatro pruebas nuevas de ruta, seguimiento, fallo y acceso al capítulo.
- Known limitation: no hay NPC conductor ni escenas cinemáticas; falta prueba interactiva de navegador y medir FPS.

## 0.7.1 — Fase 4.12
- Añadida misión 12 «El archivo de los ausentes» con testigo, investigación a pie y entrega del código en el puerto.
- Progresión 11 → 12, texto narrativo y HUD para investigación.
- Tres pruebas de regresión de investigación, victoria y tiempo límite.

## 0.7.2 — Fase 4.13
- Misión 13 «El nombre en la cinta»: contacto, vigilancia estacionaria e investigación final a pie.
- Se revela al inspector corrupto Víctor Salvat; desbloqueo de 12 → 13.
- Corregido el final de una misión cuando su último objetivo es una interacción temporizada.
- Cuatro pruebas específicas añadidas. QA interactivo pendiente.

## 0.7.3 — Fase 4.14 · 2026-10-12
### Added
- Misión 14 «La última decisión»: encuentro a pie, elección espacial explícita y dos desenlaces jugables distintos.
- Guardado local versionado y validado de la decisión final (`chase404.campaign.final-choice.v1`).
- Pruebas de ambas rutas, recuperación de decisión, datos corruptos y derrota por tiempo.
### Changed
- Progresión de campaña ampliada de 13 a 14 misiones.
### Known limitations
- Todavía no hay PNJ 3D del hermano de Gael ni cinemáticas del rescate.
- La decisión de la misión 14 queda preparada para afectar a la misión 15, que aún no está implementada.
- Pruebas visuales reales de juego y FPS en Windows/Linux pendientes.

## v0.9.8 — Pulido del personaje a pie
- Rehecha la figura de Gael sin extremidades superpuestas.
- Brazos y piernas articulados por pivotes con zancada distinta al correr.
- Nuevo control de regresión de animación; conducción y cámara sin cambios.

## v0.10.0 — Fase 7.2 · Retratos y presentación cinematográfica de conversaciones
- Retratos estilizados diferenciados para Manel, Clara y Núria, sin dependencias ni activos remotos.
- Nueva cabecera visual de conversación, rótulos por estado narrativo y animación de entrada opcional.
- Accesibilidad: `prefers-reduced-motion` suprime las transiciones.
- Tres pruebas nuevas de presentación; audit completo 274/274; física y controles conservados.
- Pendiente validar visualmente en navegador real; los PNJ del entorno siguen siendo estáticos.

## 0.10.2 — Fase 7.4
- Seis interludios narrativos en misiones clave con pausa de simulación, controles accesibles y estilo cinematográfico.
- No cambia conducción ni movimiento a pie.

## v0.10.3 — Fase 7.5 · Actores del desenlace
- Figura contextual del hermano de Gael en el muelle y de Víctor Salvat en la confrontación final.
- Actores articulados sencillos fuera de la malla estática, con animación ambiental y opción de reducción de movimiento.
- Visibilidad vinculada al capítulo, la etapa y la decisión anterior; no altera objetivos, colisiones ni conducción.
- Nuevas pruebas de regresión de presencia y accesibilidad; inspección visual de WebGL pendiente.

## v0.10.4 — Fase 7.6 · Auditoría de escenas y personajes
- Corrección de transición: la apertura de una escena narrativa interrumpe inmediatamente las actualizaciones físicas del fotograma y elimina tiempo acumulado.
- Cierre de escenas más robusto con restauración de foco condicionada a presencia en DOM.
- Auditoría narrativa adicional: puntos de interludio, apariciones según elección y estados de misión.
- 288/288 pruebas automáticas y 6/6 modelos GLB; jugabilidad visual completa pendiente.

## v0.10.5 — Fase 8.1 · Conducción de precisión
- La misión 03 incluye un control discreto de velocidad en Eixample (15–45 km/h durante 3 s en una zona de 55 m).
- Nuevo tipo de objetivo `precision-drive`, con reinicio al salir de zona, velocidad o vehículo.
- Indicador de progreso compatible con HUD existente; física del coche y movimiento a pie intactos.
- 4 pruebas nuevas y actualización de regresiones de campaña: auditoría 292/292, 6 GLB válidos.
- Validación real de WebGL/jugabilidad pendiente.

## v0.10.8 — Fase 8.4 · Presentación de objetivos
- Nuevas indicaciones de objetivo con descripción contextual y cierre manual.
- Transiciones que nombran el siguiente objetivo, sin alterar las reglas ni la economía.
- Pruebas unitarias de indicaciones y auditoría integral: 301/301.
- Validación visual y jugable real todavía pendiente.

## v0.10.9 — Fase 8.5: Resultados de misión
- Resumen de misión con evaluación S/A/B, tiempo disponible, estado del vehículo e impactos.
- Registro visible de la elección narrativa en misiones con bifurcación.
- Resultados de derrota sin evaluación positiva.
- Módulo de presentación independiente `src/mission-report.js` y 4 pruebas nuevas.
- No se alteran física, controles, persistencia ni pagos.

## v0.11.0 — Fase 8.6 · Auditoría transversal de jugabilidad
- Corregida incoherencia de resultados cuando la policía detenía al protagonista: título y resumen ahora comparten causa de derrota.
- Regresión de captura, contacto perdido, tiempo agotado y victoria; 306/306 tests.
- Conservados sin cambios controles a pie, físicas de conducción y economía.
- QA y guía de pruebas manuales en `QA_FASE_8_6.md`; revisión WebGL real pendiente.

## v0.11.1 — Fase 9.1 · Estabilidad del bucle de ejecución
- Guardián de errores para el bucle de animación: el primer fallo detiene nuevos fotogramas y presenta un diagnóstico sin generar cascadas.
- La pérdida de WebGL y los fallos de arranque comparten un único mecanismo de parada.
- Audio y controles quedan desactivados tras un error fatal; recarga necesaria para restablecer WebGL.
- Cuatro pruebas nuevas; 310/310 pruebas automatizadas y seis GLB validados. Validación real pendiente.

## v0.11.3 — Fase 9.3 · Auditoría de campaña y elecciones finales
- Corregida pérdida de decisión narrativa entre misiones 14 y 15 cuando el almacenamiento del navegador falla: respaldo de sesión en memoria.
- La elección en memoria prevalece al avanzar a la misión 15; al volver al menú se elimina el respaldo temporal.
- Tres nuevas pruebas de regresión para ambos finales, guardado bloqueado y misiones incompletas.
- Auditoría total: 317/317 pruebas; 6/6 modelos GLB; auditoría estática correcta.
- Sigue pendiente jugar la campaña entera y validar rendimiento/visual en navegadores reales.

## v0.11.4 — Fase 9.4 · Compatibilidad de lanzadores y móvil
- Nuevas acciones táctiles de exploración: HABLAR, PISTA y DIARIO, ocultas fuera de Barcelona.
- Ajustes CSS para las acciones táctiles en pantallas estrechas, conservando pedales y botón de coche.
- Cuatro pruebas nuevas de compatibilidad estática: auditoría global 321/321.
- Sintaxis Python y Bash comprobada; funcionamiento real en Windows/Linux/iOS/Android pendiente.

## v0.12.2 — Fase 10.6 · Aceptación de juego basada en evidencias
- Puerta `npm run acceptance:play` con 12 criterios que **no se autocompletan** con las pruebas técnicas.
- Plantilla de registro pendiente y cuatro pruebas automatizadas del validador de evidencia.
- Candidato técnico todavía ALPHA hasta validar en sesiones reales Windows/Linux/móvil, campaña completa, finales y GitHub Pages.
- Ningún cambio en conducción, controles, misiones o guardados.

## 0.12.7 — Fase 11.3
- Elementos decorativos de ladera: diez muros de contención, cuatro tramos de escaleras y ocho señales urbanas.
- Selección del lado libre junto a los cruces teniendo en cuenta toda la red vial.
- Dos pruebas nuevas de geometría y distancia; controles y físicas sin cambios.

## 0.12.8 — Fase 11.4 · Atmósfera y vida urbana
- Seis rincones de El Carmel con bancos, jardineras y tablones vecinales.
- Seis rincones comerciales de Gràcia con persianas, mesas y luminarias.
- Dieciocho acentos de ventanas cálidas en fachadas de Gràcia, reconocidos por el shader nocturno existente.
- Distancia a toda la red de calles validada para evitar invasión de la calzada.
- Presupuesto geométrico explícito actualizado tras la ampliación; queda por medir rendimiento real.
- Sin cambios en físicas, controles, colisiones, misiones o persistencia.

## 0.13.2 — Fase 11.8
- Materiales y ventanas con relieve y cristal cálido/oscuro en El Carmel y Gràcia.
- Dos pruebas automatizadas de geometría y paletas.
- Física y controles sin modificaciones.

## v0.13.8 — Fase 11.14: articulación de codos y rodillas
- Gael dispone de antebrazos y pantorrillas independientes.
- Flexión en las fases de avance y recuperación, con mayor amplitud al correr.
- Cinco nuevas pruebas de rig y transición; ajustadas tres aserciones antiguas al nuevo rig.
- Conducción y controles intactos.

## v0.14.0 — Fase 11.16 · Gael GLB modular
- Se exportan seis piezas articuladas de Gael a GLB 2.0 local (`assets/models/gael/`).
- El motor carga las seis piezas en conjunto y conserva el modelo procedural si falla cualquier recurso.
- Se mantiene la animación procedural por articulaciones: el importador NO admite `skins` ni `animations` de glTF; no es una animación esquelética nativa.
- Pruebas de fidelidad de vértices, colores y exportación reproducible. Conducción y controles sin cambios.

## v0.14.4 — Fase 11.20 · Mirador escénico del Carmel
- Nuevo conjunto escénico original con terrazas, pabellón, farolas y jardineras en una zona exterior de la ladera.
- Geometría urbana de 367.341 a 369.114 vértices (+0,48 %).
- Dos pruebas nuevas; 394/394 pruebas automatizadas superadas.
- Sin cambios en conducción, controles, colisiones o campaña. Validación visual pendiente.

## v0.14.6 — Fase 11.22 · Coherencia visual a nivel de calle
- Remaster focalizado de 12 portales en el Eixample y 7 fachadas industriales en el puerto.
- Relieve y detalles de metal y piedra pegados a edificios preexistentes; sin cambios de física ni colisiones.
- Pruebas nuevas de geometría y preservación de la red vial; aceptación visual real pendiente.
## v0.14.7 — Correcciones de campaña auditadas

- `R`/Reiniciar vuelve a activar una misión o un encargo recién creado mientras el juego sigue en marcha; conservar pausa, exploración y carreras.
- Nuevo guardado versionado del capítulo desbloqueado al completar una misión. `Continuar` retoma ese capítulo después de recargar; `Nueva campaña` reinicia solo la historia y sus decisiones.
- Datos de campaña dañados se descartan de forma segura; el guardado bloqueado comunica que el avance solo durará la sesión actual.
- Corregidos la versión visible del HUD y el recuento del staging en README; el ZIP final omite `_site/` generado.
- Tests del ciclo de reinicio, reanudación y guardado. La aceptación jugable, FPS y ambos finales siguen pendientes de una sesión en navegador real.


## v0.15.0 — Fase 11.23 · Fachadas piloto de El Carmel

- Primera pasada focalizada en ocho viviendas de ladera: ventanas en relieve, contraventanas, balcones ligeros, zócalos, canalones y siluetas de azotea.
- Tres rótulos comerciales ficticios —BAR, TALLER y QUEVIURES— con marquesinas de época y geometría integrada, sin logos de marcas reales.
- El conjunto se limita a fachadas ya existentes; la red vial, el ancho de calzada, los puntos de misión y la salida urbana permanecen sin cambios.
- Geometría de ciudad: 382.173 → 399.165 vértices (+4,45 %). Se conserva el límite automatizado de 400.000; la medición real de FPS sigue pendiente.
- Añadida prueba de regresión para la red urbana, la salida y el presupuesto geométrico.
- La validación visual de la escena 3D requiere un navegador con WebGL operativo; esta pasada no se presenta como verificada visualmente.
## v0.28.0 — El Carmel habitado

- Se añaden prendas de tres colores a dos tendederos más de las viviendas existentes del Carmel.
- El Archivo de Barcelona muestra las pistas como fichas de papel envejecido, con jerarquía tipográfica de expediente.
- No se modifican la geometría de calles, las colisiones, la conducción ni el guardado.
## v0.29.0 — Calles habitadas

- Más paseos peatonales validados sobre las aceras existentes, repartidos por los corredores urbanos.
- El tráfico ambiental urbano usa los doce vehículos permitidos por el sistema; los circuitos mantienen nueve vehículos.
- Escaparates y toldos compactos en fachadas de Gràcia y Guinardó.
- Se conserva la red de calles y aceras; malla urbana: 384.996 vértices, bajo el límite de 385.000.
## v0.30.0 — Rótulos legibles desde la calle

- La tipografía de las fachadas invierte el orden de dibujo cuando la superficie se observa desde su lado opuesto, manteniendo el orden normal de lectura.
- Los rótulos existentes conservan sus paneles opacos y reciben el ajuste direccional en los letreros de Carmel.
