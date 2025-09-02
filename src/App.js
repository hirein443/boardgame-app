import React, { useState, useMemo, useEffect } from 'react';

const FONT_LINK = "https://fonts.googleapis.com/earlyaccess/nicomoji.css";
const SERVER_URL = process.env.REACT_APP_API_URL || '';

const PASTEL_CSS = `
@import url('${FONT_LINK}');
:root{
  --bg-cream:#FFF8E7;
  --bg-pink:#FFE9F3;
  --bg-blue:#E6F7FF;
  --bg-mint:#E8FFF4;
  --ink:#334155;
  --muted:#64748b;
  --accent:#A0D8EF;
  --accent-2:#FAD0E6;
  --accent-3:#C6F6D5;
}
html,body,#root{height:100%}
body{background:radial-gradient(circle at 10% 20%, var(--bg-pink) 0 30%, transparent 30%),
      radial-gradient(circle at 90% 10%, var(--bg-blue) 0 28%, transparent 28%),
      radial-gradient(circle at 20% 85%, var(--bg-mint) 0 26%, transparent 26%),
      var(--bg-cream);
     color:var(--ink);
}
.nmj-shell{max-width:1100px;margin:0 auto;padding:24px}
.nmj-card{background:#fff;border:2px solid var(--accent-2);border-radius:20px;padding:18px;box-shadow:0 6px 16px rgba(0,0,0,.08)}
.nmj-soft{background:linear-gradient(180deg,#fff, #fff8fe)}
.nmj-btn{background:var(--accent);border:none;border-radius:14px;padding:10px 16px;color:#123;box-shadow:0 4px 10px rgba(0,0,0,.08)}
.nmj-btn:hover{filter:brightness(0.98)}
.nmj-btn-outline{background:#fff;border:2px solid var(--accent);border-radius:14px;padding:9px 16px;color:#123}
.nmj-tag{display:inline-block;padding:8px 12px;border-radius:999px;border:2px solid #f2e9ff;background:#fff}
.nmj-h1{font-family:'Nico Moji', system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif;font-size:28px;letter-spacing:.5px}
.nmj-h2{font-family:'Nico Moji', system-ui, sans-serif;font-size:22px}
.nmj-h3{font-family:'Nico Moji', system-ui, sans-serif;font-size:18px}
.nmj-mono{font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace}
.nmj-chip{background:var(--bg-blue);border:2px dashed #bde3f6;border-radius:14px;padding:4px 10px}
.nmj-result{background:linear-gradient(135deg, #fff 0%, #fff6fb 45%, #f0fff8 100%);border:2px solid #ffd9ec;border-radius:22px}
.nmj-imgbox{width:88px;height:88px;border-radius:14px;background:#f6f7fb;border:2px solid #e9e9ff;overflow:hidden;display:flex;align-items:center;justify-content:center}
.nmj-upload{font-size:12px;padding:6px 10px;border-radius:10px;background:#f1f5f9;border:1px solid #e2e8f0}
blockquote{color:var(--muted);font-style:italic}
`;

