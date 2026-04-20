import { useState, useEffect, useRef } from "react";

const C = {
  black:"#000000", blackSoft:"#0A0A0A", blackMid:"#141414", blackLight:"#1E1E1E",
  white:"#FFFFFF", whiteMuted:"#AAAAAA", whiteDim:"#666666",
  cyan:"#00F0FF", cyanSoft:"#00F0FF15", cyanGlow:"#00F0FF44",
  red:"#FF2D55", redSoft:"#FF2D5515",
  green:"#32D74B", greenSoft:"#32D74B15",
  gold:"#FFD60A", goldSoft:"#FFD60A15",
};

function useSimulator(){
  const[tick,setTick]=useState(0);
  const[phase,setPhase]=useState("safe");
  const[values,setValues]=useState({f12:0.41,tat:1.3,score:18});
  const[history,setHistory]=useState(Array.from({length:30},(_,i)=>({f12:0.38+0.08*Math.sin(i*.4)+Math.random()*.04,tat:1.2+0.2*Math.sin(i*.3)+Math.random()*.08})));
  const phaseRef=useRef("safe");
  const[log,setLog]=useState([
    {id:0,time:"6:00 AM",text:"Arteria patch activated. Baseline established.",type:"info"},
    {id:1,time:"8:14 AM",text:"All markers within normal recovery range.",type:"safe"},
    {id:2,time:"11:30 AM",text:"Morning walk detected — great work, Maria.",type:"info"},
  ]);
  useEffect(()=>{
    const iv=setInterval(()=>{
      setTick(t=>{
        const n=t+1,sc=Math.floor(n/70)%3;
        let f12,tat,next,score;
        if(sc===0){f12=0.39+0.12*Math.sin(n*.09)+(Math.random()-.5)*.03;tat=1.25+0.35*Math.sin(n*.07)+(Math.random()-.5)*.07;next="safe";score=12+Math.floor(Math.random()*10);}
        else if(sc===1){f12=0.61+0.1*Math.sin(n*.11)+(Math.random()-.5)*.04;tat=1.85+0.2*Math.sin(n*.08)+(Math.random()-.5)*.09;next="watch";score=45+Math.floor(Math.random()*15);}
        else{f12=0.87+0.12*Math.sin(n*.13)+(Math.random()-.5)*.05;tat=2.55+0.25*Math.sin(n*.1)+(Math.random()-.5)*.1;next="alert";score=78+Math.floor(Math.random()*10);}
        if(next!==phaseRef.current){
          phaseRef.current=next;setPhase(next);
          const now=new Date().toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"});
          setLog(prev=>[...prev,next==="watch"?{id:Date.now(),time:now,text:"F1+2 rising — LSTM trajectory analysis engaged.",type:"watch"}:next==="alert"?{id:Date.now(),time:now,text:"Elevated clot signal. Dr. Chen notified automatically.",type:"alert"}:{id:Date.now(),time:now,text:"Markers returning to baseline. Recovery on track.",type:"safe"}]);
        }
        setHistory(h=>[...h.slice(-29),{f12:+f12.toFixed(3),tat:+tat.toFixed(3)}]);
        setValues({f12:+f12.toFixed(3),tat:+tat.toFixed(3),score});
        return n;
      });
    },1600);
    return()=>clearInterval(iv);
  },[]);
  return{phase,values,log,history};
}

function Sparkline({data,color=C.cyan,h=40}){
  const w=200,pad=4;
  if(!data||data.length<2)return null;
  const max=Math.max(...data),min=Math.min(...data),range=max-min||0.1;
  const pts=data.map((v,i)=>`${pad+(i/(data.length-1))*(w-pad*2)},${h-pad-((v-min)/range)*(h-pad*2)}`).join(" ");
  return(
    <svg viewBox={`0 0 ${w} ${h}`} style={{width:"100%",height:h,display:"block"}}>
      <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".3"/><stop offset="100%" stopColor={color} stopOpacity="0"/></linearGradient></defs>
      <polygon points={`${pad},${h-pad} ${pts} ${w-pad},${h-pad}`} fill="url(#sg)"/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{filter:`drop-shadow(0 0 4px ${color})`}}/>
    </svg>
  );
}

