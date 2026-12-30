import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {useLiveQuery} from 'dexie-react-hooks';
import {create} from 'zustand';
import {Menu,Search,Plus, Bell, Home,Clapperboard,Users,UserRound,History, ListVideo,Clock,ThumbsUp,Video,Settings,CheckCircle2,MoreVertical,Sun,Moon,X} from 'lucide-react';
import {db} from './db';
import {getMediaUrl} from './actions';
import type {Video as VideoType,Account} from './types';
export const useUI=create<{toast:string;theater:boolean;setToast:(s:string)=>void;setTheater:(b:boolean)=>void}>((set)=>({toast:'',theater:false,setToast:(toast)=>{set({toast});if(toast)setTimeout(()=>set({toast:''}),4500)},setTheater:(theater)=>set({theater})}));
export function useBlobUrl(key?:string,kind:'video'|'asset'='asset'){const [url,setUrl]=useState<string>();useEffect(()=>{let current=true;let created:string|undefined;setUrl(undefined);if(key)getMediaUrl(key,kind).then(x=>{if(current){created=x;setUrl(x)}else if(x)URL.revokeObjectURL(x)}).catch(()=>{});return()=>{current=false;if(created)URL.revokeObjectURL(created)}},[key,kind]);return url;}
export function Avatar({account,size=36}: {account?:Account;size?:number}){const url=useBlobUrl(account?.avatarKey);return <span className="avatar" style={{width:size,height:size,fontSize:size*.42}}>{url?<img src={url}/>:account?.name.slice(0,1)||'?'}</span>}
export function Thumb({video}: {video:VideoType}){const url=useBlobUrl(video.thumbKey);return <span className={'thumb '+(video.kind==='short'?'short-thumb':'')}>{url?<img src={url}/>:<Video size={36}/>}<span className="duration">{formatDuration(video.duration)}</span></span>}
export const formatDuration=(sec:number)=>{const s=Math.floor(sec||0);return (s>=3600?`${Math.floor(s/3600)}:`:'')+`${Math.floor(s%3600/60)}`.padStart(s>=3600?2:1,'0')+':'+`${s%60}`.padStart(2,'0')};
export const compact=(n:number)=>n>=100000000?`${(n/100000000).toFixed(1).replace(/\.0$/,'')}億`:n>=10000?`${(n/10000).toFixed(n<100000?2:1).replace(/0+$/,'').replace(/\.$/,'')}万`:n.toLocaleString();
export const dateText=(n:number)=>new Date(n).toLocaleDateString('ja-JP');
export function VideoCard({video}: {video:VideoType}){const account=useLiveQuery(()=>db.accounts.get(video.ownerId),[video.ownerId]);const navigate=useNavigate();return <article className="video-card"><Link to={video.kind==='short'?`/shorts/${video.id}`:`/watch/${video.id}`}><Thumb video={video}/></Link><div className="card-meta"><Link to={`/channel/${video.ownerId}`}><Avatar account={account}/></Link><div className="card-copy"><Link className="card-title" to={video.kind==='short'?`/shorts/${video.id}`:`/watch/${video.id}`}>{video.title}</Link><Link className="muted channel-name" to={`/channel/${video.ownerId}`}>{account?.name}{account?.verified&&<CheckCircle2 size={13}/>}</Link><div className="muted small">{compact(video.metrics.views)} 回視聴 · {dateText(video.publishedAt)}</div></div><button className="icon-button" title="詳細" onClick={()=>navigate(`/watch/${video.id}`)}><MoreVertical size={18}/></button></div></article>}
export function Empty({title,detail,action}: {title:string;detail:string;action?:React.ReactNode}){return <div className="empty"><Video size={45} strokeWidth={1.2}/><h2>{title}</h2><p className="muted">{detail}</p>{action}</div>}
export function Shell({children,studio=false}: {children:React.ReactNode;studio?:boolean}){
 const settings=useLiveQuery(()=>db.settings.get('main'),[]);
 const account=useLiveQuery(()=>settings?db.accounts.get(settings.activeAccountId):undefined,[settings?.activeAccountId]);
 const notices=useLiveQuery(()=>settings?db.notices.where('accountId').equals(settings.activeAccountId).reverse().sortBy('createdAt'):[],[settings?.activeAccountId]);
 const accounts=useLiveQuery(()=>db.accounts.toArray(),[]);
 const [menu,setMenu]=useState(false),[bell,setBell]=useState(false),[query,setQuery]=useState(''),[searchOpen,setSearchOpen]=useState(false);
 const searchRef=useRef<HTMLInputElement>(null);
 const navigate=useNavigate(),location=useLocation(),toast=useUI(s=>s.toast);
 useEffect(()=>{document.documentElement.dataset.theme=settings?.theme||'dark'},[settings?.theme]);
 useEffect(()=>{setMenu(false);setBell(false);setSearchOpen(false)},[location.pathname,location.search]);
 useEffect(()=>{if(searchOpen)searchRef.current?.focus()},[searchOpen]);
 const search=(e:React.FormEvent)=>{e.preventDefault();const q=query.trim();if(!q)return;const history=[q,...(settings?.searchHistory||[]).filter(x=>x!==q)].slice(0,12);void db.settings.update('main',{searchHistory:history});setSearchOpen(false);navigate('/search?q='+encodeURIComponent(q))};
 const channelPath=account?`/channel/${account.id}`:'/you';
 const navItems=[['/','ホーム',Home],['/shorts','Shorts',Clapperboard],['/library?tab=subscriptions','登録チャンネル',Users],[channelPath,'マイページ',UserRound],['/library?tab=history','視聴履歴',History],['/library?tab=playlists','再生リスト',ListVideo],['/library?tab=watchlater','後で見る',Clock],['/library?tab=liked','高く評価した動画',ThumbsUp],['/library?tab=mine','自分の動画',Video],['/studio','Ymemo Studio',Clapperboard],['/settings','設定',Settings]] as const;
 return <div className={'app '+(studio?'studio-app':'')}>
  <header className="topbar">
   <button className="icon-button desktop-menu" onClick={()=>void db.settings.update('main',{sidebarCollapsed:!settings?.sidebarCollapsed})} title="メニュー" aria-label="メニュー" aria-expanded={!settings?.sidebarCollapsed}><Menu/></button>
   <Link className="brand" to="/"><span className="brand-mark">▶</span><strong>Ymemo</strong>{studio&&<small>Studio</small>}</Link>
   <form className={'searchbar '+(searchOpen?'mobile-open':'')} onSubmit={search}>
    <input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="検索" aria-label="検索" list="search-hints"/>
    <datalist id="search-hints">{settings?.searchHistory.map(x=><option key={x} value={x}/>)}</datalist>
    <button title="検索" aria-label="検索する"><Search size={20}/></button>
   </form>
   <div className="top-actions">
    <Link className="icon-button header-create" to="/upload" title="動画を作成"><Plus/></Link>
    <div className="popover-anchor">
     <button className="icon-button badge-anchor" onClick={()=>{setBell(!bell);setMenu(false)}} title="通知" aria-label="通知"><Bell/>{!!notices?.filter(x=>!x.read).length&&<i/>}</button>
     {bell&&<div className="popover notices"><div className="popover-title">通知 <button className="text-button" onClick={()=>void db.notices.where('accountId').equals(settings!.activeAccountId).modify({read:true})}>すべて既読</button></div>{notices?.length?notices.map(n=><div className={'notice '+(!n.read?'unread':'')} key={n.id}><Link to={n.href} onClick={()=>{void db.notices.update(n.id,{read:true});setBell(false)}}>{n.text}<small>{dateText(n.createdAt)}</small></Link><button className="icon-button" onClick={()=>void db.notices.delete(n.id)} title="削除"><X size={15}/></button></div>):<p className="muted pad">通知はありません</p>}</div>}
    </div>
    <button className="icon-button mobile-search-button" onClick={()=>setSearchOpen(x=>!x)} aria-label={searchOpen?'検索を閉じる':'検索を開く'}>{searchOpen?<X/>:<Search/>}</button>
    <div className="popover-anchor header-account">
     <button className="avatar-button" onClick={()=>{setMenu(!menu);setBell(false)}} title="アカウント"><Avatar account={account}/></button>
     {menu&&<div className="popover account-menu"><div className="account-head"><Avatar account={account} size={40}/><span><strong>{account?.name}</strong><small>{account?.handle}</small></span></div><hr/>{accounts?.map(a=><button key={a.id} className="menu-row" onClick={()=>{void db.settings.update('main',{activeAccountId:a.id});setMenu(false)}}><Avatar account={a} size={28}/>{a.name}{a.id===account?.id&&' ✓'}</button>)}<hr/><Link to="/settings?tab=accounts" onClick={()=>setMenu(false)} className="menu-row"><Plus size={18}/>アカウント管理</Link><button className="menu-row" onClick={()=>{void db.settings.update('main',{theme:settings?.theme==='dark'?'light':'dark'});setMenu(false)}}>{settings?.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}テーマを切り替え</button></div>}
    </div>
   </div>
  </header>
  <aside className={'sidebar '+(settings?.sidebarCollapsed?'collapsed':'')} aria-label="ナビゲーション">{navItems.map(([to,label,Icon],i)=><Link key={label} className={'side-link '+([3,9].includes(i)?'group-start':'')} to={to} title={label}><Icon size={21}/><span>{label}</span></Link>)}<div className="sidebar-foot">Ymemo · ローカル動画サービス</div></aside>
  <main className={'main '+(settings?.sidebarCollapsed?'wide':'')}>{children}</main>
  <nav className="mobile-bottom-nav" aria-label="スマートフォンのナビゲーション">
   <Link to="/" aria-current={location.pathname==='/'?'page':undefined}><Home size={24}/><span>ホーム</span></Link>
   <Link to="/shorts" aria-current={location.pathname.startsWith('/shorts')?'page':undefined}><Clapperboard size={24}/><span>Shorts</span></Link>
   <Link to="/upload" aria-current={location.pathname==='/upload'?'page':undefined}><span className="mobile-create-icon"><Plus size={25}/></span><span>作成</span></Link>
   <Link to="/you" aria-current={location.pathname==='/you'?'page':undefined}><Avatar account={account} size={25}/><span>マイページ</span></Link>
  </nav>
  {toast&&<div className="toast">{toast}</div>}
 </div>
}
