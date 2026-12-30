import {lazy,Suspense,useEffect,useState} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {BrowserRouter,Routes,Route} from 'react-router-dom';
import {initialize} from './db';
import {startGrowth} from './engine';
import {Shell} from './ui';
import {Home,UploadPage} from './pages/HomeUpload';
import {WatchPage,ChannelPage} from './pages/WatchChannel';
import {ShortsPage,SearchPage,LibraryPage} from './pages/Discover';
import {YouPage} from './pages/You';
const StudioPage=lazy(()=>import('./pages/Studio').then(m=>({default:m.StudioPage})));
const SettingsPage=lazy(()=>import('./pages/Settings').then(m=>({default:m.SettingsPage})));
import './style.css';
import './mobile.css';
function App(){const [ready,setReady]=useState(false),[error,setError]=useState('');useEffect(()=>{let stop:undefined|(()=>void);initialize().then(()=>{setReady(true);stop=startGrowth()}).catch(e=>setError((e as Error).message));return()=>stop?.()},[]);if(error)return <div className="startup-error"><h1>Ymemoを起動できません</h1><p>{error}</p><p>ブラウザのストレージ設定を確認してください。</p></div>;if(!ready)return <div className="startup-error">Ymemoを読み込み中…</div>;return <BrowserRouter><Shell><Suspense fallback={<div className="page">読み込み中…</div>}><Routes><Route path="/" element={<Home/>}/><Route path="/upload" element={<UploadPage/>}/><Route path="/watch/:id" element={<WatchPage/>}/><Route path="/channel/:id" element={<ChannelPage/>}/><Route path="/shorts" element={<ShortsPage/>}/><Route path="/shorts/:id" element={<ShortsPage/>}/><Route path="/search" element={<SearchPage/>}/><Route path="/library" element={<LibraryPage/>}/><Route path="/you" element={<YouPage/>}/><Route path="/studio" element={<StudioPage/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="*" element={<Home/>}/></Routes></Suspense></Shell></BrowserRouter>}
declare global {interface Window {__ymemoRoot?:Root}}
window.__ymemoRoot ??= createRoot(document.getElementById('root')!);
window.__ymemoRoot.render(<App/>);
