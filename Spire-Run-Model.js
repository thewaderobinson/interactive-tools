/* Only the fields shown by Play stats are retained. The same reader handles
   the published history and files a player brings into the browser. */
window.SpireHistory = (() => {
  const characters=['Ironclad','Silent','Regent','Necrobinder','Defect'];
  const id = value => typeof value==='string' ? value.split('.').pop() : '';
  const integer = x => Number.isSafeInteger(x) && x>=0;
  const list = x => Array.isArray(x) ? x : [];
  const cls = x => characters.find(c=>c.toUpperCase()===id(x)) || id(x);
  const sum = (rows,get) => rows.reduce((total,row)=>total+get(row),0);
  function parse(text){
    // JSON numbers can exceed JavaScript's precision for Steam player IDs.
    return JSON.parse(text.replace(/("(?:player_id|id)"\s*:\s*)(\d{16,})(?=\s*[,}])/g,'$1"$2"'));
  }
  function run(raw){
    if(!raw || !integer(raw.start_time) || raw.start_time>8640000000000 || typeof raw.seed!=='string' || !raw.seed ||
       typeof raw.win!=='boolean' || !integer(raw.run_time) || !integer(raw.ascension) ||
       !list(raw.players).length || !list(raw.map_point_history).length)throw Error('Invalid run file');
    if(raw.game_mode!=='standard')throw Error('Only Standard runs are supported');
    let hash=2166136261;
    for(const c of raw.seed)hash=Math.imul(hash^c.charCodeAt(0),16777619);
    const key=raw.start_time+'-'+(hash>>>0).toString(36);
    const party=raw.players.map(p=>{
      if(!p || !cls(p.character) || !Array.isArray(p.deck))throw Error('Invalid player deck');
      return {name:cls(p.character),deck:p.deck.map(c=>({id:id(c.id),up:c.current_upgrade_level||0})),
        relics:list(p.relics).map(c=>id(c.id)),potions:list(p.potions).map(c=>id(c.id))};
    });
    const floors=raw.map_point_history.flatMap((act,a)=>act.map(f=>{
      const room=f.rooms.at(-1);
      if(!room || (room.turns_taken!=null && !integer(room.turns_taken)))throw Error('Invalid room');
      const players=raw.players.map(p=>{
        const s=f.player_stats.find(s=>String(s.player_id)===String(p.id));
        if(!s)return null;
        if(!Number.isSafeInteger(s.current_hp)||!integer(s.max_hp))throw Error('Invalid floor HP');
        const offers=list(s.card_choices);
        return {hp:s.current_hp,max:s.max_hp,damage:s.damage_taken||0,used:list(s.potion_used).length,
          options:offers.map(c=>id(c.card?.id)),taken:offers.filter(c=>c.was_picked).map(c=>id(c.card?.id)),
          camp:list(s.rest_site_choices)};
      });
      return {act:a+1,room:room.room_type,id:id(room.model_id),turns:room.turns_taken||0,players};
    }));
    if(!floors.length)throw Error('Empty run');
    return {key,time:raw.start_time,duration:raw.run_time,asc:raw.ascension,
      result:raw.win?'Win':raw.was_abandoned?'Abandoned':'Defeat',version:String(raw.build_id||''),party,floors};
  }
  function profile(raw,asOf){
    if(!raw || !Array.isArray(raw.epochs) || !Array.isArray(raw.encounter_stats) || !Array.isArray(raw.character_stats) ||
        !integer(raw.floors_climbed) || !integer(raw.total_playtime))throw Error('Invalid profile save');
    const seen=new Map(raw.epochs.map(e=>[e.id,e.state]));
    const chars=characters.map(name=>{
      const prefix=name.toUpperCase();
      const stats=raw.character_stats.find(c=>id(c.id)===prefix);
      const tally=suffix=>sum(raw.encounter_stats.filter(e=>e.encounter_id.endsWith(suffix)),
        e=>sum(e.fight_stats.filter(p=>id(p.character)===prefix),p=>p.wins));
      return {name,asc:stats?.max_ascension||0,elite:tally('_ELITE'),boss:tally('_BOSS'),
        goals:[5,6,7].map(n=>seen.get(prefix+n+'_EPOCH')||'unknown')};
    });
    return {asOf,chars,total:seen.size,revealed:[...seen.values()].filter(s=>s==='revealed').length,
      ready:[...seen.values()].filter(s=>s!=='not_obtained' && s!=='revealed').length,
      score:raw.current_score||0,scoreBars:raw.total_unlocks||0,playtime:raw.total_playtime,floors:raw.floors_climbed};
  }
  function summarize(runs){
    const decisions=runs.filter(r=>r.result!=='Abandoned'), wins=decisions.filter(r=>r.result==='Win').length;
    const acts=[1,2,3].map(n=>decisions.filter(r=>r.floors.at(-1).act>=n).length);
    const endings=new Map(), solo=decisions.filter(r=>r.party.length===1);
    let offers=0,passed=0,losses=0,potionsLeft=0,heal=0,smith=0;
    for(const r of decisions){
      if(r.result==='Win')continue;
      const end=r.floors.at(-1),key=end.id||end.room;
      endings.set(key,(endings.get(key)||0)+1);
    }
    for(const r of solo){
      if(r.result==='Defeat'){losses++;if(r.party[0].potions.length)potionsLeft++;}
      for(const floor of r.floors){
        const p=floor.players[0];if(!p)continue;
        if(['monster','elite','boss'].includes(floor.room) && p.options.length){offers++;if(!p.taken.length)passed++;}
        heal+=p.camp.filter(x=>x==='HEAL').length;smith+=p.camp.filter(x=>x==='SMITH').length;
      }
    }
    return {wins,decided:decisions.length,acts,endings:[...endings].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),
      offers,passed,losses,potionsLeft,heal,smith,duration:sum(runs,r=>r.duration),floors:sum(runs,r=>r.floors.length)};
  }
  function ascensions(runs,profile){
    const unique=[...new Map(runs.map(r=>[r.key,r])).values()];
    return characters.map(name=>{
      const solo=unique.filter(r=>r.party.length===1 && r.party[0].name===name);
      const wins=solo.filter(r=>r.result==='Win');
      const levels=[...new Set(wins.map(r=>r.asc))];
      const highest=levels.length?Math.max(...levels):null;
      const saved=profile?.chars?.find(c=>c.name===name)?.asc;
      const unlocked=Number.isInteger(saved)?saved:null;
      const complete=levels.includes(10);
      const next=complete?null:Math.min(10,Math.max(unlocked??0,highest===null?0:highest+1));
      return {name,highest,unlocked,complete,next,levels:Array.from({length:11},(_,asc)=>{
        const attempts=solo.filter(r=>r.asc===asc),won=attempts.filter(r=>r.result==='Win');
        const latest=won.slice().sort((a,b)=>b.time-a.time)[0];
        return {asc,attempts:attempts.length,wins:won.length,key:latest?.key||null,
          state:won.length?'won':unlocked!==null&&asc<=unlocked?'open':'unverified'};
      })};
    });
  }
  return {characters,parse,run,profile,summarize,ascensions};
})();
