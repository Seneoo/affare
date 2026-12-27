'use strict';

/* Independent game presentation and sound engine. Prize logic follows the existing game model. */
const REGIONS = ['Abruzzo','Basilicata','Calabria','Campania','Emilia-Romagna','Friuli-Venezia Giulia','Lazio','Liguria','Lombardia','Marche','Molise','Piemonte','Puglia','Sardegna','Sicilia','Toscana','Trentino-Alto Adige','Umbria','Valle d’Aosta','Veneto'];
const REGION_EN = ['Abruzzo','Basilicata','Calabria','Campania','Emilia-Romagna','Friuli-Venezia Giulia','Lazio','Liguria','Lombardy','Marche','Molise','Piedmont','Apulia','Sardinia','Sicily','Tuscany','Trentino-Alto Adige','Umbria','Aosta Valley','Veneto'];
const BLUE_AWARDS = [0,1,5,10,20,50,75,100,200,500];
const RED_AWARDS = [5000,10000,15000,20000,30000,50000,75000,100000,300000];
const BLACK_POOL = [50,250,500,2500,5000,15000,25000,50000,100000,200000,300000];
const BATCHES = [6,3,3];
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const shuffle = list => { const out=[...list]; for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];} return out; };
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));

const I18N = {
  it: {
    play:'Gioca',settings:'Impostazioni',credits:'Crediti',studioControls:'CONTROLLO STUDIO',generalVolume:'Volume generale',volumeHint:'Regola il volume dello studio.',mute:'Muto',unmute:'Audio',screenSize:'Schermo',screenHint:'Attiva la modalità a schermo intero.',fullscreen:'Schermo intero',exitFullscreen:'Esci da schermo intero',language:'Lingua',languageHint:'La lingua cambia senza interrompere la partita.',backMenu:'Torna al menu',madeWithPassion:'UN PROGETTO NATO DALLA PASSIONE',backgroundMusic:'Musica di sottofondo',musicHint:'Attiva o disattiva soltanto la musica.',musicOn:'Musica attiva',musicOff:'Musica disattivata',musicLevelLabel:'Livello musica',musicLevelHint:'Regola separatamente la colonna sonora.',effectsLevelLabel:'Effetti e suspense',effectsLevelHint:'Regola suoni, squilli e suspense.',voiceLabel:'Voci del conduttore',voiceHint:'Attiva o disattiva i suoni vocali sintetizzati.',voiceOn:'Voci attive',voiceOff:'Voci disattivate',revolutSupport:'Supporta su Revolut',revolutTitleButton:'Sostieni il gioco',revolutSubtitle:'Donazione libera su Revolut, @caldarola08',revolutPill:'Offrimi un caffè · Revolut',
    creditsText:"Dietro Il Tuo Affare c'è un appassionato di informatica che ama trasformare le idee in giochi web interattivi, sperimentando con il vibe coding, le animazioni e il design curato nei dettagli. Ogni progetto nasce dalla voglia di divertirsi con il codice e di ricreare sensazioni familiari in una veste nuova, accessibile da qualsiasi dispositivo direttamente dal browser.",
    chooseCenter:'SCEGLI IL TUO PACCO',history:'Offerte precedenti',historyKicker:'ARCHIVIO DELLA PARTITA',callsTotal:'Chiamate totali',offersReceived:'Offerte ricevute',averageOffers:'Media offerte',highestOffer:'Offerta più alta',lastOffer:'Ultima offerta',swapsDone:'Cambi eseguiti',offerTrend:'Andamento delle offerte',noOffers:'Non ci sono ancora offerte da visualizzare.',offersSwaps:'Offerte e cambi',allEvents:'Tutti gli eventi',changeUp:'in aumento',changeDown:'in diminuzione',noHistory:'La cronologia è ancora vuota.',historyTurn:'Turno',historyRemaining:'Pacchi chiusi',historyOffer:'Offerta del Dottore',historySwap:'Cambio',historyBlack:'Pacco Nero trovato',historyLucky:'Regione Fortunata',historyPoll:'Sondaggio',accepted:'Accettata',rejected:'Rifiutata',executed:'Eseguito',swapRefused:'Rifiutato',fromParcel:'Dal pacco',toParcel:'al pacco',close:'Chiudi',
    numberKicker:'SECONDA SCELTA',numberTitle:'Scegli il numero del tuo pacco',numberSubtitle:'I pacchi sono ancora anonimi. Le regioni verranno assegnate dopo la scelta.',numberCount:'20 PACCHI IN ATTESA',mapKicker:'PRIMA SCELTA',mapTitle:'Scegli la tua regione sulla mappa',mapSubtitle:'Tocca una regione. La mappa è costruita in rilievo.',mapAll:'20 REGIONI DISPONIBILI',mapChosen:'Hai scelto',mapLuckyFirst:'Primo tentativo, scegli una regione tra tutte le 20.',mapLuckySecond:'Secondo tentativo, scegli tra le 10 regioni rimaste.',
    chooseYourParcel:'IL MOMENTO DELLA SCELTA',chooseOne:'Scegli il tuo pacco',chooseHint:'Scegli uno dei pacchi in movimento. Il contenuto resterà segreto.',beltCount:n=>`${n} pacchi in attesa`,remainingParcels:'PACCHI RIMASTI',lowPrizes:'PREMI BLU',highPrizes:'PREMI ROSSI',blackParcel:'PACCO NERO',doctorPhone:'DOTTORE',yourParcel:'IL TUO PACCO',benchTitle:'BALCONATA DEI PACCHISTI',
    ruleHow:'Svolgimento',ruleHost:'Il Conduttore',ruleDoctor:'Il Dottore',ruleOffer:'Offerta e Cambio',ruleBlack:'Pacco Nero',ruleLucky:'Regione Fortunata',gameDossier:'FASCICOLO DI GIOCO',
    rules:{
      how:`<p>La modalità personalizzata inizia con la scelta di una regione sulla mappa. Poi scegli il numero del tuo pacco. Le altre diciannove regioni vengono assegnate ai pacchi rimasti.</p><h3>La partita</h3><ol><li>Primo turno: apri 6 pacchi.</li><li>Secondo turno: apri 3 pacchi.</li><li>Terzo turno: apri 3 pacchi.</li><li>In seguito il Dottore alterna offerte e proposte di cambio.</li></ol><div class="rule-visual"><span class="mini-box"></span><span class="mini-box open"></span><span class="mini-box"></span><span class="mini-mark">✦</span></div><p>La partita termina con l'apertura dei due pacchi finali, con un'offerta accettata oppure con la Regione Fortunata.</p>`,
      host:`<p>Il Conduttore accompagna il gioco, presenta le fasi, commenta i premi e annuncia le telefonate. Le decisioni restano sempre al giocatore.</p><div class="rule-visual"><span class="mini-host">☺</span><div class="mini-bubble">La scelta è tua.</div></div>`,
      doctor:`<p>Il Dottore conosce il valore dei pacchi e formula offerte o cambi. La sua strategia combina il valore dei premi rimasti, il rischio e una componente di bluff.</p><div class="rule-visual"><span class="mini-phone">☎</span><span class="mini-mark">€</span><span class="mini-mark">↔</span></div>`,
      offer:`<p>Puoi rifiutare l'offerta e continuare, oppure accettarla. Dopo l'accettazione puoi incassare subito o proseguire in modalità simulazione per scoprire il contenuto del tuo pacco.</p><div class="rule-visual"><div class="mini-slips"><span></span><span></span><span></span><span></span><span></span></div><div class="mini-swap"><div class="mini-box"></div><div class="mini-box"></div></div></div><p>Con il Cambio selezioni direttamente un pacco chiuso sulla balconata. Non viene aperto alcun pannello che copra i pacchi.</p>`,
      black:`<p>Uno dei pacchi contiene il Pacco Nero. Il suo valore viene estratto in segreto all'inizio della partita. Il Dottore lo conosce, il giocatore lo scopre soltanto quando il pacco viene aperto.</p><div class="rule-visual"><div class="mini-black-box"><b>?</b><i>✦</i><span>300.000 €</span></div><span class="mini-black-value"><b>50 €</b><b>300.000 €</b></span></div>`,
      lucky:`<p>Il Notaio estrae una Regione Fortunata tra le 20 regioni prima della partita. Nel finale il giocatore può rinunciare ai due pacchi e scegliere una regione.</p><div class="rule-visual"><div class="mini-grid">${'<i></i>'.repeat(20)}</div></div><p>Il primo tentativo vale 100.000 €. Se è errato, la regione scelta viene eliminata e vengono eliminate altre 9 regioni. Il secondo tentativo tra le 10 rimaste vale 50.000 €. Se anche il secondo è errato, la vincita è zero.</p>`
    },
    round:n=>`TURNO ${n}`,otherToOpen:n=>`${n} pacchi da aprire`,openAnother:n=>`Apri ancora ${n} ${n===1?'pacco':'pacchi'}.`,pickSix:'Scegli 6 pacchi da aprire.',pickThree:'Scegli 3 pacchi da aprire.',pickOneOrTwo:'Il Dottore ti lascia scegliere quanti pacchi aprire.',openPrompt:'Apri un pacco dalla balconata.',opened:'Hai trovato',normalFound:'Il premio è stato eliminato dal tabellone.',blackFound:'Hai trovato il Pacco Nero.',blackReveal:'Il Pacco Nero conteneva',blueFound:'Un premio blu in meno. La strada si libera.',redFound:'Un premio rosso è uscito dal gioco. Che colpo!',
    hostWelcome:'Benvenuto in studio. Scegli i pacchi da aprire.',hostPick:n=>`Apri ancora ${n} ${n===1?'pacco':'pacchi'}.`,hostPhone:'Silenzio in studio. Sta chiamando il Dottore.',hostOffer:'Il Dottore ha preparato un’offerta. Ascolta la proposta.',hostSwap:'Il Dottore propone un cambio. Scegli un pacco sulla balconata.',hostSwapDone:'Cambio effettuato. Il tuo nuovo pacco resta chiuso.',hostContinue:'La partita continua. Scegli il prossimo pacco.',hostFinal:'Siamo al finale. Restano soltanto due pacchi chiusi.',
    doctorOffer:'OFFERTA DEL DOTTORE',doctorOffers:'Il Dottore ti offre',offerQuestion:'Accetti questa somma?',accept:'Accetta',reject:'Rifiuta',dealAccepted:'OFFERTA ACCETTATA',whatNext:'Come vuoi proseguire?',acceptedExplain:'La somma è tua. Puoi terminare qui oppure continuare per scoprire il contenuto del tuo pacco.',cashOut:'Incassa e termina',continueReveal:'Continua e scopri il pacco',doctorSwap:'PROPOSTA DI CAMBIO',swapInstruction:'Scegli un pacco sul bancone per scambiarlo',rejectSwap:'Rifiuta il cambio',swapToast:'Hai scambiato il tuo pacco.',
    askContestants:'Fai un sondaggio',pollTitle:'IL PARERE DEI PACCHISTI',backToOffer:'Torna all’offerta',wouldReject:'rifiuterebbe',wouldRejectPlural:'rifiuterebbero',wouldAccept:'accetterebbe',wouldAcceptPlural:'accetterebbero',pollBelow:'Offerta sotto la media del tabellone.',pollFair:'Offerta in linea con la media dei premi rimasti.',pollGenerous:'Offerta molto generosa rispetto ai premi rimasti.',
    lastTwo:'ULTIMA SCELTA',finalQuestion:'Come vuoi giocarti il finale?',openFinalTwo:'Apri i 2 pacchi finali',tryLucky:'Gioca alla Regione Fortunata',luckyRegionTitle:'REGIONE FORTUNATA',pickRegion:'Scegli una regione',luckyFirst:'Indovina la regione segreta per vincere 100.000 €.',luckySecond:'Secondo tentativo. Tra queste regioni si nasconde quella giusta. In palio 50.000 €.',luckyWrong:'Non è la regione giusta. Il Dottore ne elimina altre 9.',luckyWin:'Hai trovato la Regione Fortunata.',luckyLose:'La regione segreta era',
    gameComplete:'PARTITA CONCLUSA',yourResult:'Il tuo risultato',playAgain:'Gioca ancora',cashWon:'Hai incassato',boxContained:'Il tuo pacco conteneva',bankedOffer:'Offerta accettata',finalWon:'Questa è la tua vincita finale.',finalJackpot:'Una vincita straordinaria. Lo studio festeggia con te.',noWin:'Questa volta la fortuna non è stata dalla tua parte.',finalCompare:'Il tuo pacco conteneva {own}. L’altro pacco conteneva {other}.',offerContinueMessage:'Hai scelto di proseguire dopo aver accettato l’offerta.',finalYour:'IL TUO PACCO',finalOther:'L’ALTRO PACCO',
    confirmHome:'Vuoi tornare al menu? La partita in corso verrà abbandonata.',confirmHomeKicker:'CONFERMA',confirmHomeTitle:'Sei sicuro di voler tornare alla Home?',confirmHomeMessage:'La partita in corso verrà abbandonata.',confirmHomeCancel:'Annulla',confirmHomeAccept:'Torna alla Home',fullscreenUnavailable:'La modalità a schermo intero non è disponibile in questo browser.',fullscreenError:'Non è stato possibile modificare la modalità schermo.',phoneAnswer:'Rispondi alla chiamata del Dottore.',simulation:v=>`SIMULAZIONE: incassati ${formatMoney(v)}`,penZero:'zero...',penPoint:'punto...',penComma:'virgola...',penFinish:'ecco la cifra',
    calls:'Telefonate',offerAmount:'Importo',topThree:'Tre premi più alti',turnLabel:'Turno',remainingLabel:'Pacchi chiusi',swapDone:'Eseguito',swapRejected:'Rifiutato',luckyHit:'Indovinata',luckyMiss:'Non indovinata',surveyResult:'Risultato del sondaggio',mapBack:'Torna al menu',numberBack:'Torna alla mappa',
  },
  en: {
    play:'Play',settings:'Settings',credits:'Credits',studioControls:'STUDIO CONTROLS',generalVolume:'Master volume',volumeHint:'Adjust the studio sound level.',mute:'Mute',unmute:'Sound',screenSize:'Screen',screenHint:'Switch to fullscreen mode.',fullscreen:'Fullscreen',exitFullscreen:'Exit fullscreen',language:'Language',languageHint:'Changing language will not interrupt the game.',backMenu:'Back to menu',madeWithPassion:'A PROJECT BUILT WITH PASSION',backgroundMusic:'Background music',musicHint:'Toggle background music only.',musicOn:'Music on',musicOff:'Music off',musicLevelLabel:'Music level',musicLevelHint:'Adjust the soundtrack separately.',effectsLevelLabel:'Effects and suspense',effectsLevelHint:'Adjust effects, rings and suspense.',voiceLabel:'Host voice sounds',voiceHint:'Toggle the synthesized voice sounds.',voiceOn:'Voice sounds on',voiceOff:'Voice sounds off',revolutSupport:'Support on Revolut',revolutTitleButton:'Support the game',revolutSubtitle:'Optional donation on Revolut, @caldarola08',revolutPill:'Buy me a coffee · Revolut',
    creditsText:'Behind Your Deal is a computer science enthusiast who loves turning ideas into interactive web games, experimenting with vibe coding, animations, and thoughtful design. Every project is born from the joy of playing with code and reimagining familiar experiences in a fresh look, accessible straight from the browser on any device.',
    chooseCenter:'CHOOSE YOUR PARCEL',history:'Previous offers',historyKicker:'GAME ARCHIVE',callsTotal:'Total calls',offersReceived:'Offers received',averageOffers:'Average offer',highestOffer:'Highest offer',lastOffer:'Latest offer',swapsDone:'Swaps completed',offerTrend:'Offer trend',noOffers:'There are no offers to chart yet.',offersSwaps:'Offers and swaps',allEvents:'All events',changeUp:'up',changeDown:'down',noHistory:'The history is still empty.',historyTurn:'Turn',historyRemaining:'Closed parcels',historyOffer:'Doctor offer',historySwap:'Swap',historyBlack:'Black parcel found',historyLucky:'Lucky Region',historyPoll:'Survey',accepted:'Accepted',rejected:'Rejected',executed:'Completed',swapRefused:'Rejected',fromParcel:'From parcel',toParcel:'to parcel',close:'Close',
    numberKicker:'SECOND CHOICE',numberTitle:'Choose your parcel number',numberSubtitle:'The parcels are still anonymous. Regions will be assigned after your choice.',numberCount:'20 PARCELS WAITING',mapKicker:'FIRST CHOICE',mapTitle:'Choose your region on the map',mapSubtitle:'Select a region. The map has a raised finish.',mapAll:'20 REGIONS AVAILABLE',mapChosen:'You chose',mapLuckyFirst:'First attempt, choose one of the 20 regions.',mapLuckySecond:'Second attempt, choose one of the 10 remaining regions.',
    chooseYourParcel:'THE MOMENT OF CHOICE',chooseOne:'Choose your parcel',chooseHint:'Choose one of the moving parcels. Its contents will remain secret.',beltCount:n=>`${n} parcels waiting`,remainingParcels:'PARCELS LEFT',lowPrizes:'BLUE PRIZES',highPrizes:'RED PRIZES',blackParcel:'BLACK PARCEL',doctorPhone:'DOCTOR',yourParcel:'YOUR PARCEL',benchTitle:'CONTESTANTS BALCONY',
    ruleHow:'How to play',ruleHost:'The Host',ruleDoctor:'The Doctor',ruleOffer:'Offer and Swap',ruleBlack:'Black Parcel',ruleLucky:'Lucky Region',gameDossier:'GAME DOSSIER',
    rules:{
      how:`<p>This custom mode begins by choosing a region on the map. Then choose your parcel number. The other nineteen regions are assigned to the remaining parcels.</p><h3>The game</h3><ol><li>First turn: open 6 parcels.</li><li>Second turn: open 3 parcels.</li><li>Third turn: open 3 parcels.</li><li>After that, the Doctor alternates offers and swaps.</li></ol><div class="rule-visual"><span class="mini-box"></span><span class="mini-box open"></span><span class="mini-box"></span><span class="mini-mark">✦</span></div><p>The game ends with the final two parcels, an accepted offer or the Lucky Region.</p>`,
      host:`<p>The Host guides the game, introduces each stage, comments on the prizes and announces calls. The decisions remain with the player.</p><div class="rule-visual"><span class="mini-host">☺</span><div class="mini-bubble">The choice is yours.</div></div>`,
      doctor:`<p>The Doctor knows the value inside every parcel and makes offers or swaps. His strategy combines remaining prize values, risk and bluffing.</p><div class="rule-visual"><span class="mini-phone">☎</span><span class="mini-mark">€</span><span class="mini-mark">↔</span></div>`,
      offer:`<p>You can reject an offer and continue, or accept it. After accepting you can bank the amount or continue in simulation mode to discover what was in your parcel.</p><div class="rule-visual"><div class="mini-slips"><span></span><span></span><span></span><span></span><span></span></div><div class="mini-swap"><div class="mini-box"></div><div class="mini-box"></div></div></div><p>For a swap, choose any closed parcel on the balcony. No blocking dialog covers the parcels.</p>`,
      black:`<p>One parcel contains the Black Parcel. Its value is secretly drawn at the beginning of the game. The Doctor knows it, and the player discovers it only when the parcel is opened.</p><div class="rule-visual"><div class="mini-black-box"><b>?</b><i>✦</i><span>300,000 €</span></div><span class="mini-black-value"><b>50 €</b><b>300,000 €</b></span></div>`,
      lucky:`<p>The Notary draws one Lucky Region from the 20 regions before the game. In the final round, the player may give up the two remaining parcels and choose a region.</p><div class="rule-visual"><div class="mini-grid">${'<i></i>'.repeat(20)}</div></div><p>The first attempt is worth 100,000 €. If incorrect, the chosen region and nine more regions are removed. A second attempt among the ten remaining regions is worth 50,000 €. An incorrect second attempt wins zero.</p>`
    },
    round:n=>`TURN ${n}`,otherToOpen:n=>`${n} parcels to open`,openAnother:n=>`Open ${n} more ${n===1?'parcel':'parcels'}.`,pickSix:'Choose 6 parcels to open.',pickThree:'Choose 3 parcels to open.',pickOneOrTwo:'The Doctor lets you choose how many parcels to open.',openPrompt:'Choose a parcel on the balcony.',opened:'You found',normalFound:'The prize has been removed from the board.',blackFound:'You found the Black Parcel.',blackReveal:'The Black Parcel contained',blueFound:'One less blue prize. The path is clearer.',redFound:'A red prize has left the game. What a moment!',
    hostWelcome:'Welcome to the studio. Choose the parcels to open.',hostPick:n=>`Open ${n} more ${n===1?'parcel':'parcels'}.`,hostPhone:'Silence in the studio. The Doctor is calling.',hostOffer:'The Doctor has prepared an offer. Listen to the proposal.',hostSwap:'The Doctor proposes a swap. Choose a parcel on the balcony.',hostSwapDone:'Swap completed. Your new parcel remains closed.',hostContinue:'The game continues. Choose the next parcel.',hostFinal:'We are at the final round. Only two parcels remain.',
    doctorOffer:'DOCTOR’S OFFER',doctorOffers:'The Doctor offers you',offerQuestion:'Do you accept this amount?',accept:'Accept',reject:'Reject',dealAccepted:'OFFER ACCEPTED',whatNext:'How would you like to continue?',acceptedExplain:'The amount is yours. You can finish now or continue to discover what your parcel contained.',cashOut:'Bank and finish',continueReveal:'Continue and reveal your parcel',doctorSwap:'SWAP PROPOSAL',swapInstruction:'Choose a parcel on the balcony to swap',rejectSwap:'Reject swap',swapToast:'You swapped your parcel.',
    askContestants:'Ask contestants',pollTitle:'THE CONTESTANTS’ OPINION',backToOffer:'Back to the offer',wouldReject:'would reject',wouldRejectPlural:'would reject',wouldAccept:'would accept',wouldAcceptPlural:'would accept',pollBelow:'The offer is below the visible board average.',pollFair:'The offer is in line with the remaining prize average.',pollGenerous:'The offer is very generous compared with the remaining prizes.',
    lastTwo:'FINAL CHOICE',finalQuestion:'How would you like to play the finale?',openFinalTwo:'Reveal the final 2 parcels',tryLucky:'Play the Lucky Region',luckyRegionTitle:'LUCKY REGION',pickRegion:'Choose a region',luckyFirst:'Guess the secret region and win 100,000 €.',luckySecond:'Second attempt. The correct region is among these options. Prize: 50,000 €.',luckyWrong:'That is not the right region. The Doctor removes 9 more.',luckyWin:'You found the Lucky Region.',luckyLose:'The secret region was',
    gameComplete:'GAME COMPLETE',yourResult:'Your result',playAgain:'Play again',cashWon:'You banked',boxContained:'Your parcel contained',bankedOffer:'Accepted offer',finalWon:'This is your final prize.',finalJackpot:'An extraordinary win. The studio is celebrating with you.',noWin:'Luck was not on your side this time.',finalCompare:'Your parcel contained {own}. The other parcel contained {other}.',offerContinueMessage:'You chose to continue after accepting the offer.',finalYour:'YOUR PARCEL',finalOther:'THE OTHER PARCEL',
    confirmHome:'Return to the menu? The current game will be abandoned.',confirmHomeKicker:'CONFIRM',confirmHomeTitle:'Are you sure you want to return Home?',confirmHomeMessage:'Your current game will be abandoned.',confirmHomeCancel:'Cancel',confirmHomeAccept:'Return Home',fullscreenUnavailable:'Fullscreen is not available in this browser.',fullscreenError:'The screen mode could not be changed.',phoneAnswer:'Answer the Doctor’s call.',simulation:v=>`SIMULATION: banked ${formatMoney(v)}`,penZero:'zero...',penPoint:'point...',penComma:'comma...',penFinish:'here is the amount',
    calls:'Calls',offerAmount:'Amount',topThree:'Top three prizes',turnLabel:'Turn',remainingLabel:'Closed parcels',swapDone:'Completed',swapRejected:'Rejected',luckyHit:'Correct',luckyMiss:'Incorrect',surveyResult:'Survey result',mapBack:'Back to menu',numberBack:'Back to map',
  }
};

