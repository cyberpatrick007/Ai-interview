const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let stream=null,rec=null,chunks=[],recognition=null,questions=[],answers=[],qi=0,seconds=120,interval=null;
const session=(()=>{try{return JSON.parse(localStorage.getItem("ia-session-v2")||"null")}catch{return null}})();
if(session)document.addEventListener("DOMContentLoaded",()=>{const h=$("#hello"),a=$("#nameBtn");if(h)h.textContent=`Welcome, ${session.name||"learner"}.`;if(a){a.textContent=(session.name||"L").charAt(0).toUpperCase();a.onclick=()=>{if(confirm("Sign out of this browser?")){localStorage.removeItem("ia-session-v2");location.href="auth.html"}}}});


const questionBank={
HR:[
["HR","Tell me about yourself.","Keep it to 60–90 seconds and connect your background to the role."],
["HR","Why are you interested in this position?","Connect your interests and skills to the role."],
["BEHAVIORAL","Tell me about a time you made a mistake.","Show ownership, learning and what changed afterward."],
["HR","Why should we consider you for this role?","Match your strongest skills to the job requirements."],
["BEHAVIORAL","Where do you want to grow professionally?","Show a realistic learning direction."]
],
Behavioral:[
["BEHAVIORAL","Tell me about a difficult problem you solved.","Use STAR: Situation, Task, Action, Result."],
["BEHAVIORAL","Tell me about a disagreement with a teammate.","Explain the context, your response and outcome."],
["BEHAVIORAL","Describe a time you worked under pressure.","Explain how you prioritized and communicated."],
["BEHAVIORAL","Tell me about a failure and what you learned.","Focus on responsibility and improvement."],
["BEHAVIORAL","Tell me about an achievement you are proud of.","Give evidence and a clear result."]
],
Technical:[
["TECHNICAL","How would you approach a difficult technical problem?","Clarify the problem, investigate, act, validate."],
["TECHNICAL","What core skills should a professional in this role have?","Name skills and support them with practical examples."],
["TECHNICAL","Explain a technical concept to a non-technical person.","Use a simple analogy and avoid unnecessary jargon."],
["TECHNICAL","How do you troubleshoot when your first solution fails?","Describe an evidence-based troubleshooting process."],
["TECHNICAL","How do you keep your technical knowledge current?","Mention a repeatable learning habit and practical application."]
],
Mixed:[
["HR","Tell me about yourself.","Keep it concise and relevant to the selected role."],
["BEHAVIORAL","Tell me about a difficult problem you solved.","Use Situation, Task, Action, Result."],
["TECHNICAL","What important skills should a professional in this role demonstrate?","Explain each skill with a practical example."],
["BEHAVIORAL","Tell me about a time you made a mistake.","Show ownership, learning and changed behavior."],
["HR","Why should we consider you for this position?","Match your strengths to the employer's needs."]
]};

