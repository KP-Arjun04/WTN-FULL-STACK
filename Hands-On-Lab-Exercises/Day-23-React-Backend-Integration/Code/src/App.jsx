import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Routes, Route, Outlet, useParams } from 'react-router-dom';
import { calculate } from './calculator.js';
import { validateRegistration } from './validation.js';

const examples = [
  {studentId:1,studentName:'Maya',department:'Computing',marks:82,email:'maya@example.com'},
  {studentId:2,studentName:'Arun',department:'Design',marks:75,email:'arun@example.com'},
  {studentId:3,studentName:'Sara',department:'Computing',marks:91,email:'sara@example.com'},
  {studentId:4,studentName:'Dev',department:'Science',marks:64,email:'dev@example.com'},
  {studentId:5,studentName:'Neha',department:'Design',marks:43,email:'neha@example.com'}
];
const LabContext = createContext(null);
function Header() {
  const links=[['/','Home'],['/students','Students'],['/courses','Courses'],['/marks','Marks'],['/labs','Practice'],['/about','About']];
  return <><aside className="workspace-sidebar"><strong className="brand">Westbridge</strong><span className="nav-caption">Workspace</span>
    <nav>{links.map(([p,n])=><NavLink key={p} to={p} end>{n}</NavLink>)}</nav>
    <div className="sidebar-user"><span className="avatar">W</span><span>Lab workspace</span></div></aside>
    <div className="workspace-top"><strong>Westbridge Institute of Technology</strong><span>Student management</span></div></>;
}
function Footer() { return <footer>Full-stack practice • Student Management</footer>; }
export function StudentCard({student:s,basePath='/students'}) {
  return <article><h3>{s.studentName}</h3><p>Student {s.studentId} · {s.department}</p><p>Marks {s.marks}</p><Link to={basePath+'/'+s.studentId}>Details</Link></article>;
}
export function StudentList({students,basePath}) { return <div className="grid">{students.map(s=><StudentCard key={s.studentId} student={s} basePath={basePath}/>)}</div>; }
export function StudentDetails() {
  const {id}=useParams(); const {students}=useContext(LabContext);
  const s=students.find(x=>String(x.studentId)===id);
  return s ? <article><h2>{s.studentName}</h2><p>{s.email}</p><p>{s.department} · {s.marks}</p></article> : <p>Student not found.</p>;
}
function Welcome() { return <><h1>Welcome to Student Management</h1><p>Explore student records, forms and component exercises.</p><StudentList students={examples} basePath="/examples"/></>; }
function ExampleDetails() {
  const {id}=useParams();const s=examples.find(x=>String(x.studentId)===id);
  return s ? <article><h2>{s.studentName}</h2><p>{s.email}</p><p>{s.department} · {s.marks}</p></article> : <p>Example not found.</p>;
}
function withLogger(Component) {
  return function Logged(props) {
    useEffect(()=>{console.log('Mounted',Component.name); return ()=>console.log('Unmounted',Component.name);},[]);
    return <Component {...props}/>;
  };
}
function CourseList() {
  const [courses,setCourses]=useState([]),[name,setName]=useState(''),[message,setMessage]=useState('');
  async function load(){try{const r=await fetch('/api/courses');if(!r.ok)throw Error('Course API unavailable');setCourses(await r.json());setMessage('');}catch(e){setMessage(e.message);}}
  useEffect(()=>{load();},[]);
  async function add(e){e.preventDefault();try{const r=await fetch('/api/courses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});if(!r.ok)throw Error('Save failed');setName('');await load();}catch(e){setMessage(e.message);}}
  return <section><h2>Courses</h2><form onSubmit={add}><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Course name"/><button>Add course</button></form>
    <p>{message}</p><ul>{courses.map(c=><li key={c.id}>{c.name}</li>)}</ul></section>;
}
function MarksPage() {
  const [records,setRecords]=useState([]),[message,setMessage]=useState('');
  async function load(){try{const r=await fetch('/api/marks');if(!r.ok)throw Error('Marks API unavailable');setRecords(await r.json());}catch(e){setMessage(e.message);}}
  useEffect(()=>{load();},[]);
  async function save(e){e.preventDefault();const f=new FormData(e.currentTarget);
    try{const r=await fetch('/api/marks',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({studentId:Number(f.get('id')),marks:Number(f.get('marks'))})});
      if(!r.ok)throw Error('Save failed');setMessage('Saved');await load();
    }catch(err){setMessage(err.message);}
  }
  return <><h1>Marks management</h1><form onSubmit={save}><label>Student ID<input name="id" type="number" min="1" required/></label>
    <label>Marks<input name="marks" type="number" min="0" max="100" required/></label><button>Save</button></form>
    <p>{message}</p><ul>{records.map(r=><li key={r.studentId}>Student {r.studentId}: {r.marks}</li>)}</ul></>;
}
const LoggedStudents=withLogger(StudentList);
const LoggedCourses=withLogger(CourseList);
function RenderProps({children}) {
  const [count,setCount]=useState(0);
  return children({count,increment:()=>setCount(c=>c+1)});
}
function Practice() {
  const {topic}=useParams();
  const params=new URLSearchParams(window.location.search);
  const topics=[['calculator','Calculator'],['events','Events and refs'],['forms','Forms'],['composition','Composition']];
  const [count,setCount]=useState(0),[marks,setMarks]=useState('80,60'),[result,setResult]=useState(JSON.stringify(calculate(['80','60'])));
  const [query,setQuery]=useState(params.get('q')||''),[mode,setMode]=useState('controlled');
  const [form,setForm]=useState(params.has('sample')?{name:'Maya',roll:'12',email:'maya@example.com',department:'Computing',gender:'Female'}:{});
  const [submitted,setSubmitted]=useState(null),[error,setError]=useState('');
  const input=useRef(null), panel=useRef(null);
  useEffect(()=>{console.log('Practice mounted',panel.current); return ()=>console.log('Practice unmounted');},[]);
  useEffect(()=>{console.log('Search updated',query);},[query]);
  function submit(e) {
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget));
    const issue=validateRegistration(data);
    if (issue) {setError(issue);return;}
    setError(''); setSubmitted(data);
  }
  return <section ref={panel} className="practice"><h1>React practice</h1>
    <nav className="practice-nav">{topics.map(([key,label])=><NavLink key={key} to={'/labs/'+key}>{label}</NavLink>)}</nav>
    {(!topic||topic==='calculator')&&<article><h2>Counter and marks calculator</h2><button onClick={()=>setCount(count+1)}>Count {count}</button>
      <form onSubmit={e=>{e.preventDefault();try{setResult(JSON.stringify(calculate(marks.split(',').map(x=>x.trim()))));}catch(err){setResult(err.message);}}}>
        <label>Comma-separated marks <input value={marks} onChange={e=>setMarks(e.target.value)}/></label><button>Calculate</button>
      </form><output>{result}</output></article>}
    {(!topic||topic==='events')&&<article><h2>Search, refs and events</h2><input ref={input} placeholder="Search students" value={query} onChange={e=>setQuery(e.target.value)}/>
      <button onClick={()=>input.current.focus()}>Focus</button><button onClick={()=>setResult(input.current.value)}>Read input</button>
      <StudentList students={examples.filter(s=>s.studentName.toLowerCase().includes(query.toLowerCase()))} basePath="/examples"/></article>}
    {(!topic||topic==='forms')&&<article><h2>Registration form</h2><button onClick={()=>{setMode(mode==='controlled'?'uncontrolled':'controlled');setForm({});}}>Mode: {mode}</button>
      <form key={mode} onSubmit={submit}>{[['name','Student name'],['roll','Roll number'],['email','Email'],['department','Department'],['gender','Gender']].map(([k,label])=>
        <label key={k}>{label}<input name={k} required {...(mode==='controlled'?{value:form[k]||'',onChange:e=>setForm({...form,[k]:e.target.value})}:{})}/></label>)}
        <button>Submit</button></form><p>{error}</p>{submitted&&<pre>{JSON.stringify(submitted,null,2)}</pre>}</article>}
    {(!topic||topic==='composition')&&<article><h2>Higher-order components and render props</h2><LoggedStudents students={examples.slice(0,2)}/><LoggedCourses/>
      <RenderProps>{({count,increment})=><button onClick={increment}>Render count {count}</button>}</RenderProps></article>}
  </section>;
}
function Dashboard() {
  const {students,setStudents,load,status}=useContext(LabContext);
  const [query,setQuery]=useState(''),[editing,setEditing]=useState(null),[message,setMessage]=useState('');
  async function save(e) {
    e.preventDefault(); const data=Object.fromEntries(new FormData(e.currentTarget)); data.marks=Number(data.marks);
    try { const res=await fetch('/api/students'+(editing?'/'+editing:''),{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      if(!res.ok) throw new Error(await res.text()); setEditing(null); setMessage('Saved'); await load();
    } catch(err){setMessage(err.message);}
  }
  async function remove(id) {
    try {const r=await fetch('/api/students/'+id,{method:'DELETE'}); if(!r.ok)throw new Error(await r.text()); await load();setMessage('Deleted');}
    catch(err){setMessage(err.message);}
  }
  const current=students.find(s=>s.studentId===editing);
  const [filter,setFilter]=useState(''),[formOpen,setFormOpen]=useState(false);
  const departments=[...new Set(students.map(s=>s.department))].sort();
  const visible=students.filter(s=>s.studentName.toLowerCase().includes(query.toLowerCase())&&(!filter||s.department===filter));
  const average=students.length?(students.reduce((n,s)=>n+Number(s.marks),0)/students.length).toFixed(1):'0.0';
  function exportCsv(){
    const rows=[['Name','Department','Email','Marks'],...visible.map(s=>[s.studentName,s.department,s.email,s.marks])];
    const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); const a=document.createElement('a');a.href=url;a.download='students.csv';a.click();URL.revokeObjectURL(url);
  }
  return <div className="directory"><div className="directory-heading"><div><h1>Student directory</h1><p>Review academic performance and student profiles.</p></div>
    <div><button className="secondary" onClick={exportCsv}>Export CSV</button><button onClick={()=>{setEditing(null);setFormOpen(true);}}>+ Add student</button></div></div>
    <div className="metrics">{[['Total students',students.length],['Departments',departments.length],['Average marks',average+'%'],['Below 40%',students.filter(s=>s.marks<40).length]].map(([label,value],i)=><div className="metric" key={label}><span className={'metric-icon m'+i}>{['S','D','%','!'][i]}</span><div><small>{label}</small><strong>{value}</strong></div></div>)}</div>
    {(formOpen||editing)&&<form key={editing||'new'} onSubmit={async e=>{await save(e);setFormOpen(false);}}>{[['studentName','Name'],['department','Department'],['email','Email'],['marks','Marks']].map(([k,label])=>
      <label key={k}>{label}<input name={k} required type={k==='email'?'email':k==='marks'?'number':'text'} min={k==='marks'?0:undefined} max={k==='marks'?100:undefined} defaultValue={current?.[k]??''}/></label>)}
      <button>{editing?'Update':'Register'}</button><button type="button" className="secondary" onClick={()=>{setEditing(null);setFormOpen(false);}}>Cancel</button></form>}
    <section className="directory-table"><div className="table-tools"><input placeholder="Search students..." value={query} onChange={e=>setQuery(e.target.value)}/>
      <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All departments</option>{departments.map(d=><option key={d}>{d}</option>)}</select>
      <button className="secondary" onClick={load}>Refresh</button></div>
      <div className="table-scroll"><table><thead><tr><th>Student name</th><th>Student ID</th><th>Department</th><th>Marks</th><th>Actions</th></tr></thead>
      <tbody>{visible.map((s,i)=><tr key={s.studentId}><td><div className="student-name"><span className={'avatar m'+i%3}>{s.studentName.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><span><b>{s.studentName}</b><small>{s.email}</small></span></div></td>
      <td>ST{String(s.studentId).padStart(3,'0')}</td><td><span className="pill">{s.department}</span></td><td><div className="mark-cell">{s.marks}% <span className="bar"><i style={{width:s.marks+'%'}}/></span></div></td>
      <td><button className="text-button" onClick={()=>{setEditing(s.studentId);setFormOpen(true);}}>Edit</button><button className="text-button" onClick={()=>remove(s.studentId)}>Delete</button></td></tr>)}</tbody></table></div>
      <div className="table-footer">{visible.length} records <span>{status} {message}</span></div></section></div>;
}
export default function App() {
  const [students,setStudents]=useState([]),[status,setStatus]=useState('');
  async function load() {
    setStatus('Loading…');
    try {const r=await fetch('/api/students'); if(!r.ok)throw new Error('API unavailable');setStudents(await r.json());setStatus('Loaded from API');}
    catch(e){setStatus(e.message);}
  }
  useEffect(()=>{load();},[]);
  return <LabContext.Provider value={{students,setStudents,status,load}}><Header/><main><Routes>
    <Route path="/" element={<Welcome/>}/><Route path="/students" element={<Outlet/>}>
      <Route index element={<Dashboard/>}/><Route path=":id" element={<StudentDetails/>}/>
    </Route><Route path="/examples/:id" element={<ExampleDetails/>}/><Route path="/courses" element={<CourseList/>}/><Route path="/marks" element={<MarksPage/>}/><Route path="/labs" element={<Practice/>}/><Route path="/labs/:topic" element={<Practice/>}/>
    <Route path="/about" element={<p>React components, state, routing and Spring REST integration.</p>}/>
    <Route path="*" element={<p>Page not found.</p>}/>
  </Routes></main><Footer/></LabContext.Provider>;
}