let language='it';
let gameState='HOME';
let boxes=[];
let playerBox=null;
let playerRegionIndex=null;
let blackValue=0;
let blackFound=false;
let currentBatch=0;
let completedTurns=0;
let doctorCalls=0;
let swapOffers=0;
let previousDoctorMove='';
let pendingDoctorMove=null;
let currentOffer=0;
let currentOfferTopThree=[];
let acceptedOffer=0;
let acceptedAndContinue=false;
let simulationMode=false;
let secretLuckyRegion=0;
let luckyOptions=[];
let luckyEliminated=new Set();
let luckyAttempt=1;
let mapMode='initial';
let locked=false;
let volume=48;
let musicEnabled=true;
let musicLevel=100;
let effectsLevel=65;
let voicesEnabled=true;
let hostTextToken=0;
let hostPhraseHistory={};
let historyFilter='offers';
let homeIntroTimer=null;
let homeMenuTimer=null;
let gameHistory=[];
let historyCounter=0;
let toastTimer=null;
let orbitFrame=0;
let orbitLast=0;
let orbitAngle=0;
let orbitSpeed=1;
let orbitHover=false;
let orbitHoverId=null;
let orbitItems=[];
let orbitSlotAngles=[];
let orbitGeometryKey='';
let lastBenchHoverSoundAt=0;
let lastOrbitTickAt=0;
let currentFinalResult=null;
let openingCanSkip=false;
let pollResults=null;
let pollDescriptionKey='';
let hostPromptTimer=null;
let currentPollToken=0;
let latestOfferId=0;
let currentRuleTab='how';
const t=key=>{const value=I18N[language][key];return typeof value==='function'?value:((value===undefined)?key:value);};
const regionName=index=>language==='en'?REGION_EN[index]:REGIONS[index];
function formatMoney(amount){const rounded=Math.round(amount||0);return language==='en'?`€${rounded.toLocaleString('en-US')}`:`${rounded.toLocaleString('it-IT')} €`;}

/* -------------------------------------------------------------------------- */
/* SoundEngine: warm, quiet music with a look-ahead audio scheduler. */
class SoundEngine {
  constructor(){
    this.ctx=null;this.master=null;this.musicGain=null;this.sfxGain=null;this.musicFilter=null;this.reverb=null;
    this.musicEnabled=true;this.masterValue=.48;this.musicLevel=.24;this.sfxLevel=.65;this.voicesEnabled=true;
    this.phase='';this.trackLayer=null;this.scheduler=null;this.nextChordAt=0;this.chordIndex=0;this.ringTimer=null;this.ringing=false;this.pendingEffect=null;this.effectUnlockPromise=null;
    this.phaseBeds={
      home:{chords:[[146.83,185,220,277.18],[130.81,164.81,196,246.94],[110,138.59,164.81,207.65],[123.47,155.56,185,233.08]],sub:73.42,cutoff:2050,level:.24,pulse:.018},
      setup:{chords:[[130.81,164.81,196,233.08],[110,146.83,174.61,220],[123.47,155.56,185,233.08],[98,130.81,164.81,196]],sub:65.41,cutoff:1800,level:.21,pulse:.012},
      game_early:{chords:[[146.83,185,220,261.63],[123.47,155.56,185,233.08],[110,138.59,164.81,207.65],[130.81,164.81,196,246.94]],sub:55,cutoff:1950,level:.22,pulse:.014},
      game_mid:{chords:[[110,130.81,164.81,196],[98,123.47,146.83,185],[103.83,130.81,155.56,196],[92.5,110,138.59,174.61]],sub:49,cutoff:1500,level:.2,pulse:.018},
      game_tension:{chords:[[73.42,87.31,110,130.81],[69.3,82.41,98,123.47],[65.41,77.78,98,116.54],[73.42,87.31,103.83,130.81]],sub:36.71,cutoff:1120,level:.18,pulse:.025}
    };
  }
  async unlock(){
    if(!this.ctx){
      const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
      this.ctx=new AudioCtx();
      this.master=this.ctx.createGain();this.master.gain.value=this.masterValue;this.master.connect(this.ctx.destination);
      this.musicGain=this.ctx.createGain();this.musicGain.gain.value=this.musicEnabled?this.musicLevel:0;
      this.sfxGain=this.ctx.createGain();this.sfxGain.gain.value=this.sfxLevel;
      this.musicFilter=this.ctx.createBiquadFilter();this.musicFilter.type='lowpass';this.musicFilter.frequency.value=2100;this.musicFilter.Q.value=.55;
      this.reverb=this.ctx.createConvolver();this.reverb.buffer=this.makeImpulse(1.4,2.4);
      const dry=this.ctx.createGain();dry.gain.value=.86;const wet=this.ctx.createGain();wet.gain.value=.14;
      this.musicFilter.connect(dry);dry.connect(this.musicGain);this.musicFilter.connect(this.reverb);this.reverb.connect(wet);wet.connect(this.musicGain);
      this.musicGain.connect(this.master);this.sfxGain.connect(this.master);
    }
    if(this.ctx.state==='suspended')await this.ctx.resume();
  }
  makeImpulse(seconds,decay){
    const length=Math.floor(this.ctx.sampleRate*seconds),buffer=this.ctx.createBuffer(2,length,this.ctx.sampleRate);
    for(let channel=0;channel<2;channel++){const data=buffer.getChannelData(channel);for(let i=0;i<length;i++){const envelope=Math.pow(1-i/length,decay);data[i]=(Math.random()*2-1)*envelope*.26;}}
    return buffer;
  }
  setMaster(value){this.masterValue=clamp(Number(value)||0,0,1);if(this.ctx&&this.master)this.master.gain.setTargetAtTime(this.masterValue,this.ctx.currentTime,.04);}
  setMusicEnabled(value){
    this.musicEnabled=!!value;
    if(this.ctx&&this.musicGain)this.musicGain.gain.setTargetAtTime(this.musicEnabled?this.musicLevel:0,this.ctx.currentTime,.12);
    if(this.musicEnabled&&!this.trackLayer&&this.phase)this.unlock().then(()=>{if(!this.trackLayer)this.startAtmosphere(this.phase,.8);}).catch(()=>{});
  }
  setMusicLevel(value){this.musicLevel=clamp(Number(value)||0,0,1)*.24;if(this.ctx&&this.musicGain&&this.musicEnabled)this.musicGain.gain.setTargetAtTime(this.musicLevel,this.ctx.currentTime,.1);}
  setSfxLevel(value){this.sfxLevel=clamp(Number(value)||0,0,1);if(this.ctx&&this.sfxGain)this.sfxGain.gain.setTargetAtTime(this.sfxLevel,this.ctx.currentTime,.06);}
  setVoiceEnabled(value){this.voicesEnabled=!!value;}
  setPhase(phase){
    if(!this.phaseBeds[phase]||this.phase===phase)return;
    this.phase=phase;
    this.unlock().then(()=>{if(this.musicEnabled)this.startAtmosphere(phase,1.8);}).catch(()=>{});
  }
  startHome(){this.setPhase('home');}
  startGame(){this.setPhase('setup');}
  startAtmosphere(phase,fade=1.8){
    if(!this.ctx||!this.musicEnabled||!this.phaseBeds[phase])return;
    const cfg=this.phaseBeds[phase],now=this.ctx.currentTime,old=this.trackLayer;
    const layerGain=this.ctx.createGain();layerGain.gain.setValueAtTime(.0001,now);layerGain.gain.linearRampToValueAtTime(1,now+fade);layerGain.connect(this.musicFilter);
    const voices=[];
    cfg.chords[0].forEach((frequency,index)=>{
      const osc=this.ctx.createOscillator(),amp=this.ctx.createGain();
      osc.type='sine';osc.frequency.setValueAtTime(frequency,now);osc.detune.setValueAtTime(index%2===0?-3:3,now);
      amp.gain.value=index===0?.025:.014;osc.connect(amp);amp.connect(layerGain);osc.start(now);voices.push({osc,amp});
    });
    const sub=this.ctx.createOscillator(),subAmp=this.ctx.createGain();sub.type='sine';sub.frequency.setValueAtTime(cfg.sub,now);subAmp.gain.value=.018;sub.connect(subAmp);subAmp.connect(layerGain);sub.start(now);
    this.trackLayer={gain:layerGain,voices,sub,subAmp,phase,startedAt:now};
    this.musicFilter.frequency.setTargetAtTime(cfg.cutoff,now,.55);
    if(old){old.gain.gain.cancelScheduledValues(now);old.gain.gain.setTargetAtTime(.0001,now,.32);setTimeout(()=>this.disposeLayer(old),Math.ceil((fade+1.4)*1000));}
    this.musicGain.gain.setTargetAtTime(this.musicEnabled?this.musicLevel:0,now,.16);
    this.chordIndex=0;this.nextChordAt=now+7.5;this.stopScheduler();this.scheduler=setInterval(()=>this.scheduleAtmosphere(),250);
  }
  disposeLayer(layer){try{layer.voices.forEach(v=>{try{v.osc.stop();}catch{}v.osc.disconnect();v.amp.disconnect();});try{layer.sub.stop();}catch{}layer.sub.disconnect();layer.subAmp.disconnect();layer.gain.disconnect();}catch{}}
  stopScheduler(){if(this.scheduler){clearInterval(this.scheduler);this.scheduler=null;}}
  scheduleAtmosphere(){
    if(!this.ctx||!this.trackLayer||!this.musicEnabled)return;
    const now=this.ctx.currentTime;if(now<this.nextChordAt)return;
    const layer=this.trackLayer,cfg=this.phaseBeds[layer.phase];this.chordIndex=(this.chordIndex+1)%cfg.chords.length;
    const chord=cfg.chords[this.chordIndex],at=now+.08;
    layer.voices.forEach((voice,index)=>voice.osc.frequency.setTargetAtTime(chord[index]||chord[chord.length-1],at,1.15));
    layer.sub.frequency.setTargetAtTime(cfg.sub*(this.chordIndex===2?1.06:1),at,1.5);
    this.nextChordAt=now+7.5;
  }
  duck(duration=1.1){
    if(!this.ctx||!this.musicGain||!this.musicEnabled)return;
    const now=this.ctx.currentTime;this.musicGain.gain.cancelScheduledValues(now);this.musicGain.gain.setTargetAtTime(Math.max(.008,this.musicLevel*.24),now,.055);this.musicGain.gain.setTargetAtTime(this.musicLevel,now+duration,.36);
  }
  tone(freq,duration=.18,type='sine',gain=.08,when=null,detune=0){
    if(!this.ctx||!this.sfxGain)return;const at=when??this.ctx.currentTime,osc=this.ctx.createOscillator(),amp=this.ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.detune.setValueAtTime(detune,at);amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),at+.02);amp.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(amp);amp.connect(this.sfxGain);osc.start(at);osc.stop(at+duration+.04);
  }
  noise(duration=.12,gain=.04,filter=1200,when=null){
    if(!this.ctx||!this.sfxGain)return;const at=when??this.ctx.currentTime,length=Math.max(1,Math.floor(this.ctx.sampleRate*duration)),buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
    const src=this.ctx.createBufferSource(),band=this.ctx.createBiquadFilter(),amp=this.ctx.createGain();src.buffer=buffer;band.type='bandpass';band.frequency.value=filter;band.Q.value=.75;amp.gain.setValueAtTime(gain,at);amp.gain.exponentialRampToValueAtTime(.0001,at+duration);src.connect(band);band.connect(amp);amp.connect(this.sfxGain);src.start(at);
  }
  effect(kind,amount=1){
    if(!this.ctx||this.ctx.state==='suspended'){
      this.pendingEffect={kind,amount,at:performance.now()};
      if(!this.effectUnlockPromise){
        this.effectUnlockPromise=this.unlock().then(()=>{
          const pending=this.pendingEffect;this.pendingEffect=null;
          if(pending&&this.ctx&&this.ctx.state==='running'&&performance.now()-pending.at<650)this.playEffectNow(pending.kind,pending.amount);
        }).catch(()=>{this.pendingEffect=null;}).finally(()=>{this.effectUnlockPromise=null;});
      }
      return;
    }
    this.playEffectNow(kind,amount);
  }
  playEffectNow(kind,amount=1){
    if(!this.ctx||this.ctx.state!=='running'||!this.sfxGain)return;
    const now=this.ctx.currentTime;
    switch(kind){
      case 'tap':this.tone(740,.055,'sine',.018,now);this.noise(.045,.009,1900,now);break;
      case 'hover':this.tone(1120,.035,'sine',.009,now);break;
      case 'mapConfirm':this.tone(523.25,.25,'sine',.045,now);this.tone(659.25,.36,'sine',.035,now+.11);this.tone(783.99,.48,'sine',.028,now+.22);break;
      case 'rotateOrbit':this.noise(.035,.008,1250,now);this.tone(185,.045,'triangle',.012,now);break;
      case 'parcelFly':this.noise(.22,.012,950,now);this.tone(196,.26,'sine',.02,now+.08);break;
      case 'swapOffer':this.tone(392,.16,'triangle',.025,now);this.tone(523.25,.22,'sine',.022,now+.12);break;
      case 'rejectSwap':this.tone(246.94,.14,'sine',.02,now);break;
      case 'modal':this.tone(520,.09,'sine',.018,now);this.noise(.035,.006,2200,now);break;
      case 'map':this.tone(523.25,.25,'sine',.045,now);this.tone(659.25,.36,'sine',.035,now+.11);break;
      case 'select':this.tone(440,.12,'sine',.035,now);this.tone(659.25,.2,'sine',.03,now+.07);break;
      case 'homeOpen':this.duck(.8);this.tone(220,.45,'sine',.028,now);this.tone(329.63,.65,'sine',.022,now+.11);this.tone(493.88,.75,'sine',.018,now+.25);break;
      case 'heartbeat':this.tone(52,.17,'sine',.085,now);this.tone(44,.2,'sine',.065,now+.18);break;
      case 'reveal':case 'suspense':this.duck(1.5);this.tone(58,.85,'sine',.055,now);this.tone(73.42,1.1,'triangle',.022,now+.2);break;
      case 'carton':this.noise(.19,.035,540,now);this.tone(92,.2,'sine',.05,now+.025);break;
      case 'good':this.tone(523.25,.55,'sine',.06,now);this.tone(659.25,.65,'sine',.052,now+.07);this.tone(783.99,.85,'sine',.046,now+.14);break;
      case 'bad':this.tone(174.61,.62,'triangle',.055,now);this.tone(130.81,.85,'sine',.052,now+.09);this.tone(98,.95,'sine',.04,now+.18);break;
      case 'impact':this.duck(1.7);this.noise(.62,.028,420,now);this.tone(55,.95,'sine',.085,now);this.tone(82.41,1.15,'triangle',.054,now+.08);this.tone(164.81,1.1,'sine',.035,now+.22);break;
      case 'tab':this.tone(660,.075,'sine',.015,now);this.tone(880,.09,'sine',.012,now+.045);break;
      case 'dismiss':this.tone(440,.065,'sine',.012,now);break;
      case 'black':this.tone(82.41,.7,'sine',.065,now);this.tone(123.47,.9,'triangle',.05,now+.2);this.tone(185,.95,'sine',.04,now+.48);break;
      case 'mystery':this.tone(110,.35,'sine',.045,now);this.tone(164.81,.48,'triangle',.025,now+.14);break;
      case 'peel':this.noise(.38,.022,1250,now);this.tone(246.94,.34,'triangle',.025,now+.04);this.tone(196,.42,'sine',.018,now+.22);break;
      case 'answer':this.noise(.045,.035,780,now);this.tone(260,.1,'sine',.035,now+.04);this.duck(.9);break;
      case 'swap':this.noise(.33,.028,850,now);this.tone(98,.28,'sine',.06,now+.58);this.duck(.55);break;
      case 'poll':this.tone(880,.055,'sine',.018,now);break;
      case 'pollYes':this.tone(620+Math.min(19,amount)*17,.06,'sine',.018,now);break;
      case 'pollNo':this.tone(360+Math.min(19,amount)*11,.065,'triangle',.016,now);break;
      case 'mapEliminate':this.noise(.12,.018,260+Math.min(9,amount)*38,now);this.tone(92+Math.min(9,amount)*4,.19,'sine',.025,now+.025);break;
      case 'pen':this.penTick(amount);break;
      case 'shred':this.shred();break;
      case 'fanfare':this.duck(1.4);this.tone(261.63,.65,'triangle',.045,now);this.tone(329.63,.7,'triangle',.04,now+.1);this.tone(392,.8,'triangle',.038,now+.2);this.tone(523.25,1,'sine',.04,now+.34);for(let i=0;i<4;i++)this.noise(.16,.018,1800,now+.5+i*.12);break;
      case 'low':this.tone(392,.22,'sine',.03,now);this.tone(329.63,.3,'sine',.027,now+.14);this.tone(261.63,.4,'sine',.025,now+.3);break;
      case 'clap':this.noise(.13,.04,1100,now);this.noise(.13,.035,1350,now+.17);this.noise(.16,.03,980,now+.34);break;
      default:this.tone(587.33,.07,'sine',.018,now);
    }
  }
  startPhoneRing(){
    if(!this.ctx){this.unlock().then(()=>this.startPhoneRing()).catch(()=>{});return;}
    this.stopPhoneRing();this.ringing=true;this.duck(1.7);
    const ring=()=>{if(!this.ringing||!this.ctx)return;const at=this.ctx.currentTime;[0,.13,.26].forEach(offset=>{this.tone(425,.3,'sine',.043,at+offset);this.tone(455,.3,'sine',.036,at+offset,1.2);});};
    ring();this.ringTimer=setInterval(ring,2800);
  }
  stopPhoneRing(){this.ringing=false;if(this.ringTimer){clearInterval(this.ringTimer);this.ringTimer=null;}}
  penTick(index){if(!this.ctx)return;const at=this.ctx.currentTime;this.noise(.085,.018,2250,at);const pulse=.028+Math.min(index,6)*.003;this.tone(54+index*1.7,.16,'sine',pulse,at+.025);this.tone(185+index*24,.21,'triangle',.012+index*.0015,at+.09);if(index>=4){this.tone(329.63,.52,'sine',.034,at+.14);this.tone(392,.58,'sine',.027,at+.18);}}
  speakBlip(pitchBase=205,isVowel=true){if(!this.ctx||!this.voicesEnabled||!this.sfxGain)return;const now=this.ctx.currentTime,osc=this.ctx.createOscillator(),filter=this.ctx.createBiquadFilter(),amp=this.ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(pitchBase,now);filter.type='bandpass';filter.frequency.value=isVowel?820:1280;filter.Q.value=1.05;amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(isVowel?.013:.007,now+.012);amp.gain.exponentialRampToValueAtTime(.0001,now+.075);osc.connect(filter);filter.connect(amp);amp.connect(this.sfxGain);osc.start(now);osc.stop(now+.085);}
  shred(){if(!this.ctx)return;const at=this.ctx.currentTime;this.duck(1.3);this.tone(58,1.25,'sawtooth',.036,at);for(let i=0;i<10;i++)this.noise(.15,.038,1750,at+.08+i*.087);}
}
const Sound=new SoundEngine();