const QUESTIONS = [
  {
    id: 'q1',
    title: 'あなたがゲームの世界に入ったら、どんな役をやってみたいですか？',
    quote: '「映画や小説の中に飛び込むとしたら、どんなキャラを演じたい？」',
    options: [
      { id: '策士', label: '策士：じっくり考えて勝ち筋を組み立てるのが好き', weights: { 策士: 2, 狡猾: 1 } },
      { id: '冒険者', label: '冒険者：未知の世界や物語を体験したい', weights: { 冒険者: 2 } },
      { id: '盛り上げ役', label: '盛り上げ役：場を明るくしてみんなを笑わせたい', weights: { 表現者: 2 } },
      { id: 'いたずら好き', label: 'いたずら好き：ちょっとしたドッキリや裏切りで楽しみたい', weights: { 狡猾: 2 } },
      { id: '守護者', label: '守護者：仲間を助けたり協力して進めたい', weights: { 守護者: 2 } }
    ]
  },
  {
    id: 'q2',
    title: 'ゲーム中に一番ワクワクする瞬間はどんなときですか？',
    quote: '「スポーツ観戦やドラマを見ていて、一番テンションが上がるシーンは？」',
    options: [
      { id: '大逆転', label: 'サイコロやカードの運で大逆転するとき', weights: { 表現者: 1, 冒険者: 1 } },
      { id: '戦略決まる', label: '自分の戦略がぴたりとはまったとき', weights: { 策士: 2 } },
      { id: '出し抜く', label: '交渉や駆け引きで相手を出し抜いたとき', weights: { 狡猾: 2 } },
      { id: '協力成功', label: 'みんなで一緒に協力して成功したとき', weights: { 守護者: 2 } },
      { id: '大笑い', label: '予想外の展開に大笑いするとき', weights: { 表現者: 2 } }
    ]
  },
  {
    id: 'q3',
    title: '好きな遊びのテンポは？',
    quote: '「カフェで過ごすなら、あなたはどんなスタイル？」',
    options: [
      { id: '短時間', label: 'さくっと短時間で楽しみたい', weights: { 表現者: 1, 冒険者: 1 } },
      { id: '長時間', label: 'じっくり腰を据えて長時間遊びたい', weights: { 策士: 2 } },
      { id: 'どっちでも', label: '短くても長くてもOK！面白ければなんでも', weights: { 冒険者: 1, 表現者: 1, 策士: 1 } },
      { id: 'ゆるく', label: '休憩や雑談を挟みながらゆるく遊びたい', weights: { 守護者: 1 } }
    ]
  },
  {
    id: 'q4',
    title: 'あなたがゲーム仲間に期待することは？',
    quote: '「フェスや旅行に一緒に行く仲間に、求めるのは？」',
    options: [
      { id: '盛り上がる', label: '一緒に盛り上がって楽しんでくれること', weights: { 表現者: 2 } },
      { id: '真剣勝負', label: '真剣勝負で本気を見せてくれること', weights: { 策士: 2 } },
      { id: '助け合い', label: '助け合って協力してくれること', weights: { 守護者: 2 } },
      { id: '驚き', label: '予想外の行動で驚かせてくれること', weights: { 狡猾: 1, 冒険者: 1 } },
      { id: 'のんびり', label: 'のんびり気楽に付き合ってくれること', weights: { 守護者: 1 } }
    ]
  },
  {
    id: 'q5',
    title: 'ゲームを選ぶとき、直感的に惹かれるのは？',
    quote: '「本屋や映画館で『これ面白そう！』と思うとき、どんなポイントに惹かれる？」',
    options: [
      { id: 'ポップ', label: 'カラフルでポップな見た目', weights: { 表現者: 2 } },
      { id: '世界観', label: '世界観やストーリーが面白そうなもの', weights: { 冒険者: 2 } },
      { id: '簡単', label: 'ルールがシンプルで誰でも遊べそうなもの', weights: { 表現者: 1, 守護者: 1 } },
      { id: '戦略性', label: '駆け引きや戦略性が深そうなもの', weights: { 策士: 2 } },
      { id: '笑い', label: 'ハプニングや笑いが起こりそうなもの', weights: { 表現者: 1, 狡猾: 1 } }
    ]
  }
];