function GuardianRing({phase}){
  const map={safe:{label:"PROTECTED",sub:"No clot activity",color:C.green,bg:"#32D74B12",icon:"◉"},watch:{label:"MONITORING",sub:"AI tracking your trend",color:C.gold,bg:"#FFD60A12",icon:"◉"},alert:{label:"ALERT",sub:"Dr. Chen has been alerted",color:C.red,bg:"#FF2D5512",icon:"◉"}};
  const{label,sub,color,bg,icon}=map[phase];
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
      <div style={{width:120,height:120,borderRadius:"50%",background:bg,border:`2px solid ${color}`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 0 30px ${color}33,inset 0 0 30px ${color}11`,transition:"all 0.8s ease",position:"relative"}}>
        <span style={{fontSize:32,color:color,fontWeight:300}}>{icon}</span>
        <div style={{position:"absolute",inset:-16,borderRadius:"50%",border:`1px solid ${color}44`,animation:"spin 8s linear infinite"}}/>
        <div style={{position:"absolute",inset:-24,borderRadius:"50%",border:`1px dashed ${color}22`,animation:"spin 16s linear infinite reverse"}}/>
      </div>
      <div style={{textAlign:"center"}}>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:14,fontWeight:700,color,letterSpacing:3}}>{label}</div>
        <div style={{fontSize:10,color:C.whiteMuted,marginTop:4,letterSpacing:1}}>{sub}</div>
      </div>
    </div>
  );
}

function BioBar({label,value,threshold,max,unit,note,dark=false}){
  const ratio=Math.min(value/max,1),over=value>=threshold;
  const color=over?C.red:value>=threshold*.85?C.gold:C.green;
  const bg=C.blackLight,txt=C.white,sub=C.whiteMuted;
  return(
    <div style={{marginBottom:18}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
        <div><span style={{fontSize:12,fontWeight:700,color:txt,letterSpacing:1}}>{label}</span>{note&&<span style={{fontSize:10,color:sub,marginLeft:6,fontStyle:"italic"}}>{note}</span>}</div>
        <span style={{fontSize:14,fontWeight:700,color,fontFamily:"'Orbitron',monospace"}}>{value}<span style={{fontSize:10,fontWeight:400,color:sub,marginLeft:3}}>{unit}</span></span>
      </div>
      <div style={{height:8,background:bg,borderRadius:2,overflow:"hidden",position:"relative",border:`1px solid ${C.blackMid}`}}>
        <div style={{position:"absolute",top:0,height:"100%",left:`${(threshold/max)*100}%`,width:"1px",background:C.gold,zIndex:2}}/>
        <div style={{height:"100%",width:`${ratio*100}%`,background:`linear-gradient(90deg,${C.green},${color})`,borderRadius:2,transition:"width 1.2s ease,background 0.6s ease",boxShadow:`0 0 10px ${color}44`}}/>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:9,color:sub,fontFamily:"'Orbitron',monospace"}}><span>0</span><span>▲ {threshold} {unit}</span><span>{max}</span></div>
    </div>
  );
}

function SciStep({num,icon,title,body,tag,last=false}){
  return(
    <div style={{display:"flex",gap:16,marginBottom:last?0:24,position:"relative"}}>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
        <div style={{width:36,height:36,borderRadius:"50%",background:`linear-gradient(135deg,${C.cyan},${C.blackMid})`,display:"flex",alignItems:"center",justifyContent:"center",color:C.cyan,fontWeight:800,fontSize:14,fontFamily:"'Orbitron',sans-serif",border:`1px solid ${C.cyan}44`}}>{num}</div>
        {!last&&<div style={{width:1,flex:1,background:C.blackLight,marginTop:6,minHeight:32}}/>}
      </div>
      <div style={{flex:1,paddingBottom:8}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
          <span style={{fontSize:18,filter:"grayscale(1) brightness(1.5)"}}>{icon}</span>
          <span style={{fontSize:13,fontWeight:700,color:C.white,letterSpacing:0.5}}>{title}</span>
          {tag&&<span style={{fontSize:9,fontWeight:700,letterSpacing:1,background:C.cyanSoft,color:C.cyan,padding:"2px 7px",borderRadius:2,border:`1px solid ${C.cyan}33`}}>{tag}</span>}
        </div>
        <div style={{fontSize:12,color:C.whiteMuted,lineHeight:1.75}}>{body}</div>
      </div>
    </div>
  );
}

function Quote({text,name,role}){
  return(
    <div style={{background:C.blackMid,borderRadius:12,padding:"18px 20px",border:`1px solid ${C.blackLight}`,marginBottom:12}}>
      <div style={{fontSize:13,color:C.white,lineHeight:1.75,fontStyle:"italic",marginBottom:12}}>"{text}"</div>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:28,height:28,borderRadius:"50%",background:C.cyanSoft,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:C.cyan}}>◈</div>
        <div><div style={{fontSize:12,fontWeight:700,color:C.white}}>{name}</div><div style={{fontSize:10,color:C.whiteMuted}}>{role}</div></div>
      </div>
    </div>
  );
}

function LogItem({item,dark=false}){
  const col=item.type==="safe"?C.green:item.type==="watch"?C.gold:item.type==="alert"?C.red:C.whiteMuted;
  const txt=C.white,sub=C.whiteMuted,divider=C.blackLight;
  return(
    <div style={{display:"flex",gap:14,paddingTop:4,animation:"fadein 0.5s ease"}}>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:col,flexShrink:0,marginTop:3,boxShadow:`0 0 8px ${col}`}}/>
        <div style={{width:1,flex:1,background:divider,marginTop:4,marginBottom:4,minHeight:16}}/>
      </div>
      <div style={{paddingBottom:12,flex:1}}>
        <div style={{fontSize:12,fontWeight:600,color:txt,lineHeight:1.5}}>{item.text}</div>
        <div style={{fontSize:10,color:sub,marginTop:3,fontFamily:"'Orbitron',monospace",letterSpacing:1}}>{item.time}</div>
      </div>
    </div>
  );
}

function ScoreRing({score}){
  const r=42,circ=2*Math.PI*r,pct=score/100;
  const color=score<35?C.green:score<65?C.gold:C.red;
  return(
    <div style={{position:"relative",width:108,height:108,flexShrink:0}}>
      <svg width={108} height={108} viewBox="0 0 108 108">
        <circle cx={54} cy={54} r={r} fill="none" stroke={C.blackLight} strokeWidth={6}/>
        <circle cx={54} cy={54} r={r} fill="none" stroke={color} strokeWidth={6} strokeDasharray={circ} strokeDashoffset={circ*(1-pct)} strokeLinecap="round" transform="rotate(-90 54 54)" style={{transition:"stroke-dashoffset 1s ease,stroke 0.5s",filter:`drop-shadow(0 0 6px ${color})`}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <div style={{fontFamily:"'Orbitron',monospace",fontSize:22,fontWeight:700,color,lineHeight:1,textShadow:`0 0 20px ${color}`}}>{score}</div>
        <div style={{fontSize:8,color:C.whiteMuted,marginTop:2,letterSpacing:1.5,fontFamily:"'Orbitron',sans-serif"}}>RISK</div>
      </div>
    </div>
  );
}

const P_TABS=[{id:"home",icon:"◈",label:"Home"},{id:"monitor",icon:"◉",label:"Monitor"},{id:"science",icon:"◐",label:"Science"},{id:"sos",icon:"⚠",label:"SOS"}];
const D_TABS=[{id:"overview",icon:"◈",label:"Overview"},{id:"ai",icon:"◉",label:"AI Model"},{id:"research",icon:"◐",label:"Research"},{id:"team",icon:"◑",label:"Team"}];

export default function ArteriaApp(){
  const{phase,values,log,history}=useSimulator();
  const[tab,setTab]=useState("home");
  const[mode,setMode]=useState("patient");
  const phaseColor=phase==="safe"?C.green:phase==="watch"?C.gold:C.red;
  const TABS=mode==="patient"?P_TABS:D_TABS;
  const switchMode=m=>{setMode(m);setTab(m==="patient"?"home":"overview");};

  const css=`
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html,body{background:#000000;}
    @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    @keyframes fadein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes slideup{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
    @keyframes pulse{0%,100%{box-shadow:0 0 20px var(--glow)}50%{box-shadow:0 0 40px var(--glow)}}
    ::-webkit-scrollbar{width:3px;}
    ::-webkit-scrollbar-thumb{background:#1E1E1E;border-radius:4px;}
  `;

  return(
    <>
    <style>{css}</style>
    <div style={{maxWidth:420,margin:"0 auto",minHeight:"100vh",background:C.black,display:"flex",flexDirection:"column",fontFamily:"'Rajdhani',sans-serif",transition:"background 0.4s"}}>

      <div style={{padding:"18px 22px 14px",background:C.blackSoft,borderBottom:`1px solid ${C.blackLight}`,position:"sticky",top:0,zIndex:10,boxShadow:"0 2px 30px #000000",transition:"background 0.4s"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:26,fontWeight:800,color:C.white,letterSpacing:4,lineHeight:1}}>ART<span style={{color:C.cyan}}>ERIA</span></div>
            <div style={{fontSize:10,color:C.whiteMuted,marginTop:4,letterSpacing:1.5,textTransform:"uppercase"}}>{mode==="patient"?"Watching over Maria · Day 2 of recovery":"Clinical Dashboard · Dr. Sarah Chen"}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,background:phase==="alert"?C.redSoft:C.greenSoft,borderRadius:20,padding:"5px 12px",border:`1px solid ${phaseColor}44`,transition:"all 0.6s"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:phaseColor,boxShadow:`0 0 10px ${phaseColor}`,animation:"blink 1.8s ease-in-out infinite"}}/>
            <span style={{fontSize:10,color:phaseColor,fontWeight:700,letterSpacing:2,fontFamily:"'Orbitron',sans-serif"}}>{phase==="safe"?"SAFE":phase==="watch"?"WATCH":"ALERT"}</span>
          </div>
        </div>
        <div style={{display:"flex",background:C.blackMid,borderRadius:8,padding:3,border:`1px solid ${C.blackLight}`}}>
          {[{id:"patient",label:"◉ PATIENT"},{id:"doctor",label:"◈ DOCTOR"}].map(m=>(
            <button key={m.id} onClick={()=>switchMode(m.id)} style={{flex:1,border:"none",borderRadius:6,padding:"8px 0",background:mode===m.id?C.cyan:"transparent",color:mode===m.id?C.black:C.whiteMuted,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"'Orbitron',sans-serif",letterSpacing:1,transition:"all 0.2s"}}>{m.label}</button>
          ))}
        </div>
      </div>

      <div style={{flex:1,overflowY:"auto",paddingBottom:90}}>

        {mode==="patient"&&tab==="home"&&(
          <div style={{animation:"slideup 0.4s ease"}}>
            <div style={{margin:"18px 18px 0",background:C.blackMid,borderRadius:20,border:`1px solid ${C.blackLight}`,padding:"26px 22px",boxShadow:"0 4px 30px #000000",textAlign:"center"}}>
              <GuardianRing phase={phase}/>
              <div style={{marginTop:16,padding:"14px 0 0",borderTop:`1px solid ${C.blackLight}`,fontSize:12,color:C.whiteMuted,lineHeight:1.75}}>
                {phase==="safe"&&"Your blood is behaving exactly as it should. Arteria is watching so you can rest."}
                {phase==="watch"&&"A slight rise in your clotting markers. The AI is analyzing your personal 2-hour trend."}
                {phase==="alert"&&"Your clotting markers are elevated. Dr. Chen has been automatically notified with your data."}
              </div>
            </div>
            <div style={{margin:"12px 18px 0",display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {[{icon:"◈",val:"Day 2",sub:"Post-surgery"},{icon:"⏱",val:"30s",sub:"Between reads"},{icon:"◉",val:"AI",sub:"Learning you"}].map(c=>(
                <div key={c.sub} style={{background:C.blackMid,borderRadius:12,padding:"14px 8px",border:`1px solid ${C.blackLight}`,textAlign:"center"}}>
                  <div style={{fontSize:20,color:C.cyan}}>{c.icon}</div>
                  <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:15,fontWeight:600,color:C.white,marginTop:5}}>{c.val}</div>
                  <div style={{fontSize:10,color:C.whiteMuted,marginTop:1,letterSpacing:1}}>{c.sub}</div>
                </div>
              ))}
            </div>
            <div style={{margin:"12px 18px 0",background:`linear-gradient(145deg,${C.blackMid},${C.blackSoft})`,borderRadius:16,padding:"22px",position:"relative",overflow:"hidden",border:`1px solid ${C.cyan}22`}}>
              <div style={{position:"absolute",top:-30,right:-30,width:130,height:130,borderRadius:"50%",background:"#00F0FF08"}}/>
              <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Why this exists</div>
              <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:16,color:C.white,lineHeight:1.65,fontWeight:500}}>"Every year, <span style={{color:C.gold,fontWeight:700}}>900,000 Americans</span> develop a blood clot after surgery — most with no warning at all."</div>
              <div style={{fontSize:11,color:C.whiteMuted,marginTop:12,lineHeight:1.75}}>Traditional monitoring checks once a day. DVT forms in hours. Arteria detects it <span style={{color:C.cyan,fontWeight:600}}>2+ hours before any symptom appears</span>.</div>
            </div>
            <div style={{margin:"12px 18px 0"}}>
              <div style={{fontSize:10,color:C.whiteMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:10,paddingLeft:2}}>From your care circle</div>
              {[{from:"Dr. Sarah Chen",role:"Your Surgeon",msg:"Maria, your markers look great this morning. Keep doing those short laps!",time:"9:41 AM",avatar:"◈"},{from:"Mom",role:"Emergency Contact",msg:"Just checked the app — so relieved. Love you",time:"10:02 AM",avatar:"◉"}].map(m=>(
                <div key={m.from} style={{background:C.blackMid,borderRadius:12,padding:"14px 16px",border:`1px solid ${C.blackLight}`,marginBottom:10,display:"flex",gap:12}}>
                  <span style={{fontSize:20,color:C.cyan,flexShrink:0}}>{m.avatar}</span>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontSize:12,fontWeight:700,color:C.white}}>{m.from}</div><div style={{fontSize:10,color:C.whiteMuted}}>{m.role}</div></div><div style={{fontSize:10,color:C.whiteMuted,flexShrink:0,marginLeft:8,fontFamily:"'Orbitron',monospace",letterSpacing:1}}>{m.time}</div></div>
                    <div style={{fontSize:11,color:C.whiteMuted,marginTop:8,lineHeight:1.65}}>{m.msg}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{margin:"12px 18px 20px",background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`}}>
              <div style={{fontSize:12,fontWeight:700,color:C.white,marginBottom:16,letterSpacing:1}}>MARIA'S JOURNEY</div>
              {[{label:"Surgery",done:true,day:"Day 0"},{label:"Patch activated",done:true,day:"Day 1"},{label:"First steps ← you are here",done:true,day:"Day 2"},{label:"Walking freely",done:false,day:"Day 3–4"},{label:"Patch removed",done:false,day:"Day 3"},{label:"Home",done:false,day:"Day 4–5"}].map((s,i)=>(
                <div key={i} style={{display:"flex",gap:12,alignItems:"center",marginBottom:i<5?12:0}}>
                  <div style={{width:18,height:18,borderRadius:"50%",flexShrink:0,background:s.done?"transparent":C.black,border:`2px solid ${s.done?C.cyan:C.blackLight}`,display:"flex",alignItems:"center",justifyContent:"center"}}>{s.done&&<span style={{fontSize:10,color:C.cyan}}>✓</span>}</div>
                  <div style={{flex:1,fontSize:11,color:s.done?C.white:C.whiteMuted,fontWeight:s.done?600:400,letterSpacing:0.5}}>{s.label}</div>
                  <span style={{fontSize:10,color:C.whiteMuted,flexShrink:0,fontFamily:"'Orbitron',monospace",letterSpacing:1}}>{s.day}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode==="patient"&&tab==="monitor"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:18}}>Live biomarkers — every 30 seconds</div>
              <BioBar label="F1+2 — Early Clot Signal" value={values.f12} threshold={0.72} max={1.2} unit="nM" note="first to rise"/>
              <BioBar label="TAT — Active Thrombin" value={values.tat} threshold={2.1} max={3.5} unit="nM" note="confirms clotting"/>
              <div style={{background:C.blackSoft,borderRadius:10,padding:"14px 16px",border:`1px solid ${C.cyan}22`,marginTop:4}}>
                <div style={{fontSize:12,fontWeight:700,color:C.cyan,marginBottom:5}}>◈ What the AI is doing right now</div>
                <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.75}}>Arteria's LSTM model learned Maria's personal baseline in the first 4 hours. It watches <em style={{color:C.white}}>her</em> trend — not a textbook average. A slow rise over 2 hours still triggers an alert, catching DVT in anticoagulated patients that single-threshold systems miss entirely.</div>
              </div>
            </div>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`}}>
              <div style={{fontSize:10,color:C.whiteMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Today's timeline</div>
              {[...log].reverse().map(l=><LogItem key={l.id} item={l}/>)}
            </div>
          </div>
        )}

        {mode==="patient"&&tab==="science"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:C.blackMid,borderRadius:16,padding:"22px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:16,fontWeight:700,color:C.white,marginBottom:6,letterSpacing:1}}>HOW ARTERIA WORKS</div>
              <div style={{fontSize:11,color:C.whiteMuted,marginBottom:22,lineHeight:1.6}}>From skin contact to your phone — five steps, no blood draw required.</div>
              <SciStep num={1} icon="◈" title="Microneedle patch on your calf" body="100 solid gold-coated stainless steel needles — 370 µm long and 10–30 µm wide, thinner than a human hair. Placed on the medial calf, directly above the soleal vein where DVT most commonly originates. You feel mild pressure, nothing more." tag="HARDWARE"/>
              <SciStep num={2} icon="◈" title="ISF extraction — no blood needed" body="The needles reach interstitial fluid (ISF) — the fluid between your cells, just beneath the skin surface. ISF carries the same clotting proteins as blood, accessible without any vein puncture. A reading refreshes every 30 seconds." tag="NOVEL"/>
              <SciStep num={3} icon="◈" title="Nanophotonic biomarker detection" body="Each needle shaft carries a BIC-GMR (Bound-State-in-Continuum Guided-Mode Resonance) nanophotonic sensor. DNA aptamers on the surface bind specifically to F1+2 and TAT proteins. When they bind, the light resonance shifts — detected electrochemically. Sensitivity: 0.062 nM, which is 10× below the DVT danger threshold." tag="PATENTABLE"/>
              <SciStep num={4} icon="◈" title="Dual-Arm LSTM AI — your personal baseline" body="Two detection arms run in parallel. Arm A catches absolute threshold breaches. Arm B catches slow personal-trajectory rises — critical for anticoagulated patients (LMWH, DOACs) whose F1+2 is suppressed to 35–40% of normal. LSTM fusion adds +12% sensitivity over either arm alone." tag="AI"/>
              <SciStep num={5} icon="◈" title="Alert to phone and care team" body="When either arm triggers, the patch transmits via BLE 5.2 to your phone and simultaneously sends an FHIR R4 alert to Dr. Chen's EHR — including your full biomarker trend, not just a binary alarm. Mean latency: 45 ms." tag="REAL-TIME" last/>
            </div>

            <div style={{background:`linear-gradient(145deg,${C.blackMid},${C.blackSoft})`,borderRadius:16,padding:"20px",marginBottom:14,border:`1px solid ${C.cyan}22`}}>
              <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:16}}>Technical Specifications</div>
              {[["Needles","100 × SS316L, Au-coated, 370 µm"],["Detection LOD","0.062 nM (F1+2, TAT, D-dimer)"],["Sensor type","BIC-GMR nanophotonic aptasensor"],["AI model","Dual-arm LSTM, 45ms inference"],["Battery life","128h mean (72h required)"],["Connectivity","BLE 5.2 + FHIR R4 EHR output"],["Wear duration","72 hours continuous"],["Biomarkers","F1+2, TAT, D-dimer (slope only)"]].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #ffffff08"}}>
                  <span style={{fontSize:11,color:C.whiteMuted}}>{k}</span>
                  <span style={{fontSize:11,color:C.white,fontFamily:"'Orbitron',monospace",textAlign:"right",maxWidth:"55%"}}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`}}>
              <div style={{fontSize:12,fontWeight:700,color:C.white,marginBottom:14,letterSpacing:1}}>WHY F1+2 AND TAT SPECIFICALLY?</div>
              {[
                {marker:"F1+2",why:"Released the moment prothrombin converts to thrombin — the very first step in clot formation. Rises 2+ hours before any clot is mechanically detectable by ultrasound.",timing:"EARLIEST SIGNAL",color:C.cyan},
                {marker:"TAT Complex",why:"Confirms active thrombin generation. Together with F1+2, it creates a two-biomarker confirmation that dramatically reduces false positives vs. single-marker detection.",timing:"CONFIRMATION",color:C.gold},
                {marker:"D-dimer",why:"Used as trajectory-slope only — not a primary alert. At ISF concentrations, D-dimer alone produces too many false positives post-surgery. Arteria uses it to support the trend analysis.",timing:"SUPPORTING ONLY",color:C.green},
              ].map(b=>(
                <div key={b.marker} style={{borderLeft:`2px solid ${b.color}`,paddingLeft:12,marginBottom:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:12,fontWeight:700,color:C.white,fontFamily:"'Orbitron',sans-serif",letterSpacing:1}}>{b.marker}</span>
                    <span style={{fontSize:9,fontWeight:700,background:`${b.color}18`,color:b.color,padding:"2px 7px",borderRadius:2,border:`1px solid ${b.color}33`}}>{b.timing}</span>
                  </div>
                  <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.7}}>{b.why}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode==="patient"&&tab==="sos"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:`linear-gradient(145deg,${C.red},#8B0020)`,borderRadius:16,padding:"26px 20px",marginBottom:14,textAlign:"center",boxShadow:`0 12px 40px ${C.red}33`}}>
              <div style={{fontSize:42,marginBottom:8,color:C.white}}>⚠</div>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:18,fontWeight:700,color:C.white,marginBottom:8,letterSpacing:2}}>ALERT MY CARE TEAM</div>
              <div style={{fontSize:11,color:"#ffffff99",marginBottom:20,lineHeight:1.7}}>Sends Dr. Chen, the nursing station, and your emergency contacts Maria's live biomarker data and location instantly.</div>
              <button style={{background:C.white,border:"none",borderRadius:8,padding:"15px 40px",color:C.red,fontSize:14,fontWeight:800,cursor:"pointer",fontFamily:"'Orbitron',sans-serif",boxShadow:"0 4px 20px #00000033",letterSpacing:1}}>SEND ALERT</button>
            </div>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:12,fontWeight:700,color:C.white,marginBottom:6,letterSpacing:1}}>KNOW THESE SIGNS</div>
              <div style={{fontSize:11,color:C.whiteMuted,marginBottom:14,lineHeight:1.6}}>Arteria catches DVT before these appear — but if you feel any of these, act immediately.</div>
              {[{s:"Leg swelling, especially in one leg",icon:"◈",severe:false},{s:"Pain or tenderness in your calf",icon:"◈",severe:false},{s:"Sudden shortness of breath",icon:"◈",severe:true},{s:"Sharp chest pain when breathing",icon:"◈",severe:true},{s:"Rapid heartbeat with dizziness",icon:"◈",severe:true}].map(s=>(
                <div key={s.s} style={{display:"flex",gap:12,padding:"11px 0",borderBottom:`1px solid ${C.blackLight}`,alignItems:"center"}}>
                  <span style={{fontSize:16,color:C.cyan}}>{s.icon}</span>
                  <div style={{flex:1,fontSize:11,color:C.white}}>{s.s}</div>
                  {s.severe&&<span style={{fontSize:9,fontWeight:700,letterSpacing:1,background:C.redSoft,color:C.red,padding:"2px 7px",borderRadius:2,border:`1px solid ${C.red}33`,flexShrink:0}}>CALL 911</span>}
                </div>
              ))}
            </div>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`}}>
              <div style={{fontSize:12,fontWeight:700,color:C.white,marginBottom:14,letterSpacing:1}}>MARIA'S CARE CIRCLE</div>
              {[{name:"Dr. Sarah Chen",role:"Surgeon — Primary",icon:"◈",badge:"Auto-notified"},{name:"Room 412 Station",role:"Nursing Team",icon:"◈",badge:""},{name:"Mom",role:"Emergency Contact",icon:"◉",badge:"Always notified"}].map(c=>(
                <div key={c.name} style={{display:"flex",gap:12,padding:"12px 0",borderBottom:`1px solid ${C.blackLight}`,alignItems:"center"}}>
                  <span style={{fontSize:20,color:C.cyan,flexShrink:0}}>{c.icon}</span>
                  <div style={{flex:1}}><div style={{fontSize:12,fontWeight:600,color:C.white}}>{c.name}</div><div style={{fontSize:10,color:C.whiteMuted,marginTop:1}}>{c.role}</div>{c.badge&&<div style={{marginTop:4,display:"inline-block",fontSize:9,fontWeight:700,letterSpacing:1,background:C.greenSoft,color:C.green,padding:"2px 7px",borderRadius:2,border:`1px solid ${C.green}33`}}>{c.badge}</div>}</div>
                  <button style={{background:C.blackSoft,border:`1px solid ${C.cyan}44`,borderRadius:6,padding:"7px 12px",color:C.cyan,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"'Orbitron',sans-serif",flexShrink:0,letterSpacing:1}}>📞 CALL</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode==="doctor"&&tab==="overview"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14,display:"flex",gap:20,alignItems:"center"}}>
              <ScoreRing score={values.score}/>
              <div style={{flex:1}}>
                <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>Patient</div>
                <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:18,fontWeight:700,color:C.white}}>MARIA SANTOS</div>
                <div style={{fontSize:11,color:C.whiteMuted,marginTop:3}}>Post-TKR · Day 2 · LMWH (enoxaparin)</div>
                <div style={{marginTop:10,display:"flex",gap:8,flexWrap:"wrap"}}>
                  <span style={{fontSize:10,fontWeight:700,background:C.greenSoft,color:C.green,padding:"3px 9px",borderRadius:20,border:`1px solid ${C.green}44`,letterSpacing:1}}>PATCH ACTIVE</span>
                  <span style={{fontSize:10,fontWeight:700,background:C.cyanSoft,color:C.cyan,padding:"3px 9px",borderRadius:20,border:`1px solid ${C.cyan}44`,letterSpacing:1}}>LSTM RUNNING</span>
                </div>
              </div>
            </div>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:18}}>Live Biomarkers</div>
              <BioBar dark label="F1+2" value={values.f12} threshold={0.72} max={1.2} unit="nM" note="ISF-calibrated · MW ratio 0.357"/>
              <BioBar dark label="TAT Complex" value={values.tat} threshold={2.1} max={3.5} unit="nM" note="ISF-calibrated · MW ratio 0.204"/>
              <div style={{height:54,marginTop:8}}><div style={{fontSize:10,color:C.whiteMuted,marginBottom:4}}>F1+2 — 30-reading trend</div><Sparkline data={history.map(h=>h.f12)} color={C.cyan} h={40}/></div>
            </div>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:10,color:C.whiteMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Event Log</div>
              {[...log].reverse().slice(0,5).map(l=><LogItem key={l.id} item={l} dark/>)}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[{label:"Needles Active",val:"98/100",sub:"2 broken, biocompatible"},{label:"Battery",val:"61%",sub:"~47h remaining"},{label:"Total Readings",val:"1,680",sub:"since activation"},{label:"ISF Flow",val:"0.8 nL/min",sub:"within spec"}].map(c=>(
                <div key={c.label} style={{background:C.blackMid,borderRadius:12,padding:"16px",border:`1px solid ${C.blackLight}`,textAlign:"center"}}>
                  <div style={{fontFamily:"'Orbitron',monospace",fontSize:18,fontWeight:700,color:C.cyan}}>{c.val}</div>
                  <div style={{fontSize:11,fontWeight:600,color:C.white,marginTop:4}}>{c.label}</div>
                  <div style={{fontSize:10,color:C.whiteMuted,marginTop:2}}>{c.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode==="doctor"&&tab==="ai"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:C.blackMid,borderRadius:16,padding:"22px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:15,fontWeight:700,color:C.white,marginBottom:4,letterSpacing:1}}>DUAL-ARM LSTM CLASSIFIER</div>
              <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.7,marginBottom:20}}>Two independent detection mechanisms run in parallel. LSTM multi-channel fusion is applied post-arm for a +12% sensitivity gain over either arm alone.</div>

              <div style={{background:C.blackSoft,borderRadius:10,padding:"16px",border:`1px solid ${C.cyan}22`,marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.cyan}}>ARM A — ABSOLUTE SNAPSHOT</div>
                  <span style={{fontSize:9,fontWeight:700,background:`${C.red}22`,color:C.red,padding:"2px 8px",borderRadius:2,letterSpacing:1}}>FAST DETECTION</span>
                </div>
                <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.7,marginBottom:12}}>Both F1+2 AND TAT must simultaneously exceed ISF-calibrated MW-specific thresholds. Catches high-burden, low-anticoagulation DVTs within 1–2 readings.</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  <div style={{background:C.blackMid,borderRadius:6,padding:"10px"}}><div style={{fontSize:9,color:C.whiteMuted}}>F1+2 ISF threshold</div><div style={{fontSize:14,fontWeight:700,color:C.white,fontFamily:"'Orbitron',monospace",marginTop:3}}>≥ 0.72 nM</div><div style={{fontSize:9,color:C.whiteMuted,marginTop:2}}>plasma eq. 1.8 nM · MW ratio 0.357</div></div>
                  <div style={{background:C.blackMid,borderRadius:6,padding:"10px"}}><div style={{fontSize:9,color:C.whiteMuted}}>TAT ISF threshold</div><div style={{fontSize:14,fontWeight:700,color:C.white,fontFamily:"'Orbitron',monospace",marginTop:3}}>≥ 2.10 nM</div><div style={{fontSize:9,color:C.whiteMuted,marginTop:2}}>plasma eq. 10.3 nM · MW ratio 0.204</div></div>
                </div>
              </div>

              <div style={{background:C.blackSoft,borderRadius:10,padding:"16px",border:`1px solid #A78BFA22`,marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#A78BFA"}}>ARM B — PERSONAL TRAJECTORY</div>
                  <span style={{fontSize:9,fontWeight:700,background:"#A78BFA22",color:"#A78BFA",padding:"2px 8px",borderRadius:2,letterSpacing:1}}>ANTICOAG SAFE</span>
                </div>
                <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.7,marginBottom:12}}>≥ 2 of 3 channels must show significant rise vs. patient's personal 2-hour baseline. Maria is on LMWH — F1+2 is suppressed to ~35% of unmedicated level. Arm B catches this; Arm A would miss it.</div>
                <div style={{background:C.blackMid,borderRadius:6,padding:"12px"}}>
                  <div style={{fontSize:9,color:C.whiteMuted,marginBottom:6,letterSpacing:1}}>ARM B SENSITIVITY BY DRUG CLASS</div>
                  {[{drug:"LMWH (enoxaparin) · 50% of TKR",s:"99.8%"},{drug:"DOAC (rivaroxaban/apixaban) · 38%",s:"99.7%"},{drug:"Aspirin · 10%",s:"100%"}].map(d=>(
                    <div key={d.drug} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.blackLight}`}}>
                      <span style={{fontSize:10,color:C.white}}>{d.drug}</span>
                      <span style={{fontSize:10,fontWeight:700,color:C.green,fontFamily:"'Orbitron',monospace"}}>{d.s}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{background:C.blackSoft,borderRadius:10,padding:"16px",border:`1px solid ${C.gold}22`}}>
                <div style={{fontSize:12,fontWeight:700,color:C.gold,marginBottom:8}}>LSTM MULTI-CHANNEL FUSION</div>
                <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.7,marginBottom:12}}>Applied post-arm. Captures complex multi-biomarker trajectory patterns neither arm detects alone. +12% sensitivity gain.</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {[{label:"Effective Sensitivity",val:"70.2%",note:"at 15% DVT prevalence"},{label:"Effective Specificity",val:"87.8%",note:"at 15% DVT prevalence"},{label:"Inputs",val:"F1+2, TAT, D-dimer",note:"30-reading window"},{label:"Inference time",val:"45 ms",note:"on-patch edge compute"}].map(s=>(
                    <div key={s.label} style={{background:C.blackMid,borderRadius:6,padding:"10px"}}><div style={{fontSize:9,color:C.whiteMuted}}>{s.label}</div><div style={{fontSize:12,fontWeight:700,color:C.white,fontFamily:"'Orbitron',monospace",marginTop:3}}>{s.val}</div><div style={{fontSize:9,color:C.whiteMuted,marginTop:2}}>{s.note}</div></div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`}}>
              <div style={{fontSize:12,fontWeight:700,color:C.white,marginBottom:14,letterSpacing:1}}>WHY LSTM OUTPERFORMS THRESHOLD DETECTION</div>
              {[{p:"Single-threshold alarm",i:"Fails for 88% of anticoagulated patients (F1+2 suppressed by LMWH/DOAC)",fix:false},{p:"Population-average baseline",i:"Every patient's clotting profile differs post-surgery. Generic thresholds = high false-positive rate.",fix:false},{p:"Dual-arm + LSTM (Arteria)",i:"Learns each patient's baseline, watches trajectory, and fuses signals. Works regardless of anticoagulation status.",fix:true}].map(r=>(
                <div key={r.p} style={{display:"flex",gap:12,padding:"12px 0",borderBottom:`1px solid ${C.blackLight}`,alignItems:"flex-start"}}>
                  <span style={{fontSize:16,flexShrink:0,marginTop:1,color:r.fix?C.green:C.red}}>{r.fix?"✓":"✗"}</span>
                  <div><div style={{fontSize:11,fontWeight:700,color:r.fix?C.green:C.red}}>{r.p}</div><div style={{fontSize:11,color:C.whiteMuted,marginTop:3,lineHeight:1.6}}>{r.i}</div></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode==="doctor"&&tab==="research"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Market Validation</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[{n:"900K",l:"Annual DVT cases (US)",s:"CDC, 2023"},{n:"$7.5B",l:"DVT monitoring market by 2028",s:"Grand View Research"},{n:"60%",l:"DVT risk post-TKR without prophylaxis",s:"NEJM meta-analysis"},{n:"2.3M",l:"TKR surgeries annually (US)",s:"AAOS, 2022"}].map(s=>(
                  <div key={s.l} style={{background:C.blackSoft,borderRadius:10,padding:"14px",border:`1px solid ${C.blackLight}`,textAlign:"center"}}>
                    <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:22,fontWeight:800,color:C.gold,lineHeight:1}}>{s.n}</div>
                    <div style={{fontSize:10,fontWeight:600,color:C.white,marginTop:6,lineHeight:1.4}}>{s.l}</div>
                    <div style={{fontSize:9,color:C.whiteMuted,marginTop:4}}>{s.s}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:10,color:C.whiteMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Why Current Solutions Fail</div>
              {[{method:"Duplex Ultrasound",problem:"Episodic — once daily max. DVT can fully form in 6–8 hours between scans.",cost:"$300–600/scan"},{method:"D-dimer Blood Test",problem:"High false-positive rate post-surgery. Inflammation independently elevates D-dimer.",cost:"$50–150/test"},{method:"Clinical Assessment",problem:"Relies on visible symptoms — by which point DVT is already established.",cost:"No cost, too late"},{method:"Arteria",problem:"Continuous molecular monitoring. 2+ hours ahead of ultrasound. Validated for anticoagulated patients.",cost:"One patch, 72h"}].map((s,i)=>(
                <div key={s.method} style={{padding:"14px 0",borderBottom:i<3?`1px solid ${C.blackLight}`:"none"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:12,fontWeight:700,color:i===3?C.green:C.white}}>{s.method}</span><span style={{fontSize:10,color:i===3?C.green:C.whiteMuted,fontFamily:"'Orbitron',monospace"}}>{s.cost}</span></div>
                  <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.65}}>{s.problem}</div>
                </div>
              ))}
            </div>

            <div style={{marginBottom:14}}>
              <div style={{fontSize:10,color:C.whiteMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>User Research — Interviews Conducted</div>
              <Quote text="I had no idea a clot was forming. I felt fine when I was discharged. If something had been watching my blood the whole time, we would have caught it sooner." name="Post-TKR Patient, Phoenix AZ" role="Interviewed during market research · confirmed DVT diagnosis 48h post-discharge"/>
              <Quote text="We check vitals every 4 hours and order ultrasound if symptoms appear. By then we're in crisis mode. Continuous molecular data would completely change how we manage these patients." name="Orthopedic Nurse Practitioner" role="Interviewed at Banner Health, Phoenix · 11 years post-surgical care experience"/>
              <Quote text="The LMWH patients worry me most. Their markers are suppressed by design, but they can still clot. A trajectory-based system is exactly what we need." name="Hematologist, Academic Medical Center" role="Consulted on biomarker calibration · reviewed Arteria simulation data"/>
            </div>

            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`}}>
              <div style={{fontSize:10,color:C.whiteMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Regulatory & Clinical Path</div>
              {[{phase:"De Novo FDA Application",status:"Planned",note:"No substantial equivalent — novel device class. Precedent: Dexcom G7 CGM pathway."},{phase:"Pivotal Clinical Study",status:"Design Phase",note:"800–1,200 patients. Post-TKR cohort. 15% real-world DVT prevalence. Power: 80% sensitivity at 95% CI."},{phase:"ISO 10993 Biocompatibility",status:"Compliant",note:"SS316L + Au materials. Fractured needle fragments resorb via phagocytosis in 4–12 weeks."}].map(r=>(
                <div key={r.phase} style={{padding:"12px 0",borderBottom:`1px solid ${C.blackLight}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{fontSize:12,fontWeight:700,color:C.white}}>{r.phase}</span><span style={{fontSize:9,fontWeight:700,background:r.status==="Compliant"?C.greenSoft:r.status==="Planned"?C.goldSoft:C.cyanSoft,color:r.status==="Compliant"?C.green:r.status==="Planned"?C.gold:C.cyan,padding:"2px 8px",borderRadius:2,letterSpacing:1}}>{r.status.toUpperCase()}</span></div>
                  <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.65}}>{r.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode==="doctor"&&tab==="team"&&(
          <div style={{animation:"slideup 0.4s ease",padding:"18px"}}>
            <div style={{background:C.blackMid,borderRadius:16,padding:"22px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:16,fontWeight:700,color:C.white,marginBottom:4,letterSpacing:1}}>BUILT BY STUDENTS.</div>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:16,fontWeight:700,color:C.red,marginBottom:16,letterSpacing:1}}>FOR EVERY PATIENT WHO DIDN'T GET A WARNING.</div>
              <div style={{fontSize:12,color:C.whiteMuted,lineHeight:1.8}}>DVT is one of the most preventable post-surgical complications — and one of the least monitored. We built Arteria because the gap between what's possible and what's practiced is costing lives.</div>
            </div>
            <div style={{background:C.blackMid,borderRadius:16,padding:"20px",border:`1px solid ${C.blackLight}`,marginBottom:14}}>
              <div style={{fontSize:10,color:C.cyan,letterSpacing:2,textTransform:"uppercase",marginBottom:16}}>Advisors & Consultants</div>
              {[{name:"Hematology Consultation",role:"Biomarker threshold calibration, anticoagulant sensitivity analysis"},{name:"Orthopedic Nursing",role:"Post-surgical workflow validation, patient experience interviews"},{name:"Nanophotonics Literature",role:"BIC-GMR sensor design based on published RTMD methodology"},{name:"FDA Guidance",role:"De Novo pathway analysis, predicate device review"}].map(a=>(
                <div key={a.name} style={{display:"flex",gap:14,padding:"12px 0",borderBottom:`1px solid ${C.blackLight}`,alignItems:"flex-start"}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:C.cyan,flexShrink:0,marginTop:4,boxShadow:`0 0 8px ${C.cyan}`}}/>
                  <div><div style={{fontSize:12,fontWeight:600,color:C.white}}>{a.name}</div><div style={{fontSize:11,color:C.whiteMuted,marginTop:3,lineHeight:1.6}}>{a.role}</div></div>
                </div>
              ))}
            </div>
            <div style={{background:`linear-gradient(145deg,${C.blackMid},${C.blackSoft})`,borderRadius:16,padding:"22px",border:`1px solid ${C.red}22`,textAlign:"center"}}>
              <div style={{fontSize:32,marginBottom:12,color:C.red}}>◈</div>
              <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:16,fontWeight:700,color:C.white,marginBottom:10,lineHeight:1.5}}>Our goal isn't to build a device. It's to make sure no patient leaves the hospital with an undetected clot.</div>
              <div style={{fontSize:11,color:C.whiteMuted,lineHeight:1.7}}>Arteria is designed to become standard of care for all high-risk post-surgical patients — not a premium add-on, but a default.</div>
            </div>
          </div>
        )}

      </div>

      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:420,background:C.blackSoft,borderTop:`1px solid ${C.blackLight}`,display:"flex",padding:"10px 8px 22px",boxShadow:"0 -4px 30px #000000",transition:"background 0.4s"}}>
        {TABS.map(t=>{
          const active=tab===t.id;
          const ac=C.cyan;
          const ic=C.whiteMuted;
          return(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,background:"none",border:"none",cursor:"pointer",padding:"6px 4px",display:"flex",flexDirection:"column",alignItems:"center",gap:4,fontFamily:"'Orbitron',sans-serif"}}>
              <span style={{fontSize:18,color:active?C.cyan:C.whiteMuted,filter:active?"none":"grayscale(1) opacity(0.5)"}}>{t.icon}</span>
              <span style={{fontSize:9,fontWeight:active?700:400,color:active?ac:ic,letterSpacing:1}}>{t.label.toUpperCase()}</span>
              {active&&<div style={{width:20,height:2,background:ac,borderRadius:1,boxShadow:`0 0 10px ${ac}`}}/>}
            </button>
          );
        })}
      </div>
    </div>
    </>
  );
}