/* -------------------------------------------------------------------------- */
/* Canvas studio surfaces and cached procedural material tiles. */
let backdropFrame=0,backdropCtx=null,backdropCanvas=null,backdropParticles=[];
function makeTextureTiles(){const canvas=$('#textureCache');const ctx=canvas.getContext('2d');const create=(kind)=>{canvas.width=128;canvas.height=128;ctx.clearRect(0,0,128,128);if(kind==='paper'){ctx.fillStyle='#b8d0d6';ctx.fillRect(0,0,128,128);for(let i=0;i<420;i++){ctx.fillStyle=`rgba(${i%2?255:24},${i%2?255:60},${i%2?255:72},${Math.random()*.16})`;ctx.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*2,1);}}else if(kind==='metal'){ctx.fillStyle='#8d98a1';ctx.fillRect(0,0,128,128);for(let y=0;y<128;y++){ctx.fillStyle=`rgba(255,255,255,${Math.random()*.1})`;ctx.fillRect(0,y,128,Math.random()*1.3+.2);}}else{ctx.fillStyle='#65452e';ctx.fillRect(0,0,128,128);for(let i=0;i<22;i++){const y=Math.random()*128;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=128;x+=8)ctx.lineTo(x,y+Math.sin((x+i)*.04)*2+Math.sin(x*.17+i)*1.3);ctx.strokeStyle=`rgba(${Math.random()>.5?230:20},${Math.random()>.5?185:8},${Math.random()>.5?125:4},.13)`;ctx.lineWidth=.5+Math.random()*1.2;ctx.stroke();}}return `url(${canvas.toDataURL('image/png')})`;};const root=document.documentElement;root.style.setProperty('--paper-texture',create('paper'));root.style.setProperty('--metal-texture',create('metal'));root.style.setProperty('--wood-texture',create('wood'));}
function resizeBackdrop(){backdropCanvas=$('#studioBackdropCanvas');backdropCtx=backdropCanvas.getContext('2d');const dpr=Math.min(window.devicePixelRatio||1,2);backdropCanvas.width=Math.round(innerWidth*dpr);backdropCanvas.height=Math.round(innerHeight*dpr);backdropCanvas.style.width=`${innerWidth}px`;backdropCanvas.style.height=`${innerHeight}px`;backdropCtx.setTransform(dpr,0,0,dpr,0,0);if(!backdropParticles.length){backdropParticles=Array.from({length:22},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:2+Math.random()*4,phase:Math.random()*Math.PI*2,speed:.12+Math.random()*.3,drift:(Math.random()-.5)*.14}));}}
function drawStudioBackdrop(time){if(!backdropCtx||!backdropCanvas)return;const ctx=backdropCtx,w=innerWidth,h=innerHeight,t=time*.001;ctx.clearRect(0,0,w,h);
  const wall=ctx.createRadialGradient(w*.5,h*.31,10,w*.5,h*.4,w*.78);wall.addColorStop(0,'#1a3975');wall.addColorStop(.52,'#0e1e47');wall.addColorStop(1,'#030712');ctx.fillStyle=wall;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.globalAlpha=.22;const module=48;for(let y=70;y<h*.46;y+=module){for(let x=0;x<w;x+=module){const stagger=(Math.floor(y/module)%2)*module*.5;const xx=x+stagger;ctx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i;const px=xx+Math.cos(a)*module*.46,py=y+Math.sin(a)*module*.46;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle=(Math.floor(x/module+y/module)%3===0)?'rgba(103,125,202,.13)':'rgba(172,113,196,.09)';ctx.fill();}}ctx.restore();
  /* Six soft volumetric studio beams. */
  ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<6;i++){const x=w*(.08+i*.168);const phase=t*.17+i*1.23;const sway=Math.sin(phase)*.12;const topX=x+w*sway*.16;const endX=x+w*sway*.52;const width=w*(.13+i%2*.03);const gradient=ctx.createLinearGradient(topX,0,endX,h*.72);const col=i%2?'116,152,255':'255,214,128';gradient.addColorStop(0,`rgba(${col},.04)`);gradient.addColorStop(.35,`rgba(${col},.09)`);gradient.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(topX-5,0);ctx.lineTo(topX+5,0);ctx.lineTo(endX+width,h*.78);ctx.lineTo(endX-width,h*.78);ctx.closePath();ctx.fill();}ctx.restore();
  /* Walnut theatre floor with a central vanishing point. */
  const horizon=h*.43;ctx.save();ctx.beginPath();ctx.moveTo(0,horizon);ctx.lineTo(w,horizon);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();const floor=ctx.createLinearGradient(0,horizon,0,h);floor.addColorStop(0,'#3b2b20');floor.addColorStop(.28,'#4a3524');floor.addColorStop(1,'#100a07');ctx.fillStyle=floor;ctx.fill();ctx.clip();
  const boardCols=['#4a3524','#3d2b1c','#543c29','#322216'];for(let i=-5;i<18;i++){const x0=w*.5+(i*w*.12);ctx.beginPath();ctx.moveTo(w*.5+(i*w*.018),horizon);ctx.lineTo(x0,h);ctx.strokeStyle='rgba(10,6,3,.56)';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.moveTo(w*.5+(i*w*.018)+1,horizon);ctx.lineTo(x0+1,h);ctx.strokeStyle='rgba(226,181,119,.11)';ctx.lineWidth=1;ctx.stroke();}
  for(let j=0;j<14;j++){const p=j/14;const y=horizon+(h-horizon)*p*p;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.strokeStyle='rgba(10,6,3,.22)';ctx.lineWidth=1.5;ctx.stroke();}
  for(let i=0;i<38;i++){const x=(i*173.7)%w;const y=horizon+((i*71.3)%(h-horizon));const wave=Math.sin(x*.014+y*.013+t*.5)*3;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+20,y+wave,x+60,y-wave,x+95,y+wave*.3);ctx.strokeStyle=`rgba(226,181,119,${.022+.008*Math.sin(i*1.7)})`;ctx.lineWidth=.7;ctx.stroke();}
  const reflect=ctx.createLinearGradient(0,horizon,0,h);reflect.addColorStop(0,'rgba(255,215,145,0)');reflect.addColorStop(.27,'rgba(255,220,155,.12)');reflect.addColorStop(.62,'rgba(255,211,131,.015)');reflect.addColorStop(1,'rgba(255,211,131,0)');ctx.fillStyle=reflect;ctx.fillRect(w*.18,horizon,w*.64,h-horizon);
  [0,1,2].forEach((k)=>{ctx.beginPath();ctx.ellipse(w*.5,h*.65+k*27,w*(.18+k*.09),h*(.025+k*.012),0,0,Math.PI*2);ctx.strokeStyle=`rgba(239,197,107,${.16-k*.035})`;ctx.lineWidth=2;ctx.stroke();});ctx.restore();
  /* Bokeh dots use transform and alpha only. */
  ctx.save();for(const p of backdropParticles){p.y-=p.speed;if(p.y< -10){p.y=h+10;p.x=Math.random()*w;}p.x+=p.drift;const alpha=.13+.22*(.5+.5*Math.sin(t*.8+p.phase));ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,222,151,${alpha})`;ctx.shadowColor='rgba(255,214,128,.45)';ctx.shadowBlur=p.r*3;ctx.fill();}ctx.restore();
}
let lastBackdropDraw=0;function backdropLoop(time){if(!lastBackdropDraw||time-lastBackdropDraw>=33){drawStudioBackdrop(time);lastBackdropDraw=time;}backdropFrame=requestAnimationFrame(backdropLoop);}

/* -------------------------------------------------------------------------- */
/* Original SVG identity, flags, host and map. */
function parcelLogoSvg(prefix,transform=''){
  return `<g transform="${transform}">
    <defs><linearGradient id="${prefix}BoxTop" x2="0" y2="1"><stop stop-color="#8ed0ea"/><stop offset=".74" stop-color="#59a8cd"/><stop offset=".76" stop-color="#dfc08d"/><stop offset="1" stop-color="#a97c46"/></linearGradient><linearGradient id="${prefix}BoxFront" x2=".8" y2="1"><stop stop-color="#8ed0ea"/><stop offset=".58" stop-color="#3e8fb8"/><stop offset="1" stop-color="#266187"/></linearGradient><linearGradient id="${prefix}BoxSide" x2="1" y2=".3"><stop stop-color="#1d4966"/><stop offset="1" stop-color="#123045"/></linearGradient><linearGradient id="${prefix}Paper" x2="0" y2="1"><stop stop-color="#fbf7ec"/><stop offset="1" stop-color="#e8dfc8"/></linearGradient><radialGradient id="${prefix}Wax" cx="35%" cy="30%"><stop stop-color="#ff7066"/><stop offset=".42" stop-color="#d91e23"/><stop offset=".85" stop-color="#7a0910"/></radialGradient></defs>
    <path d="M0 22 43 2 88 23 44 45Z" fill="url(#${prefix}BoxTop)" stroke="#dfc08d" stroke-width="2"/>
    <path d="M0 22 44 45V112L0 90Z" fill="url(#${prefix}BoxFront)" stroke="#d7c49f" stroke-width="1.7"/>
    <path d="M44 45 88 23V90L44 112Z" fill="url(#${prefix}BoxSide)" stroke="#c2b08d" stroke-width="1.7"/>
    <path d="M8 53 33 65V99L8 87Z" fill="url(#${prefix}Paper)" stroke="#20344c" stroke-width="2"/>
    <text x="20" y="87" text-anchor="middle" font-family="Archivo Black" font-size="25" fill="#101319">?</text>
    <path d="M70 27 C61 39 77 43 67 55 S76 70 66 83" fill="none" stroke="#e6ca8c" stroke-width="3" stroke-linecap="round"/>
    <path d="M67 71 Q56 77 62 88 Q73 99 82 87 Q86 76 67 71Z" fill="url(#${prefix}Wax)" stroke="#f47e74" stroke-width="1.4"/>
    <path d="M64 78 Q68 72 73 77" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}
