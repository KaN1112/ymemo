import {Link} from 'react-router-dom';
import {useLiveQuery} from 'dexie-react-hooks';
import {History,ListVideo,Clock,ThumbsUp,Video,Clapperboard,Settings,Users,ChevronRight,Sun,Moon} from 'lucide-react';
import {db} from '../db';
import {Avatar} from '../ui';

export function YouPage(){
 const settings=useLiveQuery(()=>db.settings.get('main'),[]);
 const accounts=useLiveQuery(()=>db.accounts.toArray(),[]);
 const account=accounts?.find(a=>a.id===settings?.activeAccountId);
 const links=[
  ['/library?tab=history','視聴履歴',History],
  ['/library?tab=playlists','再生リスト',ListVideo],
  ['/library?tab=watchlater','後で見る',Clock],
  ['/library?tab=liked','高く評価した動画',ThumbsUp],
  ['/library?tab=subscriptions','登録チャンネル',Users],
  ['/library?tab=mine','自分の動画',Video],
  ['/studio','Ymemo Studio',Clapperboard],
  ['/settings','設定',Settings],
 ] as const;
 return <div className="page you-page">
  <div className="you-identity"><Avatar account={account} size={64}/><div><h1>{account?.name||'マイページ'}</h1><p className="muted">{account?.handle}</p>{account&&<Link to={`/channel/${account.id}`}>チャンネルを表示 <ChevronRight size={15}/></Link>}</div></div>
  <h2>ライブラリと管理</h2>
  <div className="you-links">{links.map(([to,label,Icon])=><Link key={label} to={to}><Icon size={21}/><span>{label}</span><ChevronRight size={17}/></Link>)}</div>
  <h2>アカウント</h2>
  <div className="you-accounts">{accounts?.map(a=><button key={a.id} onClick={()=>void db.settings.update('main',{activeAccountId:a.id})}><Avatar account={a} size={34}/><span>{a.name}<small>{a.handle}</small></span>{account?.id===a.id&&<strong>使用中</strong>}</button>)}</div>
  <div className="you-tools"><Link to="/settings?tab=accounts">アカウントを管理</Link><button onClick={()=>void db.settings.update('main',{theme:settings?.theme==='dark'?'light':'dark'})}>{settings?.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}テーマを切り替え</button></div>
 </div>
}
