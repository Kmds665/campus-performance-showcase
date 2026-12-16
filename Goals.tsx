import { useState } from 'react'
import { mount, type Save } from './Workspace'
import { plan, complete, type Goal } from './goals'

function Goals({ rows, save }: { rows: Goal[], save: Save<Goal> }) {
  const [openOnly, setOpenOnly] = useState(false)
  const visible = rows.filter(g => !openOnly || g.done < g.total)
  return <>
    <h1>Was möchtest du lernen?</h1>
    <form onSubmit={async e=>{
      e.preventDefault()
      const form = e.currentTarget
      const fields = new FormData(form)
      const goal = plan(crypto.randomUUID(), String(fields.get('title')), Number(fields.get('total')))
      if (await save(goal,true)) form.reset()
    }}>
      <label>Lernziel<input name="title" placeholder="SQL · JOINs üben" required pattern=".*\S.*" maxLength={100}/></label>
      <label>Geplante Einheiten<input type="number" defaultValue={3} min={1} max={100} name="total" required/></label>
      <button>Ziel anlegen</button>
    </form>
    <div className="row"><h2>Meine Ziele · {visible.length}</h2>
      <button aria-pressed={openOnly} onClick={()=>setOpenOnly(!openOnly)}>{openOnly?'Alle zeigen':'Nur offene Ziele'}</button>
    </div>
    {!visible.length && <p>Keine passenden Lernziele.</p>}
    {visible.map(goal=><article key={goal.id}>
      <div className="row"><strong>{goal.title}</strong><span>{goal.done} von {goal.total} Einheiten</span></div>
      <progress aria-label={goal.title} value={goal.done} max={goal.total}/>
      <button disabled={goal.done>=goal.total} onClick={()=>save(complete(goal))}>
        {goal.done>=goal.total?'Ziel erreicht':'Einheit abschließen'}
      </button>
    </article>)}
  </>
}

mount('Campus · Lernziele', 'study_goals', [
  { ...plan('sql','Datenbanken · JOINs',3), done: 1 },
  plan('analysis','Analysis · Ableitungen',5)
], (rows,save)=><Goals rows={rows} save={save}/>)