function renderHeroLogoSVG(prefix='hero'){
  const word=language==='it'?'AFFARE':'DEAL',short=language==='it'?'IL TUO':'YOUR';
  return `<svg viewBox="0 0 680 230" role="img" aria-label="${language==='it'?'Il Tuo Affare':'Your Deal'}"><defs>
    <linearGradient id="${prefix}Shield" x2="0" y2="1"><stop stop-color="#1f58c2"/><stop offset="1" stop-color="#08193d"/></linearGradient>
    <linearGradient id="${prefix}Gold" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".46" stop-color="#ffe894"/><stop offset="1" stop-color="#eba118"/></linearGradient>
    <linearGradient id="${prefix}Red" x2="0" y2="1"><stop stop-color="#e83a34"/><stop offset="1" stop-color="#9b111e"/></linearGradient>
    <clipPath id="${prefix}WordClip"><text x="352" y="166" text-anchor="middle" font-family="Archivo Black" font-size="90" letter-spacing="-2">${word}</text></clipPath>
  </defs>
  <path d="M126 42 Q126 29 145 29 H552 Q568 29 570 48 L584 108 568 190 Q566 205 549 205 H145 Q126 205 122 187 L108 108Z" fill="#040d21" stroke="#e9b64e" stroke-width="8"/>
  <path d="M135 43 Q135 36 149 36 H549 Q560 36 563 49 L575 107 560 186 Q558 198 546 198 H146 Q132 198 130 184 L118 108Z" fill="url(#${prefix}Shield)" stroke="#fff0ad" stroke-width="2.3"/>
  <path d="M145 51 H544 L559 107 546 185 H145 L132 108Z" fill="none" stroke="rgba(120,185,255,.35)" stroke-width="1.4"/>
  <g transform="translate(340 0)"><path d="M-215 45 -246 27 -235 69 -211 75Z" fill="#720b15"/><path d="M215 45 246 27 235 69 211 75Z" fill="#720b15"/><path d="M-222 39 Q-220 30 -209 30 H209 Q220 30 222 40 L214 72 H-214Z" fill="url(#${prefix}Red)" stroke="#f5cb70" stroke-width="2"/><path d="M-204 36 H204" stroke="#ffb5a3" stroke-width="2" opacity=".55"/><text x="0" y="64" fill="#fff" text-anchor="middle" font-family="Barlow Condensed" font-weight="900" font-size="31" letter-spacing="5">${short}</text></g>
  ${parcelLogoSvg(`${prefix}Parcel`,'translate(28 66) scale(.86) rotate(-5 44 56)')}
  <text x="355" y="174" text-anchor="middle" font-family="Archivo Black" font-size="90" letter-spacing="-2" fill="#040d22" stroke="#040d22" stroke-width="14" stroke-linejoin="round">${word}</text>
  <text x="352" y="170" text-anchor="middle" font-family="Archivo Black" font-size="90" letter-spacing="-2" fill="#784a06" stroke="#06122c" stroke-width="12" stroke-linejoin="round">${word}</text>
  <text x="349" y="166" text-anchor="middle" font-family="Archivo Black" font-size="90" letter-spacing="-2" fill="url(#${prefix}Gold)" stroke="#05112a" stroke-width="8" paint-order="stroke" stroke-linejoin="round">${word}</text>
  <g clip-path="url(#${prefix}WordClip)"><path d="M226 -18 H295 L475 212 H406Z" fill="rgba(255,255,255,.27)" class="logo-shimmer"/></g>
  <path d="M594 48 601 66 620 73 601 80 594 98 587 80 568 73 587 66Z" fill="#fff0aa" stroke="#e9b64e" stroke-width="1.5" class="logo-star"/><path d="M617 144 621 154 633 159 621 164 617 176 613 164 601 159 613 154Z" fill="#f2cb68" class="logo-star small"/>
  </svg>`;
}
function renderCompactLogo(){
  const short=language==='it'?'IL TUO':'YOUR',word=language==='it'?'AFFARE':'DEAL',prefix='navBrand';
  return `<svg viewBox="0 0 290 52" role="img" aria-label="${language==='it'?'Il Tuo Affare':'Your Deal'}"><defs><linearGradient id="${prefix}Gold" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#ffe484"/><stop offset="1" stop-color="#e59b12"/></linearGradient></defs>
    ${parcelLogoSvg(`${prefix}Parcel`,'translate(2 -22) scale(.43)')}
    <rect x="55" y="3" width="56" height="15" rx="3" fill="#bd1d2b" stroke="#ffdc8a" stroke-width=".7"/><text x="83" y="14" text-anchor="middle" font-family="Barlow Condensed" font-weight="900" font-size="10" letter-spacing="1.1" fill="#fff">${short}</text>
    <text x="55" y="45" font-family="Archivo Black" font-size="27" fill="url(#${prefix}Gold)" stroke="#05112a" stroke-width="3" paint-order="stroke" stroke-linejoin="round" transform="skewX(-5)">${word}</text></svg>`;
}
function itFlagSvg(){return '<svg viewBox="0 0 60 36" aria-hidden="true"><rect width="20" height="36" fill="#009246"/><rect x="20" width="20" height="36" fill="#fff"/><rect x="40" width="20" height="36" fill="#ce2b37"/></svg>';}
function ukFlagSvg(uid='uk'){return `<svg viewBox="0 0 60 36" aria-hidden="true"><defs><clipPath id="${uid}Clip"><rect width="60" height="36"/></clipPath></defs><g clip-path="url(#${uid}Clip)"><rect width="60" height="36" fill="#012169"/><path d="M0 0 L60 36 M60 0 L0 36" stroke="#fff" stroke-width="8"/><path d="M0 0 L30 18" stroke="#c8102e" stroke-width="3" transform="translate(0,-1.5)"/><path d="M60 0 L30 18" stroke="#c8102e" stroke-width="3" transform="translate(-1.5,-1)"/><path d="M30 18 L60 36" stroke="#c8102e" stroke-width="3" transform="translate(0,1.5)"/><path d="M30 18 L0 36" stroke="#c8102e" stroke-width="3" transform="translate(1.5,1)"/><path d="M30 0 V36 M0 18 H60" stroke="#fff" stroke-width="11"/><path d="M30 0 V36 M0 18 H60" stroke="#c8102e" stroke-width="6.5"/></g></svg>`;}
let hostSvgId=0;
function hostSvg(mood='neutral'){
  const id=`hostFace${++hostSvgId}`;
  const brows=mood==='tense'||mood==='shock'?'M32 36 Q42 28 50 35 M54 35 Q64 28 72 36':'M32 36 Q42 32 50 36 M54 36 Q64 32 72 36';
  const smile=mood==='happy'?'M37 53 Q52 70 67 53':mood==='wry'?'M40 56 Q55 62 67 52':mood==='tense'?'M40 59 Q52 52 65 59':mood==='shock'?'M44 54 Q52 47 60 54 Q60 66 52 66 Q44 66 44 54Z':'M39 56 Q52 60 65 56';
  return `<svg viewBox="0 0 104 126" role="img" aria-label="${language==='it'?'Conduttore':'Host'}"><defs><linearGradient id="${id}Jacket" x2="0" y2="1"><stop stop-color="#263d65"/><stop offset="1" stop-color="#061229"/></linearGradient><linearGradient id="${id}Tie" x2="0" y2="1"><stop stop-color="#e9be64"/><stop offset=".3" stop-color="#9d2330"/><stop offset="1" stop-color="#4d101c"/></linearGradient></defs>
  <ellipse cx="52" cy="121" rx="34" ry="4" fill="#000" opacity=".3"/><g class="host-body"><path d="M12 121 Q14 88 31 76 L42 72 H62 L73 76 Q91 89 93 121Z" fill="url(#${id}Jacket)" stroke="#7692b4" stroke-width="1.3"/><path d="M39 74 52 91 65 74 59 121 H45Z" fill="#f4f3ed"/><path d="M49 85 55 85 60 113 52 121 44 113Z" fill="url(#${id}Tie)"/><path d="M29 79 43 74 52 90 38 98Z M75 79 61 74 52 90 66 98Z" fill="#344e76" stroke="#91aac7" stroke-width="1"/>
  <g class="host-head"><path d="M43 32 Q45 12 55 12 Q72 13 74 34 L72 57 Q66 71 52 73 Q37 69 32 55 L30 37Q31 20 43 32Z" fill="#e8b88e" stroke="#8d5f48" stroke-width="1.5"/><path d="M29 40 Q23 10 54 7 Q81 7 78 39 L72 29 Q59 31 49 23 Q42 34 29 40Z" fill="#302017"/><path d="M33 26 Q43 16 54 19 Q68 16 76 29" fill="none" stroke="#513020" stroke-width="5" stroke-linecap="round"/><path d="${brows}" fill="none" stroke="#3b251d" stroke-width="2.5" stroke-linecap="round"/><g class="host-eyes"><ellipse cx="42" cy="44" rx="3.2" ry="2.2" fill="#172235"/><ellipse cx="62" cy="44" rx="3.2" ry="2.2" fill="#172235"/><path class="host-blink" d="M37 44h10m10 0h10" stroke="#65402e" stroke-width="2.8" stroke-linecap="round"/></g><path d="M51 46 Q46 54 53 55" fill="none" stroke="#a26d4e" stroke-width="1.5"/><path class="mouth-closed" d="${smile}" fill="none" stroke="#8f3d45" stroke-width="2.5" stroke-linecap="round"/><ellipse class="mouth-open" cx="52" cy="57" rx="6" ry="4.3" fill="#61232b" stroke="#8f3d45" stroke-width="1.2"/><path d="M36 58 Q52 66 68 58" fill="none" stroke="#fff2e4" stroke-width="1" opacity=".5"/></g><path d="M31 77 18 87 27 99 40 88 M73 77 86 87 77 99 64 88" fill="#182a4a" stroke="#829cb9" stroke-width="1.4"/><circle cx="74" cy="89" r="3" fill="#dcb758" stroke="#fff0ad" stroke-width=".7"/></g></svg>`;
}
const mapShapes=[
 {name:REGIONS[18],label:'Valle d’Aosta',x:164,y:81,d:'M145 58 Q171 39 198 55 L205 82 Q190 102 161 100 L142 82Z'},
 {name:REGIONS[11],label:'Piemonte',x:118,y:140,d:'M100 92 Q126 83 145 64 L162 102 Q174 127 158 155 L137 192 Q118 188 97 177 L69 153 Q78 120 100 92Z'},
 {name:REGIONS[8],label:'Lombardia',x:207,y:139,d:'M162 101 Q190 80 222 90 L259 111 L265 145 L238 178 L192 174 L157 153 L171 126Z'},
 {name:REGIONS[16],label:'Trentino-Alto Adige',x:273,y:82,d:'M245 52 Q265 33 288 48 L311 77 L300 116 L271 130 L250 104Z'},
 {name:REGIONS[19],label:'Veneto',x:303,y:153,d:'M263 128 Q292 113 321 125 L350 145 L354 176 L325 198 L284 182 L258 160Z'},
 {name:REGIONS[5],label:'Friuli-Venezia Giulia',x:360,y:119,d:'M319 89 Q348 77 371 98 L385 124 L355 152 L331 142 L314 125Z'},
 {name:REGIONS[7],label:'Liguria',x:104,y:205,d:'M65 181 Q96 169 126 184 L160 204 Q153 221 130 224 L91 211 L58 198Z'},
 {name:REGIONS[4],label:'Emilia-Romagna',x:243,y:204,d:'M155 180 Q190 167 222 181 L258 172 L285 186 L324 191 L341 216 L309 232 L269 222 L236 233 L198 220 L166 225 L143 206Z'},
 {name:REGIONS[15],label:'Toscana',x:160,y:267,d:'M125 231 L165 223 L194 244 L203 279 L183 314 L154 305 L128 278 L113 253Z'},
 {name:REGIONS[17],label:'Umbria',x:215,y:278,d:'M197 244 L222 239 L238 262 L232 295 L213 314 L194 290Z'},
 {name:REGIONS[9],label:'Marche',x:265,y:263,d:'M239 224 L270 220 L295 238 L295 272 L276 299 L245 286 L232 260Z'},
 {name:REGIONS[6],label:'Lazio',x:183,y:341,d:'M160 310 L195 299 L220 321 L212 354 L193 380 L166 365 L147 336Z'},
 {name:REGIONS[0],label:'Abruzzo',x:246,y:333,d:'M224 306 L253 293 L279 309 L280 340 L253 361 L219 352Z'},
 {name:REGIONS[10],label:'Molise',x:294,y:367,d:'M280 347 L301 339 L317 358 L309 383 L286 386 L272 366Z'},
 {name:REGIONS[3],label:'Campania',x:245,y:394,d:'M213 369 L247 359 L279 376 L287 405 L268 432 L240 417 L216 401 L199 385Z'},
 {name:REGIONS[12],label:'Puglia',x:354,y:365,d:'M286 310 Q315 303 342 319 L365 343 L392 351 L425 340 L438 364 L417 394 L391 401 L369 392 L344 384 L326 393 L304 378 L315 357 L288 349Z'},
 {name:REGIONS[1],label:'Basilicata',x:327,y:422,d:'M289 415 L321 390 L354 399 L367 421 L350 447 L320 455 L293 439Z'},
 {name:REGIONS[2],label:'Calabria',x:380,y:486,d:'M355 447 L383 433 L400 456 L389 489 L408 518 L395 544 L377 524 L365 492 L350 468Z'},
 {name:REGIONS[13],label:'Sardegna',x:87,y:424,d:'M75 354 Q104 338 127 361 L145 401 L137 454 L113 500 L83 489 L64 446 L62 395Z'},
 {name:REGIONS[14],label:'Sicilia',x:350,y:592,d:'M392 548 Q405 550 415 562 L405 574 L389 580 L380 592 L361 602 L344 613 L319 620 L298 613 L284 599 L297 585 L319 576 L342 565 L366 557 L382 552Z'}
];
function renderItalyMapSvg(prefix='map',states={}){
  const palette=['#f2c47d','#e8b874','#d58b42','#c77b3a','#edbd75','#d28a45'];
  const gradients=mapShapes.map((r,i)=>`<linearGradient id="${prefix}Region${i}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${palette[i%palette.length]}"/><stop offset=".56" stop-color="#db9247"/><stop offset="1" stop-color="#a95e28"/></linearGradient>`).join('');
  const gold=`${prefix}mapGold`,selected=`${prefix}mapSelected`,winner=`${prefix}mapWinner`,extrude=`${prefix}Extrude`,shadow=`${prefix}Shadow`;
  const groups=mapShapes.map((r,i)=>{
    const regionIndex=REGIONS.indexOf(r.name),status=states[regionIndex]||'';
    const cls=['italy-region',status,[4,5,7,10,17,18].includes(regionIndex)?'small-name':''].filter(Boolean).join(' ');
    const style=`--map-gold:url(#${gold});--map-selected:url(#${selected});--map-winner:url(#${winner})`;
    return `<g class="${cls}" data-region="${regionIndex}" tabindex="0" role="button" aria-label="${regionName(regionIndex)}" style="${style}">
      <path d="${r.d}" transform="translate(8 10)" fill="rgba(8,38,68,.4)" filter="url(#${shadow})"/>
      <path d="${r.d}" transform="translate(4 5)" fill="url(#${extrude})" stroke="#784519" stroke-width="1.2" stroke-linejoin="round"/>
      <path class="region-top" d="${r.d}" fill="url(#${prefix}Region${i})" stroke="#fff4dc" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="${r.d}" transform="translate(-.6 -.6)" fill="none" stroke="rgba(255,255,255,.42)" stroke-width=".8" stroke-linejoin="round" pointer-events="none"/>
      <text class="map-region-name" x="${r.x}" y="${r.y}" pointer-events="none">${regionName(regionIndex)}</text>
      ${status==='selected'?`<g transform="translate(${r.x+15} ${r.y-16})"><circle r="9" fill="#f4d36c" stroke="#fff5c3" stroke-width="2"/><path d="m-4 0 3 3 6-7" fill="none" stroke="#263b5d" stroke-width="2.5" stroke-linecap="round"/></g>`:''}
    </g>`;
  }).join('');
  return `<svg class="italy-map" viewBox="0 0 490 700" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${language==='it'?'Mappa delle 20 regioni d’Italia':'Map of Italy’s 20 regions'}"><defs>
    <filter id="${shadow}" x="-28%" y="-28%" width="165%" height="165%"><feGaussianBlur stdDeviation="3.4"/></filter>
    <linearGradient id="${extrude}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#925221"/><stop offset=".5" stop-color="#6f3d16"/><stop offset="1" stop-color="#4a250b"/></linearGradient>
    <linearGradient id="${gold}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff3a6"/><stop offset=".5" stop-color="#ffe885"/><stop offset="1" stop-color="#b36a0d"/></linearGradient>
    <linearGradient id="${selected}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8e9a1"/><stop offset=".5" stop-color="#d7a93e"/><stop offset="1" stop-color="#235caf"/></linearGradient>
    <linearGradient id="${winner}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9ffb9"/><stop offset=".45" stop-color="#55d28b"/><stop offset="1" stop-color="#987116"/></linearGradient>
    ${gradients}
  </defs>
  <path d="M65 47 Q140 5 218 48 L288 34 370 81 402 144 370 205 348 254 310 308 356 349 427 338 436 374 402 412 376 451 411 513 400 561 370 547 351 505 340 466 300 455 270 428 233 404 197 390 158 369 124 301 94 259 48 206 57 136Z M58 352 Q81 337 112 352 L144 390 143 453 121 505 86 510 63 466 53 411Z M276 546 Q323 527 367 540 L420 557 425 575 396 598 368 619 337 632 305 625 281 607 267 580Z" fill="rgba(23,82,132,.18)" stroke="rgba(255,255,255,.22)" stroke-width="1" fill-rule="evenodd"/>
  ${groups}<path d="M72 355 Q104 337 126 360 M392 548 Q405 550 415 562" stroke="rgba(255,255,255,.35)" fill="none" stroke-width="1" pointer-events="none"/></svg>`;
}
function avatarSvg(index=0,pose='idle'){const skins=['#f0c39b','#c98e69','#9b644e','#e6b38a','#c17c55','#f1caa7'];const hairs=['#32231d','#6d4932','#191b22','#9a6b3b','#b68a55','#463638'];const jackets=['#203c69','#6b3645','#435c70','#3a4b41','#39416c','#775336'];const skin=skins[index%skins.length],hair=hairs[(index*3)%hairs.length],jacket=jackets[(index*5)%jackets.length];const glasses=index%5===0?'<path d="M33 35h13m9 0h13m-13 0h-9" stroke="#282a30" stroke-width="2" fill="none"/><rect x="32" y="31" width="14" height="9" rx="3" fill="none" stroke="#293546" stroke-width="2"/><rect x="54" y="31" width="14" height="9" rx="3" fill="none" stroke="#293546" stroke-width="2"/>':'';const arms=pose==='clap'?'<g class="avatar-arms"><path d="M25 67 36 52 48 63 M75 67 64 52 52 63" fill="none" stroke="'+skin+'" stroke-width="7" stroke-linecap="round"/><circle cx="49" cy="60" r="5" fill="'+skin+'"/><circle cx="56" cy="60" r="5" fill="'+skin+'"/></g>':pose==='shock'?'<g class="avatar-arms"><path d="M25 67 23 42 32 35 M75 67 77 42 68 35" fill="none" stroke="'+skin+'" stroke-width="7" stroke-linecap="round"/></g>':'<g class="avatar-arms"><path d="M26 70 17 89 M74 70 83 89" stroke="'+skin+'" stroke-width="7" stroke-linecap="round"/></g>';const mouth=pose==='shock'?'M45 51 Q50 62 56 51 Q51 47 45 51Z':'M43 51 Q51 59 59 51';return `<svg class="avatar-svg ${pose}" viewBox="0 0 100 112" aria-hidden="true"><ellipse cx="50" cy="107" rx="27" ry="3" fill="#000" opacity=".25"/><g class="avatar-body"><path d="M15 111 Q16 77 32 68 L43 64 H58 L69 68 Q84 79 85 111Z" fill="${jacket}" stroke="rgba(255,255,255,.25)" stroke-width="1.2"/><path d="M39 67 50 84 61 67 57 111 H43Z" fill="#ece9df"/><path d="M48 80 53 80 58 102 50 110 43 102Z" fill="#9d2430"/><path d="M32 70 42 67 50 84 39 91Z M68 70 58 67 50 84 61 91Z" fill="rgba(255,255,255,.12)"/><ellipse cx="50" cy="41" rx="22" ry="27" fill="${skin}" stroke="#794e3c" stroke-width="1"/><path d="M27 37 Q22 7 50 9 Q78 9 73 38 L69 29 Q55 30 49 20 Q42 30 27 37Z" fill="${hair}"/><path d="M34 31 Q42 27 47 31 M54 31 Q61 27 67 31" fill="none" stroke="#4b3127" stroke-width="2.4"/><ellipse cx="41" cy="39" rx="2.6" ry="2.2" fill="#172235"/><ellipse cx="60" cy="39" rx="2.6" ry="2.2" fill="#172235"/>${glasses}<path d="${mouth}" fill="none" stroke="#7d3b39" stroke-width="2.4" stroke-linecap="round"/><path d="M27 40 Q29 18 50 17 Q70 17 73 40" fill="none" stroke="${hair}" stroke-width="6" stroke-linecap="round"/>${arms}</g></svg>`;}

