import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('সংযুক্ত হচ্ছে...');

  useEffect(() => {
    const q = query(
      collection(db, 'lobby_messages'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse());
        setStatus('Firestore সংযুক্ত');
      },
      () => setStatus('Firestore Rules বা Env চেক করুন')
    );

    return () => unsub();
  }, []);

  const sendMessage = async (e) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    setText('');

    await addDoc(collection(db, 'lobby_messages'), {
      text: clean,
      campus: 'BUTEX',
      createdAt: serverTimestamp(),
    });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-between p-4">
      <div>
        <header className="border-b border-slate-800 pb-3">
          <h1 className="text-xl font-bold">BUTEX Strangers</h1>
          <p className="text-xs text-emerald-400">{status}</p>
        </header>

        <section className="mt-4 space-y-2">
          {messages.map((m) => (
            <div key={m.id} className="rounded-lg bg-slate-900 px-3 py-2 text-sm">
              {m.text}
            </div>
          ))}
        </section>
      </div>

      <form onSubmit={sendMessage} className="mt-4 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="অজ্ঞাত মেসেজ লিখুন..."
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium hover:bg-sky-500"
        >
          পাঠান
        </button>
      </form>
    </main>
  );
}
