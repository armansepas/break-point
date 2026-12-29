'use client'
import { useEffect, useState } from 'react'
import { quote } from '../price'

type Attempt = { attempt: string, quantity: number }
const key = 'olive.practice.pending'
export default function Basket() {
  const [quantity, setQuantity] = useState(1)
  const [pending, setPending] = useState<Attempt | null>(null)
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  useEffect(() => {
    const saved = sessionStorage.getItem(key)
    if (saved) {
      const order = JSON.parse(saved)
      setPending(order)
      setQuantity(order.quantity)
    }
    setBusy(false)
  }, [])
  async function order() {
    const body = pending ?? { attempt: crypto.randomUUID(), quantity }
    sessionStorage.setItem(key, JSON.stringify(body))
    setPending(body)
    setBusy(true)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const receipt = await response.json()
      if (!response.ok && response.status !== 409) throw new Error()
      setMessage(response.ok ? 'Receipt ' + receipt.id + ' · $' + receipt.cents / 100 : receipt.error)
      sessionStorage.removeItem(key)
      setPending(null)
    } catch {
      setMessage('No confirmed result. Retry this order.')
    } finally {
      setBusy(false)
    }
  }
  return <>
    <label>Bowls <select disabled={busy || !!pending} value={quantity}
      onChange={event => setQuantity(Number(event.target.value))}>
      {[1,2,3,4,5,6].map(n => <option key={n}>{n}</option>)}
    </select></label>
    <p>Total ${quote(quantity) / 100}</p>
    <button disabled={busy} onClick={order}>{pending ? 'Retry order' : 'Place new order'}</button>
    <p role="status">{message}</p>
  </>
}