/* -------------------------------------------------------------------------- */
/* Reusable parcel and interface factories. */
function createParcelHTML(box,mode='bench',extraClass=''){const number=box&&box.num?box.num:'?';const aria=`${language==='it'?'Pacco':'Parcel'} ${number}`;return `<div class="parcel-figure ${mode==='closeup'?'parcel-closeup':''} ${extraClass}" role="img" aria-label="${aria}"><div class="parcel-side-depth"></div><div class="parcel-lid"></div><div class="parcel-front"></div><div class="parcel-number-label">${number}</div><svg class="parcel-twine" viewBox="0 0 42 100" aria-hidden="true"><path d="M25 0 C18 10 34 15 23 25 C12 35 32 41 22 51 C13 60 28 68 20 78 C16 84 19 89 21 100"/><path d="M24 49 Q10 54 17 64 Q26 72 33 63 Q39 54 25 49"/></svg><div class="parcel-seal"></div><div class="parcel-lid-interior hidden"></div></div>`;}
function shortRegionName(index){const map={4:language==='it'?'Emilia R.':'Emilia R.',5:language==='it'?'Friuli V.G.':'Friuli V.G.',16:language==='it'?'Trentino A.A.':'Trentino A.A.'};return map[index]||regionName(index);}
function regionTagMarkup(index){const full=regionName(index),short=shortRegionName(index);return `<span class="region-tag" title="${full}" aria-label="${full}">${short.toLocaleUpperCase(language==='it'?'it-IT':'en-US')}</span>`;}
function parcelCardMarkup(box,opts={}){const region=opts.showRegion!==false&&box.regionIndex!==null?regionTagMarkup(box.regionIndex):'';return `<div class="parcel-card ${opts.clickable?'is-clickable':''}">${createParcelHTML(box,opts.mode||'bench')}${region}</div>`;}
const HOST_LINES={
 it:{
  hostWelcome:['Benvenuto in studio. Oggi ogni pacco può cambiare la partita.','Le luci sono accese, i pacchi sono pronti. Si comincia.','Ben arrivato. Respira, osserva e scegli con calma.','Questa sera la fortuna potrebbe sorprenderti.','Benvenuto. Qui ogni numero nasconde una storia.','Lo studio è pronto, adesso tocca a te.'],
  hostPick:['Ancora {n}. Ogni apertura cambia gli equilibri.','Scegli con attenzione, il prossimo pacco può sorprendere.','Ne mancano {n}. Il tabellone si sta trasformando.','La partita entra nel vivo, apri il prossimo pacco.','Un’altra scelta, un’altra possibilità.','Vediamo cosa si nasconde qui dentro.'],
  blueTiny:['Un piccolo premio blu è uscito. Ottimo per il tuo pacco.','Pochi euro, ma tanta fortuna per la tua posizione.','Un soffio leggero, il tabellone sorride.','Questo era un premio piccolo. Bene così.','Una cifra gentile lascia il gioco.','Il rischio si allontana un pochino.'],
  blueMedium:['Un premio blu in meno. La strada si libera.','Un altro valore contenuto è stato eliminato.','Questo risultato migliora le tue prospettive.','Una buona notizia per il tuo pacco.','Il tabellone perde un premio piccolo.','La fortuna continua a guardarti.'],
  redContained:['È uscito un premio rosso. Ora serve sangue freddo.','Una cifra importante lascia il tabellone.','Il gioco si fa più interessante.','Questo rosso pesa, ma la partita continua.','Una scelta difficile, un risultato intenso.','Il Dottore prenderà nota.'],
  redHeavy:['Un premio pesante è uscito. Che colpo nello studio.','Questa cifra fa rumore. Respira, siamo ancora in gioco.','Un grande premio è stato eliminato. La tensione sale.','Una perdita importante, ma niente è ancora deciso.','Questo rosso cambia il volto della partita.','Adesso ogni scelta vale ancora di più.'],
  jackpot:['Trecentomila euro lasciano il tabellone. Un momento enorme.','Era una cifra straordinaria. Lo studio trattiene il fiato.','Il premio più ambito è uscito. Che emozione.','Una grande occasione è sfumata. Restiamo concentrati.','Questo è un colpo durissimo.','Il tabellone non sarà più lo stesso.'],
  blackFound:['Il Pacco Nero è stato trovato. Ora scopriamo il suo segreto.','Ecco il Pacco Nero. Il suo valore era nascosto a tutti.','Una sorpresa speciale. Il Pacco Nero è uscito.','Il mistero nero è stato aperto.','Il Dottore conosceva questo segreto.','La scatola più misteriosa è stata svelata.'],
  hostPhone:['Silenzio in studio. Il Dottore è in linea.','È arrivata una telefonata. Ascoltiamo il Dottore.','Il telefono squilla. La prossima mossa può cambiare tutto.','Il Dottore vuole parlare con te.','Una chiamata importante interrompe il gioco.','Attenzione, il Dottore ha una proposta.'],
  hostOffer:['Il Dottore ha preparato una cifra. Sarà una buona offerta?','Ascolta con attenzione, questa è la proposta del Dottore.','La posta è alta. Il Dottore mette sul tavolo i suoi numeri.','Ecco l’offerta. La decisione è soltanto tua.','Il Dottore prova a convincerti.','Una cifra sul tavolo, e una scelta da fare.'],
  hostSwap:['Il Dottore propone uno scambio. Vuoi cambiare il tuo pacco?','Una proposta diversa dal solito. Scegli un altro numero.','Potresti cambiare destino con un solo scambio.','Il Dottore ti offre una seconda possibilità.','Un cambio può essere una fortuna oppure un rischio.','La scelta è tua, il bancone è libero.'],
  hostSwapDone:['Cambio effettuato. Il nuovo pacco resta chiuso.','Scambio completato. Il mistero continua.','Hai scelto un altro pacco. Ora vediamo dove porterà.','Il nuovo numero è tuo. Non sappiamo ancora cosa contiene.','Il passaggio è avvenuto. Si riparte.','Il tuo pacco è cambiato, la suspense resta.'],
  hostContinue:['La partita continua. Scegli il prossimo pacco.','Si torna alla balconata. Quale sarà il prossimo?','Ogni pacco aperto ci avvicina al finale.','La prossima chiamata è nelle tue mani.','Il gioco non è finito. Avanti con la scelta.','Lo studio torna in attesa. Apri un altro pacco.'],
  hostFinal:['Siamo al finale. Restano soltanto due pacchi.','Due pacchi, due storie. È il momento della verità.','Il traguardo è vicino. Come vuoi giocarti il finale?','Tutto si decide adesso.','Lo studio è in silenzio, restano due numeri.','Una scelta finale ti aspetta.'],
  luckyWrong:['Non è la regione giusta. Ne restano dieci.','Questa volta non è quella giusta. Il gioco continua.','La prima scelta non ha portato fortuna.','La regione segreta è ancora nascosta.','Il Notaio ci porta al secondo tentativo.','Non mollare, resta un’altra occasione.']
 },
 en:{
  hostWelcome:['Welcome to the studio. Every parcel can change the game.','The lights are on and the parcels are ready. Let us begin.','Take a breath, look around and choose carefully.','Tonight, luck may surprise you.','Welcome. Every number hides a story.','The studio is ready. It is your turn.'],
  hostPick:['There are {n} more. Every reveal changes the balance.','Choose carefully. The next parcel may surprise us.','The board is changing. {n} more to open.','The game is heating up. Choose the next parcel.','Another choice, another possibility.','Let us see what is inside.'],
  blueTiny:['A tiny blue prize is gone. That is good for your parcel.','Just a few euros. A lucky result for you.','A small breath of relief.','That was a very small prize. Good news.','A modest amount leaves the game.','The risk moves a little further away.'],
  blueMedium:['One more blue prize is gone. The path is clearer.','Another modest amount has been removed.','This result improves your chances.','Good news for your parcel.','The board loses another small prize.','Luck is still smiling at you.'],
  redContained:['A red prize is out. Keep your cool.','A significant amount leaves the board.','The game is getting interesting.','That red prize hurts, but the game goes on.','A difficult choice and a tense result.','The Doctor will take note.'],
  redHeavy:['A major prize is gone. What a moment.','That amount makes an impact. Stay calm.','A huge prize has been removed. Tension is rising.','A major loss, but nothing is decided yet.','That red prize changes the game.','Every choice matters even more now.'],
  jackpot:['Three hundred thousand euros leave the board. What a moment.','That was an extraordinary amount. The studio holds its breath.','The biggest prize is gone.','A huge opportunity has disappeared. Stay focused.','That is a painful blow.','The board will never look the same.'],
  blackFound:['The Black Parcel has been found. Let us reveal its secret.','Here is the Black Parcel. Its value was hidden.','A special surprise. The Black Parcel is open.','The black mystery has been revealed.','The Doctor knew this secret.','The most mysterious parcel is now open.'],
  hostPhone:['Silence in the studio. The Doctor is on the line.','A call is coming in. Let us hear the Doctor.','The phone is ringing. The next move could change everything.','The Doctor wants to speak with you.','An important call interrupts the game.','Attention. The Doctor has a proposal.'],
  hostOffer:['The Doctor has prepared an amount. Is it a good offer?','Listen carefully. This is the Doctor’s proposal.','The stakes are high. The Doctor puts his numbers on the table.','Here is the offer. The decision is yours.','The Doctor is trying to convince you.','An amount on the table, and a choice to make.'],
  hostSwap:['The Doctor proposes a swap. Would you change your parcel?','A different kind of offer. Choose another number.','One swap could change your luck.','The Doctor offers you another chance.','A swap can be a gift or a risk.','It is your choice. The bench is ready.'],
  hostSwapDone:['Swap completed. Your new parcel remains closed.','The exchange is complete. The mystery remains.','You chose another parcel. Let us see where it leads.','The new number is yours. Its contents are still secret.','The exchange is done. Let us continue.','Your parcel has changed. The suspense remains.'],
  hostContinue:['The game continues. Choose the next parcel.','Back to the balcony. Which one is next?','Every reveal brings us closer to the finale.','The next choice is yours.','The game is not over. Choose another parcel.','The studio is waiting. Open another parcel.'],
  hostFinal:['We are at the finale. Only two parcels remain.','Two parcels, two stories. It is time.','The finish line is close. How will you play it?','Everything comes down to this moment.','The studio is silent. Two numbers remain.','One final choice is waiting.'],
  luckyWrong:['That is not the right region. Ten remain.','This was not the one. The game continues.','The first choice was not lucky.','The secret region is still hidden.','The Notary takes us to the second attempt.','Do not give up. There is one more chance.']
 }
};
function chooseHostLine(key){const pool=HOST_LINES[language]?.[key];if(!pool)return typeof t(key)==='function'?t(key)(currentBatch):t(key);const last=hostPhraseHistory[`${language}:${key}`];const choices=pool.filter(line=>line!==last);const line=choices[Math.floor(Math.random()*choices.length)]||pool[0];hostPhraseHistory[`${language}:${key}`]=line;return line.replace('{n}',String(Math.max(1,currentBatch)));}
function setHost(key,mood='neutral'){
  const token=++hostTextToken,host=$('#hostAvatar'),bubble=$('#hostBubble');
  host.innerHTML=hostSvg(mood);host.classList.remove('talking');host.dataset.mood=mood;
  const value=chooseHostLine(key);bubble.textContent='';bubble.classList.remove('typing');void bubble.offsetWidth;bubble.classList.add('host-bubble','typing');
  const words=value.split(/(\s+)/).filter(Boolean);let index=0;
  const typeNext=()=>{if(token!==hostTextToken)return;if(index>=words.length){bubble.classList.remove('typing');host.classList.remove('talking');return;}const word=words[index++];bubble.textContent+=word;const vowel=/[aeiouàèéìòù]/i.test(word);host.classList.toggle('talking',vowel);if(vowel&&voicesEnabled)Sound.speakBlip(190+Math.random()*65,true);else if(/[,.!?]/.test(word))host.classList.remove('talking');setTimeout(typeNext,word.trim()?48:12);};
  typeNext();bubble.onclick=()=>{if(token!==hostTextToken)return;hostTextToken++;bubble.textContent=value;bubble.classList.remove('typing');host.classList.remove('talking');};
}
function showToast(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2100);}
function showScreen(id){$$('.screen').forEach(screen=>screen.classList.toggle('active',screen.id===id));const rig=$('#studioStageRig');if(rig){const camera=id==='mapScreen'?{scale:1.035,rx:0,ry:-.5,y:0}:id==='numberScreen'?{scale:1,rx:0,ry:0,y:0}:id==='gameScreen'?{scale:1,rx:0,ry:0,y:0}:{scale:1,rx:0,ry:0,y:0};rig.style.setProperty('--cam-scale',camera.scale);rig.style.setProperty('--cam-rx',`${camera.rx}deg`);rig.style.setProperty('--cam-ry',`${camera.ry}deg`);rig.style.setProperty('--cam-y',`${camera.y}px`);rig.dataset.scene=id;}updateGameHeader();window.scrollTo({top:0,behavior:'instant'});}
function openModal(id){const modal=$('#'+id);if(!modal)return;if(!modal.classList.contains('open'))Sound.effect('modal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-active');}
function openPollPanel(){const panel=$('#pollPanel');if(panel){if(panel.classList.contains('hidden'))Sound.effect('modal');panel.classList.remove('hidden');panel.setAttribute('aria-hidden','false');document.body.classList.add('poll-open');}}
function closePollPanel(){const panel=$('#pollPanel');if(panel){if(!panel.classList.contains('hidden'))Sound.effect('dismiss');panel.classList.add('hidden');panel.setAttribute('aria-hidden','true');}document.body.classList.remove('poll-open');pollAnimationToken++;}
function closeModal(id){const modal=$('#'+id);if(!modal)return;if(modal.classList.contains('open'))Sound.effect('dismiss');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');if(!document.querySelector('.modal-backdrop.open'))document.body.classList.remove('modal-active');}
function hideAllModals(){['acceptModal','finalChoiceModal','historyModal','rulesModal','confirmHomeModal'].forEach(closeModal);document.body.classList.remove('modal-active');}
function addHistory(type,data={}){historyCounter++;gameHistory.push({id:historyCounter,type,turn:Math.max(1,completedTurns+1),remaining:remainingOpponentBoxes().length,data:{...data}});$('#historyCount').textContent=String(gameHistory.filter(item=>item.type==='offer').length);if($('#historyModal')?.classList.contains('open'))renderHistory();}
function remainingOpponentBoxes(){return boxes.filter(box=>!box.owner&&!box.opened);}
function closedBoxes(){return boxes.filter(box=>!box.opened);}
function boxValue(box){return box.black?blackValue:box.award;}
function playerValue(){return playerBox?boxValue(playerBox):0;}
function formatShort(num){return formatMoney(num);}
function applyLanguage(){
  document.documentElement.lang=language;
  $$('[data-i18n]').forEach(node=>{const key=node.dataset.i18n;const val=t(key);if(typeof val==='string')node.textContent=val;});
  $('#navLogo').innerHTML=renderCompactLogo();$('#homeLogo').innerHTML=renderHeroLogoSVG('homeHero');$('#creditsLogo').innerHTML=renderHeroLogoSVG('creditsHero');$('#finalLogo').innerHTML=renderHeroLogoSVG('finalHero');
  $('#langCode').textContent=language.toUpperCase();$('#langToggle').classList.toggle('is-en',language==='en');
  $$('.language-card').forEach(button=>button.classList.toggle('active',button.dataset.lang===language));
  $('#creditsCopy').textContent=t('creditsText');
  if($('#phoneDiskLabel'))$('#phoneDiskLabel').textContent=language==='it'?'DOTTORE':'DOCTOR';
  $$('.phone-caption').forEach(node=>node.textContent=t('doctorPhone'));
  $('#homeNavBtn').setAttribute('aria-label',language==='it'?'Torna alla Home':'Return home');
  if($('#historyModal').classList.contains('open'))renderHistory();
  if(pollDescriptionKey&&$('#pollDescription'))$('#pollDescription').textContent=t(pollDescriptionKey);
  if(gameState==='MAP_INITIAL'||gameState==='LUCKY_REGION'){
    updateMapHeading();
    $$('.italy-region').forEach(group=>{const idx=Number(group.dataset.region),label=group.querySelector('.map-region-name');if(label)label.textContent=regionName(idx);group.setAttribute('aria-label',regionName(idx));});
  }
  if(gameState==='SELECT_NUMBER')renderNumberCarousel();
  if(['MAIN_TURN','PHONE_RINGING','SWAP_SELECTION','OFFER_DECISION','FINAL_CHOICE'].includes(gameState)){
    renderBench();renderPrizeBoards();updateGameHeader();updateInstruction();if($('#historyModal').classList.contains('open'))renderHistory();
  }
  if($('#rulesModal').classList.contains('open'))renderRuleTab(currentRuleTab);
  if(currentFinalResult)renderFinalTextAfterLanguage();
  if(gameState==='OFFER_DECISION'){
    renderOfferActions();
    if(pollResults){$('#pollNoText').textContent=pollResults.no===1?t('wouldReject'):t('wouldRejectPlural');$('#pollYesText').textContent=pollResults.yes===1?t('wouldAccept'):t('wouldAcceptPlural');$('#pollButton').querySelector('span').textContent=t('surveyResult');$('#pollDescription').textContent=t(pollResults.description||pollDescriptionKey);}
  }
  if(gameState==='GAME_OVER')renderFinalTextAfterLanguage();
  if(gameState==='FINAL_CHOICE')updateFinalChoiceHint();
  const labels=language==='it'?{
    music:['Musica di sottofondo','Attiva o disattiva la musica'],mute:['Audio disattivato','Attiva l’audio'],lang:['Cambia lingua'],help:['Apri il regolamento'],home:['Torna alla Home'],phone:['Rispondi alla chiamata del Dottore'],brand:['Torna alla Home'],rulesClose:['Chiudi il regolamento'],pollClose:['Torna all’offerta'],historyClose:['Chiudi le offerte precedenti'],orbitPrev:['Ruota i pacchi a sinistra'],orbitNext:['Ruota i pacchi a destra']
  }:{
    music:['Background music','Toggle background music'],mute:['Muted audio','Unmute audio'],lang:['Change language'],help:['Open the rules'],home:['Return Home'],phone:['Answer the Doctor’s call'],brand:['Return Home'],rulesClose:['Close the rules'],pollClose:['Back to the offer'],historyClose:['Close previous offers'],orbitPrev:['Rotate parcels left'],orbitNext:['Rotate parcels right']
  };
  const ariaTargets=[['musicToggle',labels.music[0]+'. '+labels.music[1]],['muteBtn',labels.mute[1]],['langToggle',labels.lang[0]],['helpBtn',labels.help[0]],['homeNavBtn',labels.home[0]],['phoneAnswer',labels.phone[0]],['brandHome',labels.brand[0]],['rulesClose',labels.rulesClose[0]],['pollCloseX',labels.pollClose[0]],['historyCloseX',labels.historyClose[0]],['orbitPrev',labels.orbitPrev[0]],['orbitNext',labels.orbitNext[0]]];
  ariaTargets.forEach(([id,label])=>{const node=$('#'+id);if(node){node.setAttribute('aria-label',label);node.setAttribute('title',label);}});
  const skip=$('#openingSkip');if(skip&&!skip.classList.contains('hidden'))skip.textContent=language==='it'?'Continua':'Continue';
  updateMusicControls();setVolume(volume);setMusicLevel(musicLevel);setEffectsLevel(effectsLevel);
}
let languageFlipTimer=null;
function changeLanguage(next){
  if(!I18N[next]||next===language)return;
  const button=$('#langToggle');if(languageFlipTimer){clearTimeout(languageFlipTimer);languageFlipTimer=null;}
  button.classList.remove('is-flipping');void button.offsetWidth;button.classList.add('is-flipping');Sound.effect('tap');language=next;
  try{applyLanguage();}catch(error){console.error('Language refresh failed:',error);}
  finally{button.classList.toggle('is-en',language==='en');languageFlipTimer=setTimeout(()=>{button.classList.remove('is-flipping');languageFlipTimer=null;},480);}
}
function updateRangeFill(node,value){
  if(!node)return;const percent=clamp(Number(value)||0,0,100);node.style.setProperty('--fill',`${percent}%`);
  node.style.background=`linear-gradient(90deg,#38bdf8 0%,#70c7f5 ${percent}%,rgba(255,255,255,.16) ${percent}%,rgba(255,255,255,.16) 100%)`;
}
function setVolume(value){
  volume=clamp(Number(value)||0,0,100);Sound.setMaster(volume/100);
  ['navVolume','settingsVolume','mobileVolume'].forEach(id=>{const node=$('#'+id);if(node){node.value=volume;updateRangeFill(node,volume);}});
  $('#volumeOutput').textContent=`${volume}%`;$('#settingsMute').textContent=volume===0?t('unmute'):t('mute');$('#mobileMuteBtn').textContent=volume===0?t('unmute'):t('mute');
  $('#muteBtn').classList.toggle('muted',volume===0);$('#muteBtn').setAttribute('aria-label',volume===0?t('unmute'):t('mute'));
}
function setMusicLevel(value){
  musicLevel=clamp(Number(value)||0,0,100);Sound.setMusicLevel(musicLevel/100);const range=$('#musicLevelRange');if(range){range.value=musicLevel;updateRangeFill(range,musicLevel);}$('#musicLevelOutput').textContent=`${musicLevel}%`;
}
function setEffectsLevel(value){
  effectsLevel=clamp(Number(value)||0,0,100);Sound.setSfxLevel(effectsLevel/100);const range=$('#effectsLevelRange');if(range){range.value=effectsLevel;updateRangeFill(range,effectsLevel);}$('#effectsLevelOutput').textContent=`${effectsLevel}%`;
}
function toggleVoiceSounds(){voicesEnabled=!voicesEnabled;Sound.setVoiceEnabled(voicesEnabled);Sound.effect('tap');$('#voiceToggle').textContent=voicesEnabled?t('voiceOn'):t('voiceOff');}
function toggleMute(){setVolume(volume===0?48:0);Sound.effect('tap');}
function setMusicEnabled(value){musicEnabled=!!value;Sound.setMusicEnabled(musicEnabled);Sound.effect('tap');if(musicEnabled&&!Sound.phase)Sound.setPhase(gameState==='HOME'?'home':'setup');updateMusicControls();}
function updateMusicControls(){$('#musicToggle').setAttribute('aria-pressed',String(musicEnabled));$('#musicToggle').setAttribute('aria-label',musicEnabled?t('musicOn'):t('musicOff'));$('#settingsMusic').textContent=musicEnabled?t('musicOn'):t('musicOff');}
function enterSettings(){Sound.effect('tap');gameState='SETTINGS';showScreen('settingsScreen');}
function enterCredits(){Sound.effect('tap');gameState='CREDITS';showScreen('creditsScreen');}
function performGoHome(){
  closeModal('confirmHomeModal');Sound.stopPhoneRing();hideAllModals();closePollPanel();
  $('#swapBar').classList.add('hidden');$('#offerActions').classList.add('hidden');$('#offerCinemaOverlay').classList.add('hidden');$('#openingOverlay').classList.add('hidden');$('#finalRevealOverlay').classList.add('hidden');$('#shredOverlay').classList.add('hidden');$('#offerPlaque').classList.add('hidden');$('#blackRewardSticker').classList.add('hidden');$('#phoneWrap').classList.remove('ringing','answered');openingSkipResolver=null;openingCanSkip=false;pollAnimationToken++;if(hostPromptTimer){clearTimeout(hostPromptTimer);hostPromptTimer=null;}
  gameState='HOME';locked=false;simulationMode=false;showScreen('homeScreen');$('#helpBtn').classList.remove('hidden');
  $('#homeBox').classList.remove('is-closing','is-open');$('#homeMenu').classList.remove('ready','is-closing');
  if(homeIntroTimer)clearTimeout(homeIntroTimer);if(homeMenuTimer)clearTimeout(homeMenuTimer);
  homeIntroTimer=setTimeout(()=>{if(gameState==='HOME'){$('#homeBox').classList.add('is-open');positionHomeMenu();Sound.effect('homeOpen');homeMenuTimer=setTimeout(()=>{if(gameState==='HOME'){positionHomeMenu();$('#homeMenu').classList.add('ready');}},680);}},850);
  Sound.startHome();updateGameHeader();
}
function goHome(){if(!['HOME','SETTINGS','CREDITS','GAME_OVER'].includes(gameState)){openModal('confirmHomeModal');return;}performGoHome();}
function positionHomeMenu(){
  const box=$('#homeBox'),scene=$('.home-box-scene'),menu=$('#homeMenu');
  if(!box||!scene||!menu)return;
  const boxRect=box.getBoundingClientRect(),sceneRect=scene.getBoundingClientRect();
  if(!boxRect.width||!boxRect.height||!sceneRect.width||!sceneRect.height)return;
  menu.style.left=`${boxRect.left+boxRect.width/2-sceneRect.left}px`;
  const lift=Math.max(76,boxRect.height*.44);
  menu.style.top=`${Math.max(0,boxRect.top-sceneRect.top-lift)}px`;
}
function createHomeSparks(){const holder=$('#homeSparks');holder.innerHTML='';for(let i=0;i<16;i++){const spark=document.createElement('i');spark.style.left=`${12+Math.random()*76}%`;spark.style.top=`${48+Math.random()*35}%`;spark.style.setProperty('--delay',`${Math.random()*1.8}s`);spark.style.setProperty('--drift',`${(Math.random()-.5)*95}px`);holder.appendChild(spark);}}

/* -------------------------------------------------------------------------- */
/* New game flow: map selection, number carousel, then shuffled region tags. */
function newGame(){
  if(locked)return;if(homeIntroTimer){clearTimeout(homeIntroTimer);homeIntroTimer=null;}if(homeMenuTimer){clearTimeout(homeMenuTimer);homeMenuTimer=null;}
  Sound.unlock();Sound.effect('select');locked=true;
  const awards=shuffle([...BLUE_AWARDS,...RED_AWARDS]);boxes=Array.from({length:20},(_,i)=>({id:i+1,num:i+1,regionIndex:null,award:null,black:false,opened:false,owner:false}));
  awards.forEach((value,i)=>{boxes[i].award=value;});boxes[19].black=true;boxes[19].award=null;boxes=shuffle(boxes);boxes.forEach((box,index)=>{box.num=index+1;box.id=index+1;});
  const riskDeck=shuffle([...Array(5).fill('prudent'),...Array(5).fill('balanced'),...Array(5).fill('bold'),...Array(5).fill('reckless')]);boxes.forEach((box,index)=>{box.riskProfile=riskDeck[index];box.reaction='';});
  blackValue=BLACK_POOL[Math.floor(Math.random()*BLACK_POOL.length)];blackFound=false;playerBox=null;playerRegionIndex=null;currentBatch=0;completedTurns=0;doctorCalls=0;swapOffers=0;previousDoctorMove='';pendingDoctorMove=null;currentOffer=0;currentOfferTopThree=[];
  pollResults=null;pollDescriptionKey='';pollAnimationToken++;acceptedOffer=0;acceptedAndContinue=false;simulationMode=false;secretLuckyRegion=Math.floor(Math.random()*REGIONS.length);luckyOptions=[];luckyEliminated=new Set();luckyAttempt=1;
  gameHistory=[];historyCounter=0;currentFinalResult=null;$('#historyCount').textContent='0';$('#homeBox').classList.add('is-closing');$('#homeMenu').classList.add('is-closing');$('#homeMenu').classList.remove('ready');$('#helpBtn').classList.add('hidden');gameState='CLOSING_TO_MAP';updateGameHeader();
  setTimeout(()=>{gameState='MAP_INITIAL';mapMode='initial';renderMap('initial');updateMapHeading();showScreen('mapScreen');locked=false;Sound.startGame();},570);
}
function updateMapHeading(){if(mapMode==='initial'){$('#mapKicker').textContent=t('mapKicker');$('#mapTitle').textContent=t('mapTitle');$('#mapSubtitle').textContent=t('mapSubtitle');$('#mapStatus').textContent=t('mapAll');$('#mapBackBtn').textContent=t('backMenu');}else{$('#mapKicker').textContent=t('luckyRegionTitle');$('#mapTitle').textContent=t('luckyRegionTitle');$('#mapSubtitle').textContent=luckyAttempt===1?t('mapLuckyFirst'):t('mapLuckySecond');$('#mapStatus').textContent=luckyAttempt===1?'20 / 20':`${luckyOptions.length} / 20`;$('#mapBackBtn').textContent=t('backMenu');}}
let lastMapHoverSoundAt=0;
function renderMap(mode,states={}){
  const container=$('#mapContainer');
  container.innerHTML=renderItalyMapSvg(mode==='initial'?'initialMap':'luckyMap',states);
  const svg=container.querySelector('svg');
  svg.querySelectorAll('.italy-region').forEach(group=>{
    const idx=Number(group.dataset.region);
    const allowed=mode==='initial'||luckyOptions.includes(idx);
    const eliminated=!allowed||states[idx]==='eliminated'||(mode==='lucky'&&luckyEliminated.has(idx));
    if(eliminated){group.classList.add('eliminated');group.setAttribute('tabindex','-1');group.setAttribute('aria-disabled','true');return;}
    group.setAttribute('tabindex','0');group.removeAttribute('aria-disabled');
    if(mode==='initial'&&idx===playerRegionIndex)group.classList.add('selected');
    if(mode==='lucky'&&idx===secretLuckyRegion&&states[idx]==='winner')group.classList.add('winner');
    group.addEventListener('pointerenter',event=>{showMapTooltip(group,event,idx);const now=performance.now();if(now-lastMapHoverSoundAt>140){lastMapHoverSoundAt=now;Sound.effect('hover');}});
    group.addEventListener('pointermove',event=>positionMapTooltip(event));
    group.addEventListener('pointerleave',hideMapTooltip);
    group.addEventListener('focus',event=>showMapTooltip(group,event,idx));
    group.addEventListener('blur',hideMapTooltip);
    group.addEventListener('click',()=>{if(mode==='initial')chooseInitialRegion(idx);else chooseLuckyRegion(idx);});
    group.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();if(mode==='initial')chooseInitialRegion(idx);else chooseLuckyRegion(idx);}});
  });
}
function showMapTooltip(group,event,index){if(group.classList.contains('eliminated'))return;const tip=$('#mapTooltip');tip.textContent=regionName(index);tip.style.display='block';positionMapTooltip(event);}
function positionMapTooltip(event){const tip=$('#mapTooltip');const rect=$('#mapContainer').getBoundingClientRect();const point=event.clientX?{x:event.clientX,y:event.clientY}:{x:rect.left+rect.width/2,y:rect.top+rect.height/2};tip.style.left=`${clamp(point.x-rect.left+10,5,rect.width-tip.offsetWidth-5)}px`;tip.style.top=`${clamp(point.y-rect.top-32,5,rect.height-tip.offsetHeight-5)}px`;}
function hideMapTooltip(){$('#mapTooltip').style.display='none';}
async function chooseInitialRegion(index){if(gameState!=='MAP_INITIAL'||locked)return;locked=true;playerRegionIndex=index;Sound.effect('mapConfirm');renderMap('initial',{[index]:'selected'});$('#mapStatus').textContent=`${t('mapChosen')}: ${regionName(index)}`;await wait(750);gameState='SELECT_NUMBER';locked=false;orbitLast=0;showScreen('numberScreen');renderNumberCarousel();Sound.effect('select');}