function show(id){$$(".view").forEach(v=>v.classList.toggle("active",v.id===id));$$(".navbtn[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===id));scrollTo({top:0,behavior:"smooth"});}
$$(".navbtn[data-view]").forEach(b=>b.onclick=()=>show(b.dataset.view));
$$("[data-jump]").forEach(b=>b.onclick=e=>{e.preventDefault();show(b.dataset.jump)});
$("#theme").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("ia-theme",document.body.classList.contains("dark")?"dark":"light")};
if(localStorage.getItem("ia-theme")==="dark")document.body.classList.add("dark");

function history(){try{return JSON.parse(localStorage.getItem("ia-history")||"[]")}catch{return[]}}
function saveHistory(x){const h=history();h.unshift(x);localStorage.setItem("ia-history",JSON.stringify(h.slice(0,30)));renderHistory();updateDash()}
function updateDash(){const h=history();$("#sessions").textContent=h.length;if(h.length){const avg=Math.round(h.reduce((a,x)=>a+x.score,0)/h.length);$("#readiness").textContent=avg+"%";$("#readinessText").textContent=avg>=80?"Your practice is trending strongly.":"Keep practicing deliberately — your score is a baseline, not a judgment.";const cats={};h.forEach(x=>Object.entries(x.categories).forEach(([k,v])=>(cats[k]??=[]).push(v)));const av=Object.entries(cats).map(([k,v])=>[k,Math.round(v.reduce((a,b)=>a+b,0)/v.length)]).sort((a,b)=>b[1]-a[1]);$("#strong").textContent=av[0]?.[0]||"—";$("#focus").textContent=av.at(-1)?.[0]||"Answer structure"}}
function renderHistory(){const h=history();$("#history").innerHTML=h.length?h.map(x=>`<div class="historyrow"><div><b>${esc(x.role)}</b><span>${esc(x.type)} · ${new Date(x.date).toLocaleString()}</span></div><strong>${x.score}%</strong></div>`).join(""):`<div class="empty">No sessions yet. Start your first interview.</div>`}
updateDash();renderHistory();

$("#start").onclick=async()=>{
 try{stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});$("#video").srcObject=stream;$("#setup").classList.add("hidden");$("#room").classList.remove("hidden");buildQuestions();renderQuestion()}
 catch(e){alert("Camera/microphone access needs HTTPS or localhost. Please allow the browser permission and try again.")}
};
function buildQuestions(){const type=$("#type").value;const key=type==="Mixed HR + Behavioral"?"Mixed":type;questions=(questionBank[key]||questionBank.Mixed).map(x=>[...x]);answers=[];qi=0}
function renderQuestion(){const q=questions[qi];$("#counter").textContent=`Question ${qi+1} / ${questions.length}`;$("#kind").textContent=q[0];$("#qtext").textContent=q[1];$("#hint").textContent=q[2];$("#answer").value="";$("#status").textContent="Ready";resetTimer()}
function resetTimer(){clearInterval(interval);seconds=120;tick();interval=setInterval(()=>{seconds--;tick();if(seconds<=0)submit()},1000)}
function tick(){const m=String(Math.floor(seconds/60)).padStart(2,"0"),s=String(seconds%60).padStart(2,"0");$("#timer").textContent=`${m}:${s}`}
$("#voice").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return alert("Speech recognition is not supported in this browser. Type your transcript instead.");if(recognition){recognition.stop();recognition=null;$("#status").textContent="Ready";return}recognition=new SR();recognition.continuous=true;recognition.interimResults=true;recognition.lang="en-US";recognition.onstart=()=>$("#status").textContent="Listening…";recognition.onresult=e=>{let t="";for(let i=e.resultIndex;i<e.results.length;i++)t+=e.results[i][0].transcript;$("#answer").value=t};recognition.onend=()=>{recognition=null;$("#status").textContent="Ready"};recognition.start()};
$("#record").onclick=()=>{if(!stream)return;if(rec?.state==="recording"){rec.stop();$("#record").textContent="● Record";return}chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);rec.onstop=()=>$("#status").textContent="Local recording discarded when session ends.";rec.start();$("#record").textContent="■ Stop";$("#status").textContent="Recording locally…"};
$("#next").onclick=submit;
function submit(){if(rec?.state==="recording")rec.stop();if(recognition)recognition.stop();clearInterval(interval);answers.push({q:questions[qi][1],a:$("#answer").value.trim()});if(qi<questions.length-1){qi++;renderQuestion()}else finish()}
function finish(){if(stream)stream.getTracks().forEach(t=>t.stop());$("#room").classList.add("hidden");$("#results").classList.remove("hidden");const r=evaluate();renderResult(r);saveHistory({date:Date.now(),role:$("#role").value,type:$("#type").value,score:r.score,categories:r.categories})}
function evaluate(){const text=answers.map(x=>x.a).join(" ");const words=text?text.split(/\s+/).length:0;const structure=/\b(star|situation|task|action|result|first|then|finally|because|therefore)\b/i.test(text);const example=/\b(for example|for instance|when i|i built|i solved|i worked|i created)\b/i.test(text);const result=/\b(result|improved|increased|reduced|learned|achieved|completed)\b/i.test(text);const relevance=text.toLowerCase().includes($("#role").value.split(" ")[0].toLowerCase());const communication=Math.min(96,Math.round(48+Math.min(words,180)/6));const structureScore=Math.min(96,Math.max(35,Math.round(55+(structure?18:0)+(result?8:0))));const specificity=Math.min(96,Math.round(48+(example?20:0)+(result?12:0)));const relevanceScore=Math.min(96,Math.round(58+(relevance?15:0)+(words>70?7:0)));const score=Math.round((communication+structureScore+specificity+relevanceScore)/4);return{score,categories:{Communication:communication,"Answer structure":structureScore,Specificity:specificity,Relevance:relevanceScore},feedback:answers.map((x,i)=>({q:x.q,good:x.a?"You gave a usable response to the question.":"You reached the question but left the answer empty.",improve:x.a?(structure?"Keep the structure and add one concrete outcome.":"Use STAR or a simple beginning → action → result structure."):"Give a direct response, even if you need to say what you would do next.",better:x.a?upgrade(x.a):"Start with the situation, explain your action, then finish with the result and lesson."}))}}
function upgrade(a){const clean=a.replace(/\s+/g," ").trim();return clean.length>190?clean.slice(0,190)+"… Then state the measurable result and what you learned.":clean+" Then add the result and one learning point."}
function renderResult(r){$("#score").textContent=r.score;$("#resultTitle").textContent=r.score>=80?"Strong practice session.":r.score>=65?"Good progress — keep sharpening it.":"Useful baseline — now we know what to improve.";$("#summary").textContent="Your result is a coaching signal, not a hiring decision. Focus your next practice on the lowest category.";$("#scores").innerHTML=Object.entries(r.categories).map(([k,v])=>`<div class="score"><small>${esc(k)}</small><b>${v}</b><i><span style="width:${v}%"></span></i></div>`).join("");$("#feedback").innerHTML=r.feedback.map((f,i)=>`<article><b>0${i+1}</b><div><strong>${esc(f.q)}</strong><p><em>What worked:</em> ${esc(f.good)}</p><p><em>Improve:</em> ${esc(f.improve)}</p><p><em>Better version:</em> ${esc(f.better)}</p></div></article>`).join("")}
$("#again").onclick=()=>{$("#results").classList.add("hidden");$("#setup").classList.remove("hidden")};
$("#exit").onclick=()=>{clearInterval(interval);if(stream)stream.getTracks().forEach(t=>t.stop());$("#room").classList.add("hidden");$("#setup").classList.remove("hidden")};

$("#assessmentForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=["q1","q2","q3","q4","q5"].map(k=>+f.get(k)),score=Math.round(v.reduce((a,b)=>a+b,0)/20*100),labels=["Answer structure","Technical explanation","Specific examples","Calm under uncertainty","Active listening"],weak=labels[v.indexOf(Math.min(...v))];$("#assessmentResult").classList.remove("hidden");$("#assessmentResult").innerHTML=`<span class="eyebrow">Coaching profile</span><h2>${score}/100</h2><p>Your next focus area is <b>${weak}</b>. Use one small practice goal per session.</p><div class="mini"><div><b>Plan</b><span>Pause 5–10 seconds before answering.</span></div><div><b>Explain</b><span>Give one specific example.</span></div><div><b>Close</b><span>Finish with result or learning.</span></div></div>`};

$("#clear").onclick=()=>{if(confirm("Clear all local interview history?")){localStorage.removeItem("ia-history");updateDash();renderHistory()}};
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}