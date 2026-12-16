import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import Slae from './Slae';
import './index.css';

const tasks = [{ name: 'Задача Коші', View: App }, { name: 'СЛАР: Гаусс, Якобі, Зейдель', View: Slae }];
function Root() {
  const [tab, setTab] = useState(0);
  return <>
    <nav className="flex justify-center gap-2 p-3">{tasks.map((t, i) =>
      <button key={t.name} aria-pressed={i === tab} onClick={() => setTab(i)}
        className={`rounded border border-blue-900 px-4 py-2 ${i === tab ? 'bg-blue-900 text-white' : ''}`}>{t.name}</button>)}</nav>
    {tasks.map(({ name, View }, i) => <div key={name} hidden={i !== tab}><View /></div>)}
  </>;
}
createRoot(document.getElementById('root')!).render(<Root />);