/* Number-only motorized carousel. No region is attached before the number is chosen. */
function renderNumberCarousel(){
  const orbit=$('#orbitItems');orbit.innerHTML='';orbitItems=[];orbitAngle=0;orbitLast=0;orbitHover=false;orbitHoverId=null;
  boxes.slice().sort((a,b)=>a.num-b.num).forEach(box=>{
    const button=document.createElement('button');button.type='button';button.className='orbit-item';button.dataset.id=String(box.id);button.setAttribute('aria-label',`${t('chooseOne')}: ${box.num}`);button.innerHTML=createParcelHTML(box,'carousel');
    button.addEventListener('click',()=>choosePlayerNumber(box.id,button));
    button.addEventListener('pointerenter',()=>{orbitHover=true;orbitHoverId=box.id;button.style.zIndex='100';$('#orbitSelected').textContent=String(box.num);Sound.effect('hover');});
    button.addEventListener('pointerleave',()=>{orbitHover=false;orbitHoverId=null;});
    button.addEventListener('focus',()=>{orbitHover=true;orbitHoverId=box.id;button.style.zIndex='100';$('#orbitSelected').textContent=String(box.num);});
    button.addEventListener('blur',()=>{orbitHover=false;orbitHoverId=null;});orbit.appendChild(button);orbitItems.push({box,element:button});
  });
  const mobile=$('#numberMobileGrid');mobile.innerHTML='';mobile.classList.remove('hidden');
  boxes.slice().sort((a,b)=>a.num-b.num).forEach(box=>{const button=document.createElement('button');button.type='button';button.className='mobile-number';button.setAttribute('aria-label',`${t('chooseOne')}: ${box.num}`);button.innerHTML=createParcelHTML(box,'carousel');button.addEventListener('click',()=>choosePlayerNumber(box.id,button));mobile.appendChild(button);});
  $('#numberCount').textContent=t('numberCount');$('#orbitSelected').textContent='';
  const beltLogo=$('#beltMiniLogo');if(beltLogo&&!beltLogo.innerHTML.trim())beltLogo.innerHTML=renderCompactLogo();
  if(orbitFrame)cancelAnimationFrame(orbitFrame);orbitFrame=0;if(window.innerWidth>768&&orbit.offsetParent!==null)orbitFrame=requestAnimationFrame(animateNumberOrbit);
}
function buildEllipseSlotAngles(rx,ry,count){
  const samples=4096,step=Math.PI*2/samples,cumulative=new Float64Array(samples+1);let length=0;
  for(let i=0;i<samples;i++){const a=(i+.5)*step;length+=Math.hypot(rx*Math.sin(a),ry*Math.cos(a))*step;cumulative[i+1]=length;}
  const result=[];
  for(let slot=0;slot<count;slot++){
    const target=length*slot/count;let lo=0,hi=samples;
    while(lo<hi){const mid=(lo+hi)>>1;if(cumulative[mid]<target)lo=mid+1;else hi=mid;}
    const before=Math.max(0,lo-1),span=cumulative[lo]-cumulative[before],fraction=span?(target-cumulative[before])/span:0;
    result.push((before+fraction)*step);
  }
  return result;
}
function animateNumberOrbit(time){
  if(gameState!=='SELECT_NUMBER'){orbitFrame=0;return;}
  const orbit=$('#numberOrbit');if(!orbit||window.innerWidth<=768||orbit.offsetParent===null){orbitFrame=0;return;}
  const rect=orbit.getBoundingClientRect(),w=rect.width,h=rect.height,rx=w*.39,ry=h*.31,cx=w/2,cy=h/2;
  const geometryKey=`${Math.round(rx)}:${Math.round(ry)}:${orbitItems.length}`;
  if(geometryKey!==orbitGeometryKey){orbitGeometryKey=geometryKey;orbitSlotAngles=buildEllipseSlotAngles(rx,ry,orbitItems.length);}
  if(orbitLast&&!orbitHover){const dt=Math.min(.05,(time-orbitLast)/1000);orbitAngle+=(dt/58)*Math.PI*2;}orbitLast=time;
  const itemWidth=clamp(w*.075,76,98);let frontmost=null,frontDepth=-Infinity;
  orbitItems.forEach((item,i)=>{const a=orbitAngle+(orbitSlotAngles[i]||0),x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a),depth=(Math.sin(a)+1)/2;
    item.element.style.left=`${x}px`;item.element.style.top=`${y}px`;item.element.style.width=`${itemWidth}px`;item.element.style.transform=`translate(-50%,-50%) scale(${.8+depth*.24})`;
    const z=depth<.5?1+Math.round(depth*36):21+Math.round((depth-.5)*36);item.element.style.zIndex=item.box.id===orbitHoverId?'100':String(z);item.element.style.opacity=String(.82+depth*.18);item.element.style.filter=`brightness(${.84+depth*.16})`;
    if(depth>frontDepth){frontDepth=depth;frontmost=item.box.num;}
  });
  if(!orbitHover&&frontmost!==null)$('#orbitSelected').textContent=String(frontmost);orbitFrame=requestAnimationFrame(animateNumberOrbit);
}
function rotateOrbit(direction){const step=orbitSlotAngles.length>1?orbitSlotAngles[1]-orbitSlotAngles[0]:Math.PI*2/Math.max(1,orbitItems.length);orbitAngle+=direction*step;orbitLast=0;const now=performance.now();if(now-lastOrbitTickAt>140){lastOrbitTickAt=now;Sound.effect('rotateOrbit');}}
async function choosePlayerNumber(id,element){
  if(gameState!=='SELECT_NUMBER'||locked)return;locked=true;Sound.effect('select');const selected=boxes.find(box=>box.id===id);if(!selected){locked=false;return;}
  if(element)element.classList.add('chosen');selected.owner=true;selected.regionIndex=playerRegionIndex;playerBox=selected;
  const others=shuffle(REGIONS.map((_,idx)=>idx).filter(idx=>idx!==playerRegionIndex));let cursor=0;boxes.forEach(box=>{if(box!==playerBox)box.regionIndex=others[cursor++];});
  if(orbitFrame){cancelAnimationFrame(orbitFrame);orbitFrame=0;}setPlayerParcel();currentBatch=6;completedTurns=0;gameState='MAIN_TURN';
  renderBench();renderPrizeBoards();$('#gameInstruction').textContent=t('pickSix');showScreen('gameScreen');await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  setHost('hostWelcome','happy');addHistory('turn',{batch:6,initial:true,number:playerBox.num,region:regionName(playerBox.regionIndex)});await animateParcelNumberFly(element,$('#playerParcel'));
  locked=false;renderBench();updateInstruction();Sound.setPhase('game_early');
}
/* -------------------------------------------------------------------------- */
/* Game renderers and prize board. */
/* -------------------------------------------------------------------------- */
/* Game renderers and prize board. */
function canChooseBox(box){return !!box&&!box.opened&&!box.owner&&!locked&&(gameState==='MAIN_TURN'||gameState==='SWAP_SELECTION');}
function renderBench(){
  const grid=$('#benchGrid');if(!grid)return;grid.innerHTML='';
  const list=boxes.slice().filter(box=>!box.owner).sort((a,b)=>a.num-b.num);
  list.forEach(box=>{
    const button=document.createElement('button');button.type='button';button.className='bench-slot';button.dataset.id=String(box.id);button.dataset.num=String(box.num);
    if(box.opened){
      button.classList.add('is-empty');button.disabled=true;button.setAttribute('aria-label',`${language==='it'?'Pacco aperto':'Opened parcel'} ${box.num}`);
      if(box.reaction==='clap')button.classList.add('reaction-clap');if(box.reaction==='shock')button.classList.add('reaction-shock');
      button.innerHTML=avatarSvg(box.id%20,box.reaction||'idle');
    }else{
      const clickable=canChooseBox(box);if(clickable){button.classList.add('is-clickable');button.addEventListener('pointerenter',()=>{const now=performance.now();if(now-lastBenchHoverSoundAt>150){lastBenchHoverSoundAt=now;Sound.effect('hover');}});}if(gameState==='SWAP_SELECTION'&&!locked)button.classList.add('swap-target');
      button.disabled=!clickable;button.setAttribute('aria-label',`${language==='it'?'Apri pacco':'Open parcel'} ${box.num}, ${box.regionIndex!==null?regionName(box.regionIndex):''}`);
      button.innerHTML=`${avatarSvg(box.id%20,box.reaction||'idle')}${parcelCardMarkup(box,{clickable:false})}`;
      button.addEventListener('click',()=>{if(gameState==='SWAP_SELECTION')executeSwap(box.id);else openBox(box.id);});
    }
    grid.appendChild(button);
  });
  $('#benchCount').textContent=`${list.length} ${language==='it'?'POSTAZIONI':'POSITIONS'}`;
}
function renderPrizeBoards(){const blue=$('#bluePrizes'),red=$('#redPrizes');blue.innerHTML='';red.innerHTML='';const blueValues=[...BLUE_AWARDS].sort((a,b)=>a-b);const redValues=[...RED_AWARDS].sort((a,b)=>a-b);blueValues.forEach(value=>blue.appendChild(makePrizeTile(value)));redValues.forEach(value=>red.appendChild(makePrizeTile(value)));const black=$('#blackPrize');black.classList.toggle('found',blackFound);}
function makePrizeTile(value){const tile=document.createElement('div');tile.className='prize-tile';tile.dataset.value=String(value);tile.textContent=formatMoney(value);const found=boxes.some(box=>box.opened&&!box.black&&box.award===value);if(found)tile.classList.add('eliminated');return tile;}
function markPrize(value){const tile=$(`.prize-tile[data-value="${value}"]`);if(tile){tile.classList.remove('eliminated');void tile.offsetWidth;tile.classList.add('flash','eliminated');}}
function updateGameHeader(){
  const active=['MAIN_TURN','OPENING','PHONE_RINGING','SWAP_SELECTION','SWAPPING','SWAP_CONFIRMATION','OFFER_WRITING','OFFER_DECISION','SHREDDING','FINAL_CHOICE'].includes(gameState);
  $('#gameRound').textContent=t('round')(completedTurns+1);$('#gameSimulation').classList.toggle('hidden',!simulationMode);$('#gameSimulation').textContent=simulationMode?t('simulation')(acceptedOffer):'';$('#gameRemaining').textContent=`${remainingOpponentBoxes().length} ${t('remainingLabel').toLowerCase()}`;$('#historyCount').textContent=String(gameHistory.filter(item=>item.type==='offer').length);
  $('#navGameState').classList.toggle('hidden',!active);$('#historyBtn').classList.toggle('hidden',!active);$('#roundLabel').textContent=t('round')(completedTurns+1);$('#simulationBadge').classList.toggle('hidden',!simulationMode);$('#simulationBadge').textContent=simulationMode?t('simulation')(acceptedOffer):'';$('#remainingLabel').textContent=`${remainingOpponentBoxes().length} ${t('remainingLabel').toLowerCase()}`;
  $('#homeNavBtn').classList.toggle('hidden',gameState==='HOME');
  if(gameState==='HOME'||gameState==='SETTINGS'||gameState==='CREDITS')Sound.setPhase('home');else if(gameState==='MAP_INITIAL'||gameState==='SELECT_NUMBER')Sound.setPhase('setup');else if(gameState==='GAME_OVER'||gameState==='LUCKY_REGION'||gameState==='FINAL_CHOICE'||['PHONE_RINGING','OFFER_WRITING','OFFER_DECISION','SHREDDING'].includes(gameState)||remainingOpponentBoxes().length<=4)Sound.setPhase('game_tension');else if(remainingOpponentBoxes().length<=10)Sound.setPhase('game_mid');else if(active)Sound.setPhase('game_early');
}
function updateInstruction(){let message=t('openPrompt');if(gameState==='MAIN_TURN')message=currentBatch>0?t('openAnother')(currentBatch):t('pickOneOrTwo');else if(gameState==='SWAP_SELECTION')message=t('swapInstruction');else if(gameState==='PHONE_RINGING')message=t('phoneAnswer');else if(gameState==='FINAL_CHOICE')message=t('hostFinal');$('#gameInstruction').textContent=message;updateGameHeader();}
function setPlayerParcel(){if(playerBox){$('#playerParcel').innerHTML=createParcelHTML(playerBox,'table');$('#playerRegionTag').innerHTML=regionTagMarkup(playerBox.regionIndex);}}
function animateBenchScroll(dir){const grid=$('#benchGrid');grid.scrollBy({left:dir*220,behavior:'smooth'});Sound.effect('tap');}

/* -------------------------------------------------------------------------- */
/* Doctor strategy. The offer calculation and bluff ratios remain unchanged. */
function chooseDoctorMove(){doctorCalls++;const others=remainingOpponentBoxes().length;const remaining=closedBoxes();const redCount=remaining.filter(box=>box.black?blackValue>500:box.award>500).length;const blueCount=remaining.length-redCount;let swapChance=others>2?.34:.18;if(swapOffers===0&&doctorCalls>=2)swapChance=.72;if(swapOffers>=2)swapChance=.05;if(previousDoctorMove==='SWAP')swapChance*=.45;if(previousDoctorMove==='OFFER')swapChance=Math.min(.75,swapChance*1.25);if(blueCount>redCount)swapChance+=.08;let move=Math.random()<swapChance?'SWAP':'OFFER';if(move===previousDoctorMove&&Math.random()<.58)move=move==='SWAP'?'OFFER':'SWAP';if(others<=1)move='OFFER';previousDoctorMove=move;return move;}
function calculateOffer(){const remaining=closedBoxes();const values=remaining.map(box=>box.black?blackValue:box.award).sort((a,b)=>b-a);currentOfferTopThree=values.slice(0,3);const reference=currentOfferTopThree.reduce((sum,value)=>sum+value,0)/Math.max(1,remaining.length);const playerVal=playerBox.black?blackValue:playerBox.award;const playerBlue=!playerBox.black&&playerVal<=500;let ratio;if(Math.random()<.30)ratio=.42+Math.random()*.95;else if(playerBlue)ratio=.45+Math.random()*.30;else ratio=.65+Math.random()*.50;let offer=reference*ratio;const step=offer<2000?100:offer<10000?500:offer<100000?1000:5000;offer=Math.round(offer/step)*step;offer=Math.max(500,offer);const highest=values[0]||500;offer=Math.min(offer,highest);return Math.round(offer);}
async function callDoctor(){pollResults=null;pollDescriptionKey='';pollAnimationToken++;closePollPanel();if(simulationMode){gameState='MAIN_TURN';locked=false;currentBatch=1;updateInstruction();renderBench();return;}gameState='PHONE_RINGING';locked=false;setHost('hostPhone','phone');renderBench();updateInstruction();$('#phoneWrap').classList.add('ringing');$('#phoneWrap').classList.remove('answered');Sound.startPhoneRing();addHistory('call',{remaining:remainingOpponentBoxes().length});}
async function answerPhone(){if(gameState!=='PHONE_RINGING'||locked)return;pollResults=null;pollDescriptionKey='';pollAnimationToken++;closePollPanel();locked=true;Sound.stopPhoneRing();$('#phoneWrap').classList.remove('ringing');$('#phoneWrap').classList.add('answered');Sound.effect('answer');await wait(320);pendingDoctorMove=chooseDoctorMove();if(pendingDoctorMove==='SWAP'&&!simulationMode){swapOffers++;Sound.effect('swapOffer');gameState='SWAP_SELECTION';locked=false;setHost('hostSwap','tense');$('#swapBar').classList.remove('hidden');$('#offerActions').classList.add('hidden');renderBench();updateInstruction();return;}currentOffer=calculateOffer();latestOfferId++;gameState='OFFER_WRITING';await playOfferCinema();gameState='OFFER_DECISION';locked=false;setHost('hostOffer','neutral');$('#offerPlaque').classList.remove('hidden');$('#offerPlaqueAmount').textContent=formatMoney(currentOffer);renderOfferActions();updateInstruction();}
function renderOfferActions(){const visible=gameState==='OFFER_DECISION',pollWasOpen=!$('#pollPanel').classList.contains('hidden');$('#offerActions').classList.toggle('hidden',!visible);if(!pollWasOpen)closePollPanel();$('#pollButton').querySelector('span').textContent=pollResults?t('surveyResult'):t('askContestants');}
async function playOfferCinema(){
  await Sound.unlock();Sound.duck(4.5);const overlay=$('#offerCinemaOverlay'),scene=$('.topdown-scene'),card=$('#chequeCard'),holder=$('#chequeAmount');
  const amount=formatMoney(currentOffer);$('#chequeHeading').textContent=t('doctorOffer');holder.innerHTML='';const chars=[];
  for(const char of amount){if(char===' '){const gap=document.createElement('span');gap.className='digit-space';gap.textContent=' ';holder.appendChild(gap);continue;}const slot=document.createElement('span');slot.className='digit-slot';slot.textContent=char;slot.dataset.char=char;holder.appendChild(slot);chars.push(slot);}
  const pen=$('#fountainPen'),subtitle=$('#penSubtitle');overlay.classList.remove('hidden','zoom-focus');overlay.setAttribute('aria-hidden','false');pen.style.left='50%';pen.style.top='53%';pen.style.transformOrigin='100% 50%';subtitle.textContent='';
  await wait(620);Sound.effect('suspense');const ordered=chars.filter(slot=>/[0-9.,]/.test(slot.dataset.char)).reverse();let index=0;
  for(const slot of ordered){
    const char=slot.dataset.char;if(index===3){overlay.classList.add('zoom-focus');card.classList.add('cheque-focus');await wait(880);}else await wait(index>=3?100:45);
    const rect=slot.getBoundingClientRect(),sceneRect=scene.getBoundingClientRect(),penWidth=pen.offsetWidth||125,penHeight=pen.offsetHeight||30;
    pen.style.left=`${rect.right-sceneRect.left-penWidth}px`;pen.style.top=`${rect.top-sceneRect.top+rect.height/2-penHeight/2}px`;
    slot.classList.add('revealed');subtitle.textContent=char==='0'?t('penZero'):(char==='.'?t('penPoint'):char===','?t('penComma'):'');
    Sound.effect('pen',index);if(index>=3)Sound.effect('heartbeat');
    const delay=(char==='.'||char===',')?820:index<3?560:index===3?680:index===ordered.length-1?1360:960;await wait(delay);index++;
  }
  chars.filter(slot=>!/[0-9.,]/.test(slot.dataset.char)).forEach(slot=>slot.classList.add('revealed'));subtitle.textContent=t('penFinish');Sound.effect('fanfare');await wait(920);
  overlay.classList.remove('zoom-focus');card.classList.remove('cheque-focus');pen.style.opacity='0';await wait(420);overlay.classList.add('hidden');overlay.setAttribute('aria-hidden','true');pen.style.opacity='1';
}
function recordOffer(accepted){
  const publicTopThree=remainingOpponentBoxes().filter(box=>!box.black).map(box=>box.award).sort((a,b)=>b-a).slice(0,3);
  addHistory('offer',{amount:currentOffer,accepted,topThree:publicTopThree,turn:completedTurns,remaining:remainingOpponentBoxes().length});
}
function acceptOffer(){if(gameState!=='OFFER_DECISION'||locked)return;locked=true;acceptedOffer=currentOffer;recordOffer(true);$('#offerActions').classList.add('hidden');$('#offerPlaque').classList.add('hidden');openModal('acceptModal');Sound.effect('fanfare');locked=false;}
function cashOut(){if(!$('#acceptModal').classList.contains('open'))return;closeModal('acceptModal');acceptedAndContinue=false;simulationMode=false;finishGame(acceptedOffer,'cashout',null);}
function continueAfterAccept(){if(!$('#acceptModal').classList.contains('open'))return;pollResults=null;pollDescriptionKey='';pollAnimationToken++;closePollPanel();closeModal('acceptModal');acceptedAndContinue=true;simulationMode=true;$('#offerPlaque').classList.add('hidden');$('#phoneWrap').classList.remove('answered','ringing');gameState='MAIN_TURN';locked=false;const others=remainingOpponentBoxes().length;if(others<=1){enterFinalChoice();return;}currentBatch=1;setHost('offerContinueMessage','happy');renderBench();updateGameHeader();updateInstruction();addHistory('turn',{batch:1,simulation:true});}
async function rejectOffer(){if(gameState!=='OFFER_DECISION'||locked)return;locked=true;recordOffer(false);$('#offerActions').classList.add('hidden');$('#offerPlaque').classList.add('hidden');gameState='SHREDDING';Sound.effect('shred');const overlay=$('#shredOverlay');const machine=$('.shred-machine');$('#shredPaper').textContent=formatMoney(currentOffer);const strips=$('#shredStrips');strips.innerHTML='';for(let i=0;i<10;i++){const strip=document.createElement('i');strip.style.setProperty('--rot',`${(Math.random()-.5)*85}deg`);strip.style.setProperty('--drift',`${(Math.random()-.5)*78}px`);strip.style.setProperty('--delay',`${.08+i*.087}s`);strips.appendChild(strip);}overlay.classList.remove('hidden');overlay.setAttribute('aria-hidden','false');await wait(80);machine.classList.add('active');await wait(1500);machine.classList.remove('active');overlay.classList.add('hidden');overlay.setAttribute('aria-hidden','true');locked=false;continueAfterDoctor();}
function continueAfterDoctor(){pollResults=null;pollDescriptionKey='';pollAnimationToken++;closePollPanel();Sound.stopPhoneRing();$('#phoneWrap').classList.remove('answered','ringing');$('#swapBar').classList.add('hidden');$('#offerPlaque').classList.add('hidden');const others=remainingOpponentBoxes().length;if(others<=1){enterFinalChoice();return;}if(simulationMode)currentBatch=1;else if(completedTurns<BATCHES.length)currentBatch=BATCHES[completedTurns];else currentBatch=Math.min(others-1,Math.random()<.55?1:2);gameState='MAIN_TURN';locked=false;setHost('hostContinue','neutral');renderBench();updateInstruction();addHistory('turn',{batch:currentBatch,simulation:simulationMode});}

