const $ = id => document.getElementById(id);
const commonLayout = {margin:{l:48,r:18,t:18,b:48},paper_bgcolor:"white",plot_bgcolor:"white",
  font:{family:"Inter, Segoe UI, Arial",color:"#53647a",size:11},autosize:true,
  xaxis:{gridcolor:"#edf1f5",zerolinecolor:"#edf1f5"},yaxis:{gridcolor:"#edf1f5",zerolinecolor:"#edf1f5"}};
const config = {responsive:true,displaylogo:false};
function draw(id,data,layout={}){Plotly.react(id,data,{...commonLayout,...layout},config);}
function fillSelect(id, values){const s=$(id);const old=s.value;s.innerHTML='<option value="All">All</option>'+values.map(v=>`<option value="${String(v).replaceAll('"','&quot;')}">${v}</option>`).join("");if([...s.options].some(o=>o.value===old))s.value=old;}
async function update(){
 const params=new URLSearchParams({country:$("country").value,region:$("region").value,year:$("year").value,tool:$("tool").value,policy:$("policy").value});
 const res=await fetch("/api/dashboard?"+params.toString());const d=await res.json();
 if(!window.filtersLoaded){fillSelect("country",d.filters.countries);fillSelect("region",d.filters.regions);fillSelect("year",d.filters.years);fillSelect("tool",d.filters.tools);fillSelect("policy",d.filters.policies);window.filtersLoaded=true;}
 const k=d.kpis;
 $("k-countries").textContent=k.countries;$("k-regions").textContent=k.regions;
 $("k-student").textContent=k.student.toFixed(2)+"%";$("k-teacher").textContent=k.teacher.toFixed(2)+"%";
 $("k-school").textContent=k.school.toFixed(2)+"%";$("k-daily").textContent=k.daily.toFixed(2);
 $("record-count").textContent=k.records.toLocaleString()+" records in current view";
 const c=d.charts;
 draw("map",[{type:"choropleth",locationmode:"country names",locations:c.map.map(x=>x.country),z:c.map.map(x=>x.schools_ai_adoption_pct),text:c.map.map(x=>x.country),colorscale:"Teal",colorbar:{title:"Adoption %"}}],{geo:{showframe:false,showcoastlines:true,projection:{type:"natural earth"}},margin:{l:0,r:0,t:0,b:0}});
 draw("daily",[{type:"bar",orientation:"h",x:c.daily.map(x=>x.daily),y:c.daily.map(x=>x.country),marker:{color:"#2463a6"},hovertemplate:"%{y}<br>%{x:.1f} minutes<extra></extra>"}],{margin:{l:115,r:20,t:15,b:40},xaxis:{title:"Average minutes/day",gridcolor:"#edf1f5"},yaxis:{autorange:"reversed"}});
 draw("student_teacher",[{type:"bar",name:"Students",x:c.student_teacher.map(x=>x.country),y:c.student_teacher.map(x=>x.student),marker:{color:"#2463a6"}},{type:"bar",name:"Teachers",x:c.student_teacher.map(x=>x.country),y:c.student_teacher.map(x=>x.teacher),marker:{color:"#1a9a91"}}],{barmode:"group",yaxis:{title:"Usage (%)"},xaxis:{tickangle:-25}});
 draw("timeline",[{type:"scatter",mode:"lines+markers",name:"Students",x:c.timeline.map(x=>x.date),y:c.timeline.map(x=>x.student),line:{color:"#2463a6",width:3}},{type:"scatter",mode:"lines+markers",name:"Teachers",x:c.timeline.map(x=>x.date),y:c.timeline.map(x=>x.teacher),line:{color:"#1a9a91",width:3}}],{yaxis:{title:"Usage (%)"},xaxis:{title:"Month",tickangle:-35}});
 draw("tools",[{type:"bar",orientation:"h",x:c.tools.map(x=>x.records),y:c.tools.map(x=>x.tool),marker:{color:"#1a9a91"}}],{margin:{l:125,r:20,t:15,b:40},xaxis:{title:"Number of records"},yaxis:{autorange:"reversed"}});
 draw("urban_rural",[{type:"bar",name:"Urban",x:c.urban_rural.map(x=>x.country),y:c.urban_rural.map(x=>x.urban),marker:{color:"#2463a6"}},{type:"bar",name:"Rural",x:c.urban_rural.map(x=>x.country),y:c.urban_rural.map(x=>x.rural),marker:{color:"#e2a84a"}}],{barmode:"group",yaxis:{title:"Usage (%)"},xaxis:{tickangle:-25}});
 draw("region_year",[{type:"heatmap",x:c.region_year.years,y:c.region_year.regions,z:c.region_year.values,colorscale:"Teal",colorbar:{title:"Adoption %"},hovertemplate:"%{y}<br>%{x}: %{z:.1f}%<extra></extra>"}],{margin:{l:110,r:15,t:15,b:45}});
 draw("adoption",[{type:"pie",labels:c.adoption.map(x=>x.level),values:c.adoption.map(x=>x.records),hole:.55,marker:{colors:["#8fb7d8","#2a8f9d","#1d526f"]},textinfo:"label+percent"}],{showlegend:true,margin:{l:15,r:15,t:15,b:15}});
 draw("gender_gap",[{type:"bar",orientation:"h",x:c.gender_gap.map(x=>x.gender_gap),y:c.gender_gap.map(x=>x.country),marker:{color:"#8b79b8"}}],{margin:{l:115,r:20,t:15,b:40},xaxis:{title:"Average gender gap (%)"},yaxis:{autorange:"reversed"}});
}
["country","region","year","tool","policy"].forEach(id=>$(id).addEventListener("change",update));
$("reset").addEventListener("click",()=>{["country","region","year","tool","policy"].forEach(id=>$(id).value="All");update();});
update().catch(err=>{console.error(err);$("record-count").textContent="Could not load dashboard data. Check that the Flask server is running.";});