const TYPE_DEFINITIONS = {
  策士: {
    job: 'ストラテジスト',
    desc: '冷静に盤面を読み、未来を見通す戦術家。勝利への道筋を組み立てるのが得意。',
    games: [
      { title: 'チケット・トゥ・ライド', players: '2～5人', time: '30〜60分', age: '6歳〜', imageUrl: null, desc: '世界地図上に列車路線を敷いて都市を結ぶカード収集ゲーム。運と戦略のバランスが良く、初心者にも入りやすい名作です。' },
      { title: 'カルカソンヌ', players: '2～5人', time: '30〜40分', age: '8歳〜', imageUrl: null, desc: '城壁や道をタイルでつないで街を作るタイル配置ゲーム。ルールは簡単ながら奥深い戦略があります。' },
      { title: 'アズール', players: '2～4人', time: '30〜45分', age: '8歳〜', imageUrl: null, desc: '美しいタイルで自分の宮殿を飾るドラフト式パズル。見た目も遊び心地も優れたゲームです。' }
    ]
  },
  守護者: {
    job: 'ガーディアン',
    desc: '仲間を守り、共に困難を乗り越える守護者。協力とチームワークを大切にする。',
    games: [
      { title: 'ITO（ITOレインボー）', players: '2～14人', time: '約15分', age: '8歳〜', imageUrl: null, desc: '数字カードをテーマに沿って表現し、全員で小さい順に並べる協力ゲーム。共感力が育まれます。' },
      { title: 'パンデミック：新たなる試練', players: '2～4人', time: '約45分', age: '8歳〜', imageUrl: null, desc: 'プレイヤー全員で世界のウイルスを治療・封じ込める協力ゲーム。役割分担と連携が熱いです。' }
    ]
  },
  表現者: {
    job: 'エンターテイナー',
    desc: '場を盛り上げ、笑顔を引き出す芸人魂。表現力や発想で場を明るくする。',
    games: [
      { title: 'ジャストワン', players: '3～7人', time: '約20分', age: '8歳〜', imageUrl: null, desc: '協力して一人のお題を当てるお題当てゲーム。ヒントが被ると消えるルールが白熱します。' },
      { title: 'ディクシット', players: '3～6人', time: '約30分', age: '8歳〜', imageUrl: null, desc: '幻想的なイラストを言葉やフレーズで表現して当て合うゲーム。想像力で勝負します。' },
      { title: 'はぁって言うゲーム', players: '3～8人', time: '約15分', age: '8歳〜', imageUrl: null, desc: '短い言葉だけで感情を表現し合い当てる演技系のパーティーゲーム。会場が大爆笑します。' }
    ]
  },
  狡猾: {
    job: 'トリックスター',
    desc: '相手を翻弄し、真実を煙に巻く策略家。ブラフや心理戦を楽しむ。',
    games: [
      { title: 'コヨーテ', players: '2～10人', time: '約15〜30分', age: '10歳〜', imageUrl: null, desc: 'おでこに数字を掲げて合計値を読み合うブラフゲーム。嘘と駆け引きがクセになります。' },
      { title: '犯人は踊る', players: '3～8人', time: '約10〜20分', age: '8歳〜', imageUrl: null, desc: '犯人カードが移動する推理ゲーム。記憶と読み合いが勝敗を分けます。' },
      { title: 'ブラフ（ダイスブリッツ）', players: '2～6人', time: '約30分', age: '12歳〜', imageUrl: null, desc: 'ダイスの合計を宣言して騙し合うダイスブラフゲーム。確率と度胸が重要です。' }
    ]
  },
  冒険者: {
    job: 'アドベンチャラー',
    desc: '新しい物語や未知の世界に胸を躍らせる冒険者。物語性や探索が好き。',
    games: [
      { title: 'スコットランドヤード', players: '2～6人', time: '約30分', age: '8歳〜', imageUrl: null, desc: '怪盗と刑事の追跡劇。読み合いと推理で白熱します。' },
      { title: 'キングドミノ', players: '2人', time: '約15〜20分', age: '8歳〜', imageUrl: null, desc: 'タイルで王国を拡張する軽快なドミノ系ゲーム。短時間で遊べます。' },
      { title: 'イマジナリウム／物語系ゲーム', players: '2〜6人', time: '15〜60分', age: '8歳〜', imageUrl: null, desc: '世界観や物語を楽しむカードゲーム群。想像力と協調がポイントです.' }
    ]
  }
};