/* Non-blocking swap. Bench remains visible and enabled during SWAP_SELECTION. */
async function executeSwap(id){if(gameState!=='SWAP_SELECTION'||locked)return;const nextBox=boxes.find(box=>box.id===id);if(!nextBox||nextBox.owner||nextBox.opened)return;locked=true;gameState='SWAPPING';$('#swapBar').classList.add('hidden');const source=$(`.bench-slot[data-id="${id}"] .parcel-figure`);const target=$('#playerParcel .parcel-figure');const aRect=source?.getBoundingClientRect(),bRect=target?.getBoundingClientRect();const clones=[];if(source&&target&&aRect&&bRect){[[source,aRect,bRect,202],[target,bRect,aRect,201]].forEach(([element,from,to,z],index)=>{const clone=element.cloneNode(true);clone.style.position='fixed';clone.style.left=`${from.left}px`;clone.style.top=`${from.top}px`;clone.style.width=`${from.width}px`;clone.style.margin='0';clone.style.zIndex=String(z);clone.style.pointerEvents='none';clone.style.transform='none';document.body.appendChild(clone);clones.push(clone);const dx=to.left-from.left,dy=to.top-from.top;clone.animate([{transform:'translate(0,0) scale(1)',opacity:1,offset:0},{transform:`translate(${dx*.48}px,${dy*.48-90}px) scale(${index===0?1.18:.82})`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1}],{duration:820,easing:'cubic-bezier(.2,.7,.22,1)',fill:'forwards'});});source.style.visibility='hidden';target.style.visibility='hidden';}Sound.effect('swap');await wait(830);clones.forEach(node=>node.remove());if(source)source.style.visibility='';if(target)target.style.visibility='';const previous=playerBox;previous.owner=false;nextBox.owner=true;playerBox=nextBox;setPlayerParcel();gameState='SWAP_CONFIRMATION';locked=true;$('#phoneWrap').classList.remove('answered');setHost('hostSwapDone','happy');renderBench();updateInstruction();addHistory('swap',{executed:true,from:`${previous.num} (${regionName(previous.regionIndex)})`,to:`${nextBox.num} (${regionName(nextBox.regionIndex)})`});showToast(t('hostSwapDone'));await wait(1600);locked=false;continueAfterDoctor();}
function rejectSwap(){if(gameState!=='SWAP_SELECTION'||locked)return;Sound.effect('rejectSwap');$('#swapBar').classList.add('hidden');addHistory('swap',{executed:false});$('#phoneWrap').classList.remove('answered');locked=false;continueAfterDoctor();}

/* -------------------------------------------------------------------------- */
/* Prize reveals, turn progression and end game. */
let openingSkipResolver=null;
let pollAnimationToken=0;
function waitOpening(ms){return new Promise(resolve=>{const timer=setTimeout(()=>{if(openingSkipResolver===finish){openingSkipResolver=null;}resolve();},ms);const finish=()=>{clearTimeout(timer);openingSkipResolver=null;resolve();};openingSkipResolver=finish;});}
function openingMarkup(box,kind='main'){
  const secretText=box.black?'?':formatMoney(boxValue(box));
  return `<div class="opening-${kind}">${kind==='main'?`<div class="opening-nameplate">${regionName(box.regionIndex)}</div>`:''}${createParcelHTML(box,'closeup')}<div class="parcel-inside">${secretText}</div>${kind==='main'?'<div class="opening-reward-mini"></div>':''}</div>`;
}
async function openBox(id){
  if(gameState!=='MAIN_TURN'||locked)return;
  const box=boxes.find(item=>item.id===id);
  if(!canChooseBox(box))return;
  if(hostPromptTimer){clearTimeout(hostPromptTimer);hostPromptTimer=null;}
  locked=true;gameState='OPENING';openingCanSkip=false;openingSkipResolver=null;pollResults=null;pollDescriptionKey='';
  Sound.setPhase('game_tension');
  const overlay=$('#openingOverlay'),trio=$('#openingTrio'),reward=$('#openingReward'),amountNode=$('#openingRewardAmount'),sticker=$('#blackRewardSticker');
  const siblings=remainingOpponentBoxes().filter(item=>item.id!==id).sort((a,b)=>Math.abs(a.num-box.num)-Math.abs(b.num-box.num)).slice(0,2);
  trio.innerHTML=`${siblings[0]?openingMarkup(siblings[0],'side'):''}${openingMarkup(box,'main')}${siblings[1]?openingMarkup(siblings[1],'side'):''}`;
  const main=trio.querySelector('.opening-main'),inside=main?.querySelector('.parcel-inside');
  reward.className='opening-reward hidden';
  sticker.classList.add('hidden');sticker.classList.remove('peeling');
  amountNode.textContent=box.black?'?':formatMoney(box.award);
  if(inside)inside.textContent=box.black?'?':formatMoney(box.award);
  $('#openingCaption').textContent=`${t('opened')} ${box.num}`;
  $('#openingSkip').textContent=language==='it'?'Continua':'Continue';$('#openingSkip').classList.remove('enabled');
  overlay.classList.remove('hidden');overlay.setAttribute('aria-hidden','false');
  const slot=$(`.bench-slot[data-id="${id}"]`);slot?.classList.add('is-revealing');
  const beats=[260,215,165];
  Sound.effect('suspense');
  for(let i=0;i<beats.length;i++){
    Sound.effect('heartbeat');main?.classList.remove('shake-a','shake-b','shake-c');main?.classList.add(['shake-a','shake-b','shake-c'][i]);
    await waitOpening(beats[i]);
  }
  openingCanSkip=true;$('#openingSkip').classList.add('enabled');
  main?.classList.add('open');
  Sound.effect('carton');
  await waitOpening(620);
  reward.className=`opening-reward show ${box.black?'black':box.award<=500?'blue':'red'}`;
  $('#openingRewardType').textContent=box.black?t('blackParcel'):box.award<=500?t('lowPrizes'):t('highPrizes');
  if(box.black){
    if(inside)inside.textContent='?';
    amountNode.textContent='?';
    sticker.classList.remove('hidden');sticker.classList.remove('peeling');
    $('#openingCaption').textContent=t('blackFound');
    Sound.effect('mystery');
    await waitOpening(850);
    $('#openingCaption').textContent=t('blackReveal');
    sticker.classList.add('peeling');Sound.effect('peel');
    await waitOpening(1550);
    sticker.classList.add('hidden');
    amountNode.textContent=formatMoney(blackValue);
    if(inside)inside.textContent=formatMoney(blackValue);
    $('#openingCaption').textContent=`${t('blackReveal')} ${formatMoney(blackValue)}`;
    Sound.effect(blackValue>=50000?'black':blackValue<=500?'low':'bad');
  }else{
    amountNode.textContent=formatMoney(box.award);
    if(inside)inside.textContent=formatMoney(box.award);
    $('#openingCaption').textContent=box.award<=500?t('blueFound'):t('redFound');
    Sound.effect(box.award<=50?'clap':box.award<=500?'good':box.award>=30000?'impact':'bad');
  }
  await waitOpening(1700);
  overlay.classList.add('hidden');overlay.setAttribute('aria-hidden','true');$('#openingSkip').classList.remove('enabled');
  openingSkipResolver=null;openingCanSkip=false;sticker.classList.add('hidden');
  box.opened=true;box.reaction=box.black||box.award>=50000?'shock':box.award<=500?'clap':'';
  if(box.black){blackFound=true;addHistory('black',{number:box.num,value:blackValue});}else markPrize(box.award);
  addHistory('open',{number:box.num,region:regionName(box.regionIndex),value:boxValue(box),black:box.black});
  const hostKey=box.black?'blackFound':box.award<=20?'blueTiny':box.award<=500?'blueMedium':box.award>=100000?'jackpot':box.award>=30000?'redHeavy':'redContained';
  setHost(hostKey,box.reaction==='clap'?'happy':box.reaction==='shock'?'tense':'neutral');
  gameState='MAIN_TURN';locked=false;renderBench();renderPrizeBoards();updateInstruction();
  if(box.reaction){setTimeout(()=>{box.reaction='';const reacted=$(`.bench-slot[data-id="${id}"]`);reacted?.classList.remove('reaction-clap','reaction-shock');},2200);}
  if(simulationMode){if(remainingOpponentBoxes().length<=1){enterFinalChoice();return;}currentBatch=1;renderBench();updateInstruction();return;}
  currentBatch=Math.max(0,currentBatch-1);
  if(remainingOpponentBoxes().length<=1){completedTurns++;callDoctor();return;}
  if(currentBatch<=0){completedTurns++;callDoctor();}
  else{updateInstruction();hostPromptTimer=setTimeout(()=>{if(gameState==='MAIN_TURN'&&!locked)setHost('hostPick','neutral');},3200);}
}
function finishGame(amount,reason='final',comparison=null){
  Sound.stopPhoneRing();hideAllModals();closePollPanel();
  $('#offerActions').classList.add('hidden');$('#swapBar').classList.add('hidden');$('#offerPlaque').classList.add('hidden');
  $('#openingOverlay').classList.add('hidden');$('#offerCinemaOverlay').classList.add('hidden');$('#shredOverlay').classList.add('hidden');$('#finalRevealOverlay').classList.add('hidden');
  openingSkipResolver=null;openingCanSkip=false;gameState='GAME_OVER';locked=false;
  const own=playerBox?boxValue(playerBox):0;
  currentFinalResult={amount:Math.max(0,Math.round(amount||0)),reason,own,comparison,accepted:acceptedAndContinue?acceptedOffer:0};
  renderFinalTextAfterLanguage();showScreen('finalScreen');
  if(currentFinalResult.amount>=10000)Sound.effect('fanfare');else if(currentFinalResult.amount<=1)Sound.effect('low');else Sound.effect('good');
  if(currentFinalResult.amount>=10000)launchConfetti();addHistory('final',{amount:currentFinalResult.amount,reason});
}
function renderFinalTextAfterLanguage(){
  if(!currentFinalResult)return;
  $('#finalAmount').textContent=formatMoney(currentFinalResult.amount);
  let message='',details='';
  if(currentFinalResult.reason==='cashout'){message=`${t('cashWon')} ${formatMoney(currentFinalResult.amount)}.`;details=`${t('boxContained')}: ${formatMoney(currentFinalResult.own)}.`;}
  else if(currentFinalResult.reason==='lucky'){
    message=currentFinalResult.amount>0?t('luckyWin'):t('luckyLose');
    const info=currentFinalResult.comparison||{};
    const luckyRegion=typeof info==='string'?info:(info.regionIndex!==undefined?regionName(info.regionIndex):(info.luckyRegion||''));
    details=currentFinalResult.amount>0?`${luckyRegion}${info.attempt?` (${language==='it'?'tentativo':'attempt'} ${info.attempt})`:''}`:`${t('luckyLose')}: ${luckyRegion}`;
  }else if(currentFinalResult.reason==='simulation'){message=t('bankedOffer');details=`${t('boxContained')}: ${formatMoney(currentFinalResult.own)}.`;}
  else{
    message=currentFinalResult.amount>=10000?t('finalJackpot'):currentFinalResult.amount>0?t('finalWon'):t('noWin');
    const info=currentFinalResult.comparison||{};
    details=typeof info==='string'?info:(info.own!==undefined?`${t('finalCompare').replace('{own}',formatMoney(info.own)).replace('{other}',formatMoney(info.other))}`:`${t('boxContained')}: ${formatMoney(currentFinalResult.own)}.`);
  }
  $('#finalMessage').textContent=message;$('#finalDetails').textContent=details;
}
function updateFinalChoiceHint(){
  const maxRemaining=closedBoxes().map(boxValue).sort((a,b)=>b-a)[0]||0;
  const redsLeft=closedBoxes().filter(box=>box.black?blackValue>=5000:box.award>500).length;
  let hint=language==='it'?'Restano due pacchi. Puoi aprirli oppure rinunciare e tentare la Regione Fortunata.':'Two parcels remain. You can reveal them or give them up to try the Lucky Region.';
  if(redsLeft===0)hint=language==='it'?'Sono rimasti soltanto premi blu. Il conduttore ti propone anche la Regione Fortunata.':'Only blue prizes remain. The host also offers the Lucky Region.';
  else if(maxRemaining<=20000)hint=language==='it'?'Il premio massimo rimasto è contenuto. Puoi scegliere la Regione Fortunata prima dell’apertura finale.':'The highest remaining prize is modest. You may choose the Lucky Region before the final reveal.';
  else if(maxRemaining>=50000)hint=language==='it'?'Restano premi importanti. La Regione Fortunata resta una scelta volontaria, in alternativa ai due pacchi.':'High prizes remain. The Lucky Region is still optional, instead of the two parcels.';
  if(simulationMode)hint=language==='it'?'Hai già incassato l’offerta. Puoi soltanto aprire i due pacchi finali per scoprire cosa contenevano.':'You have already banked the offer. You can only reveal the final two parcels to discover what they contained.';
  $('#finalChoiceHint').textContent=hint;
  $('#luckyFinalBtn').textContent=t('tryLucky');
  $('#luckyFinalBtn').classList.toggle('hidden',simulationMode);
  $('#luckyFinalBtn').disabled=simulationMode;
  return {maxRemaining,redsLeft};
}
function enterFinalChoice(){
  if(gameState==='GAME_OVER'||locked)return;
  gameState='FINAL_CHOICE';locked=false;$('#offerActions').classList.add('hidden');$('#swapBar').classList.add('hidden');
  const other=remainingOpponentBoxes()[0],stats=updateFinalChoiceHint();
  openModal('finalChoiceModal');setHost('hostFinal','tense');updateInstruction();
  addHistory('finalChoice',{remaining:2,maxRemaining:stats.maxRemaining,redsLeft:stats.redsLeft,other:other?.num});
}
async function revealFinalTwo(){
  if(gameState!=='FINAL_CHOICE'||locked)return;
  locked=true;closeModal('finalChoiceModal');
  const remaining=remainingOpponentBoxes();
  if(!playerBox||remaining.length!==1){locked=false;finishGame(playerValue(),'final');return;}
  const other=remaining[0],overlay=$('#finalRevealOverlay'),pair=$('#finalPair');
  const entry=(box,label,index)=>`<article class="final-reveal-box"><label>${label}</label>${createParcelHTML(box,'closeup')}<div class="final-reveal-plaque ${box.black?'black':box.award<=500?'blue':'red'}"><small>${box.black?t('blackParcel'):box.award<=500?t('lowPrizes'):t('highPrizes')}</small><span class="opening-amount-shell"><strong>${box.black?'':formatMoney(box.award)}</strong>${box.black?'<span class="black-reward-sticker final-sticker" aria-hidden="true"></span>':''}</span></div></article>`;
  pair.innerHTML=entry(playerBox,t('finalYour'),0)+entry(other,t('finalOther'),1);
  overlay.classList.remove('hidden');overlay.setAttribute('aria-hidden','false');
  Sound.effect('suspense');Sound.effect('heartbeat');await wait(520);Sound.effect('heartbeat');await wait(450);Sound.effect('heartbeat');await wait(550);
  const boxesInScene=pair.querySelectorAll('.final-reveal-box');boxesInScene.forEach(node=>node.classList.add('open'));Sound.effect('carton');
  await wait(620);
  const revealTasks=[];
  boxesInScene.forEach((node,index)=>{
    const box=index===0?playerBox:other,plaque=node.querySelector('.final-reveal-plaque');
    plaque.classList.add('show');
    if(box.black){const sticker=plaque.querySelector('.final-sticker');revealTasks.push((async()=>{await wait(760);sticker?.classList.add('peeling');Sound.effect('peel');await wait(1450);sticker?.classList.add('hidden');const amount=plaque.querySelector('strong');if(amount)amount.textContent=formatMoney(blackValue);Sound.effect(blackValue>=50000?'black':blackValue<=500?'low':'bad');})());}
  });
  if(!playerBox.black&&!other.black){const own=boxValue(playerBox),otherAmount=boxValue(other);Sound.effect(own>=10000?'fanfare':own<=1?'low':'good');}
  await Promise.all(revealTasks);await wait(3000);
  overlay.classList.add('hidden');overlay.setAttribute('aria-hidden','true');
  other.opened=true;playerBox.opened=true;
  const own=boxValue(playerBox),otherValue=boxValue(other),finalAmount=simulationMode?acceptedOffer:own;
  locked=false;finishGame(finalAmount,simulationMode?'simulation':'final',{own,other:otherValue});
}

