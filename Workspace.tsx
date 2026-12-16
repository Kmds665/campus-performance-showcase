import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@supabase/supabase-js'
import './style.css'

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_KEY: key } = import.meta.env
const cloud = url && key ? createClient(url, key) : null

type Row = { id: string, version: number }
export type Save<T> = (row: T, isNew?: boolean) => Promise<boolean>

export function mount<T extends Row>(name: string, table: string, seed: T[],
  render: (rows: T[], save: Save<T>) => ReactNode) {
  function Workspace() {
    const [user, setUser] = useState('')
    const [loadedFor, setLoadedFor] = useState('')
    const [rows, setRows] = useState<T[]>(cloud ? [] : seed)
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)
    useEffect(() => {
      if (!cloud) return
      const { data } = cloud.auth.onAuthStateChange((_, session) => {
        if (!session) { setRows([]); setLoadedFor('') }
        setUser(session?.user.id ?? '')
      })
      return () => data.subscription.unsubscribe()
    }, [])
    useEffect(() => {
      if (!user || !cloud) return
      let active = true
      cloud.from(table).select('*').order('id').then(({data,error}) => {
        if (!active) return
        if (error) setMessage('Laden fehlgeschlagen. Bitte neu laden.')
        else { setRows(data as unknown as T[]); setLoadedFor(user) }
      })
      return () => { active = false }
    }, [user])
    const save: Save<T> = async (row, isNew = false) => {
      if (busy) return false
      setBusy(true)
      setMessage('')
      try {
        const next = { ...row, version: isNew ? 1 : row.version + 1 }
        if (cloud) {
          const query = isNew ? cloud.from(table).insert(next)
            : cloud.from(table).update(next).eq('id', row.id).eq('version', row.version)
          const { error, data } = await query.select('id').single()
          if (error || !data) throw new Error()
        }
        setRows(old => isNew ? [next, ...old] : old.map(x => x.id === row.id ? next : x))
        return true
      } catch {
        setMessage('Nicht gespeichert. Prüfe die Verbindung und lade vor einem erneuten Versuch den aktuellen Stand.')
        return false
      } finally { setBusy(false) }
    }
    return <main><header><b>{name}</b>{cloud ? user && <button onClick={async()=>{
      await cloud.auth.signOut()
      location.reload()
    }}>Abmelden</button> : <span>Demo · Änderungen gelten bis zum Neuladen</span>}</header>
      {message && <p role="alert">{message}</p>}
      {cloud && !user ? <form onSubmit={async e=>{
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const {error} = await cloud.auth.signInWithPassword({
          email:String(form.get('email')), password:String(form.get('password'))
        })
        setMessage(error ? 'Anmeldung fehlgeschlagen' : '')
      }}><h1>Anmelden</h1><input type="email" name="email" required placeholder="E-Mail"/>
      <input type="password" name="password" required placeholder="Passwort"/><button>Anmelden</button></form>
      : cloud && loadedFor !== user ? <p>Daten werden geladen …</p> : <fieldset key={user} disabled={busy}>{render(rows,save)}</fieldset>}</main>
  }
  createRoot(document.getElementById('root')!).render(<Workspace/>)
}