export default function BoardgameDiagnosisApp() {
  const [answers, setAnswers] = useState(() => {
    try {
      const raw = localStorage.getItem('bg_diagnosis_answers');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  });
  const [submitted, setSubmitted] = useState(false);
  const [images, setImages] = useState(() => {
    try {
      const raw = localStorage.getItem('bg_diagnosis_images');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  });
  const [autoFetching,setAutoFetching] = useState(false);

  const saveImages = next => {
    setImages(next);
    try { localStorage.setItem('bg_diagnosis_images', JSON.stringify(next)); } catch (e) {}
  };

  const handleImageUpload = (gameTitle, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const url = e.target.result;
      const next = { ...images, [gameTitle]: url };
      saveImages(next);
    };
    reader.readAsDataURL(file);
  };

  const toggleOption = (qId, optId) => {
    setAnswers(prev => {
      const prevQ = prev[qId] || [];
      const nextQ = prevQ.includes(optId) ? prevQ.filter(x => x !== optId) : [...prevQ, optId];
      const next = { ...prev, [qId]: nextQ };
      localStorage.setItem('bg_diagnosis_answers', JSON.stringify(next));
      return next;
    });
  };

  const resetAll = () => {
    setAnswers({});
    setSubmitted(false);
    localStorage.removeItem('bg_diagnosis_answers');
  };

  const scores = useMemo(() => {
    const s = { 策士: 0, 守護者: 0, 表現者: 0, 狡猾: 0, 冒険者: 0 };
    for (const q of QUESTIONS) {
      const sel = answers[q.id] || [];
      for (const opt of q.options) {
        if (sel.includes(opt.id)) {
          for (const [k, v] of Object.entries(opt.weights)) s[k] += v;
        }
      }
    }
    return s;
  }, [answers]);

  const topTypes = useMemo(() => {
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (entries.every(([, v]) => v === 0)) return [];
    const [topKey, topScore] = entries[0];
    const [, secondScore] = entries[1] || [null, 0];
    if (topScore - secondScore >= 2) return [topKey];
    const topTwo = entries.filter(([, v]) => v === topScore || v === secondScore).slice(0, 2).map(e => e[0]);
    return topTwo;
  }, [scores]);

  const isComposite = topTypes.length === 2;

  const fetchCoverFromServer = async (title) => {
    try {
      const r = await fetch(`${SERVER_URL}/api/cover?title=${encodeURIComponent(title)}`);
      const j = await r.json();
      if (j && j.ok && j.url) return j.url;
    } catch(e) {}
    return null;
  };

  const autoFetchCovers = async () => {
    setAutoFetching(true);
    const allGames = Object.values(TYPE_DEFINITIONS).flatMap(d=>d.games);
    const next = { ...images };
    for (const g of allGames) {
      if (next[g.title]) continue;
      const url = await fetchCoverFromServer(g.title);
      if (url) next[g.title] = url;
    }
    saveImages(next);
    setAutoFetching(false);
  };

  const GameCard = ({ game }) => {
    const src = images[game.title] || game.imageUrl || null;
    return (
      <div className="nmj-card nmj-soft" style={{padding:12}}>
        <div style={{display:'flex',gap:12,alignItems:'flex-start'}}>
          <div className="nmj-imgbox">
            {src ? <img src={src} alt={game.title} style={{width:'100%',height:'100%',objectFit:'cover'}}/> : <div style={{fontSize:12,color:'#94a3b8',textAlign:'center',padding:6}}>No Image</div>}
          </div>
          <div style={{flex:1}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{fontWeight:700}}>{game.title}</div>
              <div className="nmj-mono" style={{fontSize:12,color:'#64748b'}}>{game.players} • {game.time} • 対象 {game.age}</div>
            </div>
            <div style={{fontSize:13,color:'#475569',marginTop:6}}>{game.desc}</div>
            <div style={{marginTop:8,display:'flex',gap:8}}>
              <label className="nmj-upload">画像をアップロード<input type="file" accept="image/*" style={{display:'none'}} onChange={e=>handleImageUpload(game.title,e.target.files[0])}/></label>
              <button className="nmj-btn-outline" onClick={async()=>{const url=await fetchCoverFromServer(game.title); if(url){ const next={...images,[game.title]:url}; saveImages(next);} }}>自動取得</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="nmj-shell">
      <style>{PASTEL_CSS}</style>
      <div className="nmj-card nmj-soft" style={{padding:24}}>
        <header style={{marginBottom:16,display:'flex',gap:12,alignItems:'center',justifyContent:'space-between'}}>
          <div>
            <h1 className="nmj-h1">🎲 ボードゲーム・ジョブ診断</h1>
            <p style={{marginTop:6,color:'var(--muted)'}}>5問のキャラ診断であなたの〈ジョブ〉とぴったりのボードゲームを提案します。</p>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="nmj-btn" onClick={autoFetchCovers} disabled={autoFetching}>{autoFetching?'画像取得中…':'自動で表紙取得'}</button>
          </div>
        </header>

        <main>
          <section style={{display:'grid',gap:16}}>
            {QUESTIONS.map(q => (
              <article key={q.id} className="nmj-card" style={{borderColor:'var(--accent-3)'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                  <div>
                    <h3 className="nmj-h3">{q.title}</h3>
                    <blockquote style={{marginTop:4}}>{q.quote}</blockquote>
                  </div>
                </div>
                <div style={{marginTop:10,display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                  {q.options.map(opt => {
                    const active = (answers[q.id] || []).includes(opt.id);
                    return (
                      <label key={opt.id} className="nmj-tag" style={{background: active ? 'var(--bg-blue)' : '#fff', borderColor: active ? '#bde3f6' : '#f2e9ff'}}>
                        <input type="checkbox" checked={active} onChange={()=>toggleOption(q.id,opt.id)} style={{width:16,height:16,marginRight:8}}/>
                        <span style={{fontSize:14}}>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </article>
            ))}
          </section>

          <div style={{display:'flex',gap:10,marginTop:16}}>
            <button className="nmj-btn" onClick={()=>setSubmitted(true)}>診断する</button>
            <button className="nmj-btn-outline" onClick={resetAll}>リセット</button>
            <button className="nmj-chip" style={{marginLeft:'auto'}} onClick={()=>{const raw=localStorage.getItem('bg_diagnosis_answers')||'{}';prompt('保存データ（JSON）',raw);}}>保存データを表示</button>
          </div>

          {submitted && (
            <section className="nmj-result" style={{marginTop:18,padding:18}}>
              <h2 className="nmj-h2">✨ 診断結果</h2>
              {topTypes.length===0 ? (
                <p style={{color:'var(--muted)'}}>まだ回答が足りません。いくつかの設問で選択肢を選んでください。</p>
              ) : (
                <div style={{display:'grid',gap:12}}>
                  {isComposite ? (
                    <div className="nmj-card" style={{borderColor:'var(--accent-2)'}}>
                      <h3 className="nmj-h3">複合タイプ：{topTypes.map(t=>TYPE_DEFINITIONS[t].job).join(' + ')}</h3>
                      <p style={{marginTop:6,color:'#475569'}}>{topTypes.map(t=>TYPE_DEFINITIONS[t].desc).join(' ')}</p>
                      <div style={{marginTop:10,display:'grid',gap:12,gridTemplateColumns:'1fr 1fr'}}>
                        {Array.from(new Set(topTypes.flatMap(t=>TYPE_DEFINITIONS[t].games.map(g=>g.title)))).map(title=>{
                          const g = Object.values(TYPE_DEFINITIONS).flatMap(d=>d.games).find(x=>x.title===title);
                          return <GameCard key={title} game={g}/>;
                        })}
                      </div>
                    </div>
                  ) : (
                    topTypes.map(t=>{
                      const def = TYPE_DEFINITIONS[t];
                      return (
                        <div key={t} className="nmj-card" style={{borderColor:'var(--accent-2)'}}>
                          <h3 className="nmj-h3">{def.job}（{t}）</h3>
                          <p style={{marginTop:6,color:'#475569'}}>{def.desc}</p>
                          <div style={{marginTop:10,display:'grid',gap:12,gridTemplateColumns:'1fr 1fr'}}>
                            {def.games.map(g=> <GameCard key={g.title} game={g}/>) }
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </section>
          )}
        </main>

        <footer style={{marginTop:18,color:'var(--muted)'}}>
          <div className="nmj-mono">作成：ボードゲーム診断ジェネレーター</div>
        </footer>
      </div>
    </div>
  );
}