/* -------------------------------------------------------------------------- */
/* Lucky Region
/* -------------------------------------------------------------------------- */
/* Lucky Region uses the same raised map and the official two-attempt structure. */
function startLuckyRegion(){if(gameState==='GAME_OVER'||simulationMode)return;closeModal('finalChoiceModal');mapMode='lucky';luckyAttempt=1;luckyEliminated=new Set();luckyOptions=REGIONS.map((_,index)=>index);gameState='LUCKY_REGION';locked=false;renderMap('lucky');updateMapHeading();showScreen('mapScreen');Sound.effect('map');}
async function chooseLuckyRegion(index){
  if(gameState!=='LUCKY_REGION'||locked||!luckyOptions.includes(index)||luckyEliminated.has(index))return;locked=true;const chosen=regionName(index);
  if(index===secretLuckyRegion){Sound.effect('fanfare');const group=$(`.italy-region[data-region="${index}"]`);group?.classList.remove('eliminated');group?.classList.add('winner');addHistory('lucky',{attempt:luckyAttempt,chosen,correct:true,amount:luckyAttempt===1?100000:50000});$('#mapStatus').textContent=`${chosen}, ${formatMoney(luckyAttempt===1?100000:50000)}`;await wait(1450);locked=false;finishGame(luckyAttempt===1?100000:50000,'lucky',{luckyRegion:chosen,regionIndex:index,attempt:luckyAttempt});return;}
  Sound.effect('low');
  if(luckyAttempt===1){
    const extra=shuffle(luckyOptions.filter(item=>item!==index&&item!==secretLuckyRegion)).slice(0,9),removed=[index,...extra];removed.forEach(item=>luckyEliminated.add(item));luckyOptions=luckyOptions.filter(item=>!removed.includes(item));addHistory('lucky',{attempt:1,chosen,correct:false,eliminated:removed.map(regionName)});$('#mapStatus').textContent=t('luckyWrong');
    for(const [step,item] of removed.entries()){const group=$(`.italy-region[data-region="${item}"]`);group?.classList.add('eliminated');group?.setAttribute('tabindex','-1');group?.setAttribute('aria-disabled','true');Sound.effect('mapEliminate',step);await wait(120);}
    luckyAttempt=2;locked=false;updateMapHeading();$('#mapStatus').textContent='10 / 20';return;
  }
  luckyEliminated.add(index);addHistory('lucky',{attempt:2,chosen,correct:false,secret:regionName(secretLuckyRegion)});Sound.effect('mapEliminate',9);const group=$(`.italy-region[data-region="${index}"]`);group?.classList.add('eliminated');group?.setAttribute('tabindex','-1');group?.setAttribute('aria-disabled','true');const winner=$(`.italy-region[data-region="${secretLuckyRegion}"]`);winner?.classList.remove('eliminated');winner?.classList.add('winner');$('#mapStatus').textContent=`${t('luckyLose')}: ${regionName(secretLuckyRegion)}`;await wait(1650);locked=false;finishGame(0,'lucky',{luckyRegion:regionName(secretLuckyRegion),regionIndex:secretLuckyRegion,attempt:2});
}
/* -------------------------------------------------------------------------- */
/* Contestant survey, history, rules, settings and navigation. */
async function runPoll(){
  if(gameState!=='OFFER_DECISION'||locked)return;
  if(pollResults){if($('#pollPanel').classList.contains('hidden'))openPollPanel();else closePollPanel();return;}
  const voters=remainingOpponentBoxes();
  const publicValues=closedBoxes().filter(box=>!box.black).map(box=>box.award);
  const blackStillClosed=closedBoxes().some(box=>box.black)&&!blackFound;
  if(blackStillClosed)publicValues.push(BLACK_POOL.reduce((sum,value)=>sum+value,0)/BLACK_POOL.length);
  const visibleEV=publicValues.length?publicValues.reduce((sum,value)=>sum+value,0)/publicValues.length:1;
  const ratio=currentOffer/Math.max(1,visibleEV);
  const heavyRedCount=closedBoxes().filter(box=>!box.black&&box.award>=50000).length;
  const volatility=publicValues.length?Math.max(...publicValues)/Math.max(1,visibleEV):1;
  if(ratio<.45)pollDescriptionKey='pollBelow';
  else if(ratio<1.05)pollDescriptionKey='pollFair';
  else pollDescriptionKey='pollGenerous';
  $('#pollDescription').textContent=t(pollDescriptionKey);
  const token=++pollAnimationToken,noVotes=[],yesVotes=[],dots=$('#pollDots');
  dots.innerHTML='';
  for(let i=0;i<voters.length;i++){const dot=document.createElement('i');dots.appendChild(dot);}
  openPollPanel();$('#pollProgress').textContent=`0 / ${voters.length}`;
  $('#pollNoBar').style.width='0%';$('#pollYesBar').style.width='0%';
  let no=0,yes=0;
  const profileBias={prudent:.13,balanced:0,bold:-.1,reckless:-.17};
  for(let i=0;i<voters.length;i++){
    if(token!==pollAnimationToken)return;
    const profile=voters[i].riskProfile||'balanced';
    let acceptChance;
    if(ratio<.45)acceptChance=.07+profileBias[profile]*.5;
    else if(ratio<.75)acceptChance=.27+profileBias[profile];
    else if(ratio<1.05)acceptChance=.51+profileBias[profile];
    else acceptChance=.84+profileBias[profile]*.55;
    if(heavyRedCount>=2&&volatility>3&&ratio<1)acceptChance-=profile==='bold'||profile==='reckless'?.08:.025;
    if(voters.length<=4&&volatility>4&&ratio<.85)acceptChance-=.035;
    acceptChance=clamp(acceptChance,.025,.975);
    const accept=Math.random()<acceptChance,dot=dots.children[i];
    dot.classList.add(accept?'yes':'no');
    if(accept){yes++;yesVotes.push(voters[i].num);}else{no++;noVotes.push(voters[i].num);}
    $('#pollProgress').textContent=`${i+1} / ${voters.length}`;
    $('#pollNoCount').textContent=String(no);$('#pollYesCount').textContent=String(yes);
    $('#pollNoText').textContent=no===1?t('wouldReject'):t('wouldRejectPlural');
    $('#pollYesText').textContent=yes===1?t('wouldAccept'):t('wouldAcceptPlural');
    $('#pollNoBar').style.width=`${(no/(i+1))*100}%`;
    $('#pollYesBar').style.width=`${(yes/(i+1))*100}%`;
    Sound.effect(accept?'pollYes':'pollNo',i);await wait(70);
  }
  pollResults={no,yes,total:voters.length,noVotes,yesVotes,visibleEV,ratio,description:pollDescriptionKey};
  addHistory('poll',{...pollResults,offer:currentOffer});
  $('#pollButton').querySelector('span').textContent=t('surveyResult');Sound.effect(yes>no?'good':no>yes?'bad':'poll');
}
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function renderHistory(){
  const offers=gameHistory.filter(item=>item.type==='offer'),amounts=offers.map(item=>Number(item.data.amount)||0);
  const highest=amounts.length?Math.max(...amounts):0,latest=offers.at(-1),previous=offers.at(-2),average=amounts.length?amounts.reduce((a,b)=>a+b,0)/amounts.length:0;
  const delta=latest&&previous?(latest.data.amount||0)-(previous.data.amount||0):0;
  $('#historyStats').innerHTML=`<div class="history-stat"><b>${offers.length}</b><span>${t('offersReceived')}</span></div><div class="history-stat"><b>${formatMoney(highest)}</b><span>${t('highestOffer')}</span></div><div class="history-stat"><b>${latest?formatMoney(latest.data.amount):formatMoney(0)}</b><span>${t('lastOffer')} ${latest&&previous?`<em class="history-delta ${delta<0?'down':''}">${delta>=0?'↑':'↓'} ${formatMoney(Math.abs(delta))}</em>`:''}</span></div><div class="history-stat"><b>${formatMoney(average)}</b><span>${t('averageOffers')}</span></div>`;
  const chart=$('#historyChart'),plot=$('#historyChartPlot'),empty=$('#historyChartEmpty'),summary=$('#historyTrendSummary');plot.innerHTML='';chart.classList.toggle('hidden',offers.length===0);empty.classList.toggle('hidden',offers.length>0);
  if(offers.length){
    const min=Math.min(0,...amounts),max=Math.max(1,...amounts),range=Math.max(1,max-min),xs=offers.map((_,i)=>offers.length===1?371:44+i*(650/(offers.length-1))),ys=amounts.map(v=>166-((v-min)/range)*132);
    const line=xs.map((x,i)=>`${i?'L':'M'}${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(' '),area=`${line} L${xs.at(-1).toFixed(1)} 170 L${xs[0].toFixed(1)} 170 Z`;
    const points=offers.map((item,i)=>`<g class="chart-offer-point"><circle cx="${xs[i]}" cy="${ys[i]}" r="6" fill="${item.data.accepted?'#4ed18b':'#f06462'}" stroke="#fff2c7" stroke-width="2"/><text x="${xs[i]}" y="${Math.max(12,ys[i]-12)}" text-anchor="middle">${i+1}</text><title>${escapeHTML(t('historyTurn'))} ${item.turn}, ${escapeHTML(formatMoney(item.data.amount))}, ${escapeHTML(item.data.accepted?t('accepted'):t('rejected'))}</title></g>`).join('');
    plot.innerHTML=`<path class="chart-area" d="${area}"/><path class="chart-line" d="${line}"/>${points}`;
    summary.textContent=latest&&previous?`${delta>=0?'↑':'↓'} ${formatMoney(Math.abs(delta))} ${t(delta>=0?'changeUp':'changeDown')}`:`${offers.length} ${language==='it'?'offerte':'offers'}`;
  }else summary.textContent='';
  const timeline=$('#historyTimeline');timeline.innerHTML='';if(!offers.length){timeline.textContent=t('noOffers');return;}
  offers.slice().reverse().forEach(item=>{
    const data=item.data||{},prev=offers.filter(entry=>entry.id<item.id).at(-1),change=prev?(data.amount||0)-(prev.data.amount||0):null;
    const chips=(data.topThree||[]).map(v=>`<span class="history-chip">${escapeHTML(formatMoney(v))}</span>`).join('');
    const card=`<article class="history-event offer-event"><div class="history-event-head"><strong>${escapeHTML(t('historyOffer'))}, ${escapeHTML(t('historyTurn'))} ${item.turn}, ${item.remaining} ${escapeHTML(t('historyRemaining'))}</strong><span class="history-status ${data.accepted?'accepted':'rejected'}">${escapeHTML(data.accepted?t('accepted'):t('rejected'))}</span></div><div class="history-amount">${escapeHTML(formatMoney(data.amount))}</div>${change===null?'':`<div class="history-delta ${change<0?'down':''}">${change>=0?'↑':'↓'} ${escapeHTML(formatMoney(Math.abs(change)))}</div>`}${chips?`<p>${escapeHTML(t('topThree'))}</p><div class="history-event-sub">${chips}</div>`:''}</article>`;
    timeline.insertAdjacentHTML('beforeend',card);
  });
}
function renderRuleTab(tab){const changed=currentRuleTab!==tab;currentRuleTab=tab;const rule=I18N[language].rules[tab];$('#rulesTitle').textContent=t(({how:'ruleHow',host:'ruleHost',doctor:'ruleDoctor',offer:'ruleOffer',black:'ruleBlack',lucky:'ruleLucky'})[tab]);$('#ruleContent').innerHTML=rule||'';$$('.folder-tab').forEach(button=>button.classList.toggle('active',button.dataset.tab===tab));if(changed)Sound.effect('tab');}
function openRules(){renderRuleTab(currentRuleTab);openModal('rulesModal');}
async function toggleFullscreen(){try{if(!document.fullscreenElement){if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else showToast(t('fullscreenUnavailable'));}else if(document.exitFullscreen)await document.exitFullscreen();}catch(error){showToast(t('fullscreenError'));}}
function backToInitialMap(){if(gameState!=='SELECT_NUMBER')return;mapMode='initial';gameState='MAP_INITIAL';renderMap('initial',{[playerRegionIndex]:'selected'});updateMapHeading();showScreen('mapScreen');}
async function animateParcelNumberFly(button,target){
  if(!button||!target)return;
  const parcel=button.querySelector('.parcel-figure');if(!parcel)return;
  const from=parcel.getBoundingClientRect();if(!from.width||!from.height)return;Sound.effect('parcelFly');
  const clone=parcel.cloneNode(true);clone.style.position='fixed';clone.style.left=`${from.left}px`;clone.style.top=`${from.top}px`;clone.style.width=`${from.width}px`;clone.style.height=`${from.height}px`;clone.style.margin='0';clone.style.zIndex='210';clone.style.pointerEvents='none';clone.style.transform='none';clone.style.transformOrigin='center center';document.body.append(clone);
  showScreen('gameScreen');
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const to=target.getBoundingClientRect();
  const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2);
  const scale=Math.min(1.25,Math.max(.7,to.width/from.width));
  const animation=clone.animate([
    {transform:'translate(0,0) scale(1)',opacity:1,filter:'brightness(1)'},
    {transform:`translate(${dx*.48-24}px,${dy*.48-82}px) scale(${Math.max(1.06,scale*1.12)})`,opacity:1,filter:'brightness(1.2)'},
    {transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:1,filter:'brightness(1)'}
  ],{duration:760,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
  try{await animation.finished;}catch{}
  clone.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-out',fill:'forwards'});
  await wait(160);clone.remove();
}
/* -------------------------------------------------------------------------- */
/* Confetti particles on a dedicated DPR-aware canvas. */
/* -------------------------------------------------------------------------- */
/* Confetti particles on a dedicated DPR-aware canvas. */
let confettiFrame=0;
function launchConfetti(){const canvas=$('#confettiCanvas');canvas.style.display='block';const ctx=canvas.getContext('2d');const dpr=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=`${innerWidth}px`;canvas.style.height=`${innerHeight}px`;ctx.setTransform(dpr,0,0,dpr,0,0);const colors=['#f6d36d','#e9a43c','#c8e8ff','#ec6c63','#9be3bc','#fff2c9'];const pieces=Array.from({length:170},()=>({x:Math.random()*innerWidth,y:-Math.random()*innerHeight*.7,vx:(Math.random()-.5)*2.8,vy:1.6+Math.random()*3.8,rot:Math.random()*Math.PI,w:3+Math.random()*7,h:5+Math.random()*10,color:colors[Math.floor(Math.random()*colors.length)],spin:(Math.random()-.5)*.12}));let frame=0;cancelAnimationFrame(confettiFrame);const draw=()=>{ctx.clearRect(0,0,innerWidth,innerHeight);pieces.forEach(p=>{p.x+=p.vx+Math.sin(frame*.018+p.rot)*.55;p.y+=p.vy;p.rot+=p.spin;if(p.y<innerHeight+20){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;ctx.globalAlpha=clamp(1-p.y/(innerHeight*1.6),.15,1);ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore();}});frame++;if(frame<420)confettiFrame=requestAnimationFrame(draw);else{ctx.clearRect(0,0,innerWidth,innerHeight);canvas.style.display='none';}};draw();}

/* -------------------------------------------------------------------------- */
/* Event wiring and first render. */
function initializeEvents(){
  $('#brandHome').addEventListener('click',goHome);$('#homeNavBtn').addEventListener('click',goHome);$('#audioPopoverBtn').addEventListener('click',()=>{const pop=$('#mobileAudioPopover');pop.classList.toggle('hidden');$('#audioPopoverBtn').setAttribute('aria-expanded',String(!pop.classList.contains('hidden')));});document.addEventListener('pointerdown',event=>{const pop=$('#mobileAudioPopover'),toggle=$('#audioPopoverBtn');if(pop&&!pop.classList.contains('hidden')&&!pop.contains(event.target)&&!toggle.contains(event.target)){pop.classList.add('hidden');toggle.setAttribute('aria-expanded','false');}});$('#mobileMuteBtn').addEventListener('click',toggleMute);$('#revolutLink').addEventListener('click',()=>Sound.effect('tap'));$('#musicLevelRange').addEventListener('input',event=>setMusicLevel(event.target.value));$('#effectsLevelRange').addEventListener('input',event=>setEffectsLevel(event.target.value));$('#voiceToggle').addEventListener('click',toggleVoiceSounds);$('#playBtn').addEventListener('click',newGame);$('#settingsBtn').addEventListener('click',enterSettings);$('#creditsBtn').addEventListener('click',enterCredits);$('#helpBtn').addEventListener('click',openRules);$('#rulesClose').addEventListener('click',()=>closeModal('rulesModal'));$$('.folder-tab').forEach(button=>button.addEventListener('click',()=>renderRuleTab(button.dataset.tab)));
  $('#langToggle').addEventListener('click',()=>changeLanguage(language==='it'?'en':'it'));$$('.language-card').forEach(button=>button.addEventListener('click',()=>changeLanguage(button.dataset.lang)));
  $('#musicToggle').addEventListener('click',()=>setMusicEnabled(!musicEnabled));$('#settingsMusic').addEventListener('click',()=>setMusicEnabled(!musicEnabled));$('#muteBtn').addEventListener('click',toggleMute);$('#settingsMute').addEventListener('click',toggleMute);$('#navVolume').addEventListener('input',event=>setVolume(event.target.value));$('#settingsVolume').addEventListener('input',event=>setVolume(event.target.value));$('#mobileVolume').addEventListener('input',event=>setVolume(event.target.value));$('#fullscreenBtn').addEventListener('click',toggleFullscreen);
  $$('[data-back-home]').forEach(button=>button.addEventListener('click',goHome));$('#mapBackBtn').addEventListener('click',goHome);$('#numberBackBtn').addEventListener('click',backToInitialMap);
  $('#orbitPrev').addEventListener('click',()=>rotateOrbit(-1));$('#orbitNext').addEventListener('click',()=>rotateOrbit(1));$('#numberOrbit').addEventListener('wheel',event=>{event.preventDefault();rotateOrbit(Math.sign(event.deltaY||event.deltaX));},{passive:false});let pointerStart=null;if(window.innerWidth>768){$('#numberScreen').addEventListener('touchstart',event=>{pointerStart=event.touches[0].clientX;},{passive:true});$('#numberScreen').addEventListener('touchend',event=>{if(pointerStart===null)return;const dx=event.changedTouches[0].clientX-pointerStart;if(Math.abs(dx)>25)rotateOrbit(dx<0?1:-1);pointerStart=null;},{passive:true});}
  $('#phoneAnswer').addEventListener('click',answerPhone);$('#rejectSwapBtn').addEventListener('click',rejectSwap);$('#rejectOffer').addEventListener('click',rejectOffer);$('#acceptOffer').addEventListener('click',acceptOffer);$('#pollButton').addEventListener('click',runPoll);$('#pollClose').addEventListener('click',closePollPanel);$('#pollCloseX').addEventListener('click',closePollPanel);$('#confirmHomeCancel').addEventListener('click',()=>closeModal('confirmHomeModal'));$('#confirmHomeAccept').addEventListener('click',performGoHome);
  $('#cashOutBtn').addEventListener('click',cashOut);$('#continueBtn').addEventListener('click',continueAfterAccept);$('#revealFinalBtn').addEventListener('click',revealFinalTwo);$('#luckyFinalBtn').addEventListener('click',startLuckyRegion);$('#playAgainBtn').addEventListener('click',()=>{gameState='GAME_OVER';newGame();});$('#finalHomeBtn').addEventListener('click',goHome);
  $('#historyBtn').addEventListener('click',()=>{historyFilter='offers';renderHistory();openModal('historyModal');});$('#historyClose').addEventListener('click',()=>closeModal('historyModal'));$('#historyCloseX').addEventListener('click',()=>closeModal('historyModal'));$$('[data-history-filter]').forEach(button=>button.addEventListener('click',()=>{historyFilter=button.dataset.historyFilter;renderHistory();}));$('#openingSkip').addEventListener('click',()=>{if(openingCanSkip&&openingSkipResolver)openingSkipResolver();});
  $$('[data-backdrop-close]').forEach(node=>node.addEventListener('click',event=>{if(event.target===node)closeModal(node.id);}));
  $('#pollPanel').addEventListener('click',event=>{if(event.target===$('#pollPanel'))closePollPanel();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){const audio=$('#mobileAudioPopover');if(audio&&!audio.classList.contains('hidden')){audio.classList.add('hidden');$('#audioPopoverBtn').setAttribute('aria-expanded','false');}if(!$('#pollPanel').classList.contains('hidden'))closePollPanel();for(const id of ['historyModal','rulesModal','confirmHomeModal'])if($('#'+id)?.classList.contains('open'))closeModal(id);}if(event.key==='ArrowLeft'&&gameState==='SELECT_NUMBER')rotateOrbit(-1);if(event.key==='ArrowRight'&&gameState==='SELECT_NUMBER')rotateOrbit(1);});
}
function renderIcons(){
 const icons={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 4 13 8-13 8Z"/></svg>',settings:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 13.5 1.1 1.9-2 3.4-2.2-.3a7.8 7.8 0 0 1-1.6.9l-1.1 1.9h-3.9l-1.1-1.9a7.8 7.8 0 0 1-1.6-.9l-2.2.3-2-3.4 1.1-1.9a7.5 7.5 0 0 1 0-1.8l-1.1-1.9 2-3.4 2.2.3a7.8 7.8 0 0 1 1.6-.9L9.7 4h3.9l1.1 1.9a7.8 7.8 0 0 1 1.6.9l2.2-.3 2 3.4-1.1 1.9a7.5 7.5 0 0 1 0 1.8Z"/></svg>',star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.9 6 6.6.9-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6-4.8-4.7 6.6-.9Z"/></svg>'};$$('[data-icon]').forEach(node=>{node.innerHTML=icons[node.dataset.icon]||'';});
}
function boot(){
  /* Keep the poll overlay outside the transformed stage so fixed centering is viewport-relative on every device. */
  const pollOverlay=$('#pollPanel');if(pollOverlay&&pollOverlay.parentElement!==document.body)document.body.appendChild(pollOverlay);
  document.addEventListener('pointerdown',()=>{Sound.unlock().then(()=>{if(gameState==='HOME'&&musicEnabled)Sound.startHome();}).catch(()=>{});},{once:true,passive:true});
  makeTextureTiles();resizeBackdrop();backdropFrame=requestAnimationFrame(backdropLoop);window.addEventListener('resize',()=>{resizeBackdrop();if(gameState==='HOME')requestAnimationFrame(positionHomeMenu);if(gameState==='SELECT_NUMBER'&&window.innerWidth>768&&!orbitFrame){orbitLast=0;orbitFrame=requestAnimationFrame(animateNumberOrbit);}});
  $('#navLogo').innerHTML=renderCompactLogo();$('#homeLogo').innerHTML=renderHeroLogoSVG('homeHero');$('#creditsLogo').innerHTML=renderHeroLogoSVG('creditsHero');$('#finalLogo').innerHTML=renderHeroLogoSVG('finalHero');
  $('#langFaceIt').innerHTML=itFlagSvg();$('#langFaceEn').innerHTML=ukFlagSvg('navUK');$('#settingsFlagIt').innerHTML=itFlagSvg();$('#settingsFlagEn').innerHTML=ukFlagSvg('settingsUK');
  renderIcons();createHomeSparks();positionHomeMenu();
  $('#navGameState').classList.add('hidden');$('#historyBtn').classList.add('hidden');$('#homeNavBtn').classList.add('hidden');$('#homeBox').classList.remove('is-open','is-closing');$('#homeMenu').classList.remove('ready','is-closing');
  applyLanguage();initializeEvents();renderRuleTab('how');setVolume(volume);setMusicLevel(musicLevel);setEffectsLevel(effectsLevel);Sound.setVoiceEnabled(voicesEnabled);updateMusicControls();updateGameHeader();
  $('#voiceToggle').textContent=voicesEnabled?t('voiceOn'):t('voiceOff');
  if(homeIntroTimer)clearTimeout(homeIntroTimer);if(homeMenuTimer)clearTimeout(homeMenuTimer);homeIntroTimer=setTimeout(()=>{if(gameState==='HOME'){$('#homeBox').classList.add('is-open');positionHomeMenu();Sound.effect('homeOpen');homeMenuTimer=setTimeout(()=>{if(gameState==='HOME'){positionHomeMenu();$('#homeMenu').classList.add('ready');}},680);}},1050);
  Sound.startHome();
}
boot();
