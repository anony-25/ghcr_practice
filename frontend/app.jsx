import React, {useState, useEffect} from 'react';
import {createRoot} from 'react-dom/client';

function Directory() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('Connecting...');
  const [busy, setBusy] = useState(true);
  async function sync(path = '', options, form) {
    setBusy(true);
    try {
      if (options) {
        const result = await fetch('/api/students' + path, options);
        if (!result.ok) throw Error('Change failed. Check the fields and retry.');
        form?.reset();
      }
      const response = await fetch('/api/students');
      if (!response.ok) throw Error('API not ready. Retry in a few seconds.');
      setRows(await response.json());
      setStatus('');
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { sync(); }, []);
  function add(event) {
    event.preventDefault();
    const form = event.currentTarget;
    sync('', {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(new FormData(form)))}, form);
  }
  return <>
    <header><b>CS</b> CAMPUS / STUDENT SERVICES</header>
    <h1>Student directory</h1>
    <form onSubmit={add}>
      <label>Full name<input name="name" placeholder="Asha Rao" required maxLength={80}/></label>
      <label>Department<input name="department" placeholder="Computer Science" required maxLength={60}/></label>
      <button disabled={busy}>+ Add student</button>
    </form>
    <h2>Enrolled students ({rows.length})</h2>
    {status ? <p role="status">{status} <button disabled={busy} onClick={()=>sync()}>Retry</button></p>
      : !rows.length && <p>Add your first student above.</p>}
    <ul>{rows.map(s=><li key={s.id}><strong>#{s.id}</strong><span>{s.name}</span>
      <span>{s.department}</span><button disabled={busy} onClick={()=>{
        if (confirm('Remove ' + s.name + '?')) sync('/'+s.id,{method:'DELETE'});
      }}>Remove</button></li>)}</ul>
  </>;
}
createRoot(document.getElementById('root')).render(<Directory/>);
