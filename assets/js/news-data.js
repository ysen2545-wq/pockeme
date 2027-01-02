// 新しいお知らせはこの配列に追加。日付は YYYY-MM-DD。同日は配列の上から順に表示。リンクなしは url: null。
const pockemeNews = [
  {
    date: "2026-12-28", category: "crossword", url: "/games/crossword/",
    related: {url: "/games/crossword/", ja: "今日の1問に挑戦する →", en: "Play today’s crossword →"},
    ja: {
      title: "クロスワードに毎日切り替わる「今日の1問」を追加しました",
      body: "全5作品・19問の中から、毎日1問が登場します。問題が切り替わるのは日本時間の午前0時。毎日クリアして連続記録を伸ばしましょう。クリア画面からは、結果をXでシェアできます。"
    },
    en: {
      title: 'Added "Daily Crossword" challenge that updates every day',
      body: "Try one of 19 Japanese crosswords from all five volumes. The puzzle changes every day at midnight in Japan. Solve it each day to build your streak and share your results on X."
    }
  },
  {
    date: "2026-12-26", category: "game", url: "/games/balance-tower/",
    ja: {
      title: "新作バランスゲーム『おっとっと！タワー』を公開しました",
      body: "幅の違うブロックを落として、どこまで高く積めるかな？ オートでは左右に動くブロックをタイミングよくタップ。マニュアルでは、スマホのジョイスティックやPCのマウスで重心を狙って落とせます。"
    },
    en: {
      title: "OTTOTTO! TOWER is here! How high can you stack?",
      body: "Stack blocks of different widths without tipping the tower. In Auto, time your tap as each block moves back and forth. In Manual, line up your drop by eye with the joystick on your phone or the mouse on your computer."
    }
  },
  {
    date: "2026-12-26", category: "crossword", url: "/games/crossword/",
    games: [
      {url: "/games/chishiki-biyori-2/", ja: "Vol.4 ちしき日和2を遊ぶ", en: "Play Vol. 4 · Chishiki Biyori 2"},
      {url: "/games/chishiki-biyori-3/", ja: "Vol.5 ちしき日和3を遊ぶ", en: "Play Vol. 5 · Chishiki Biyori 3"}
    ],
    ja: {
      title: "クロスワード集に『Vol.4 ちしき日和2 〜日本の地理〜』と『Vol.5 ちしき日和3 〜四字熟語〜』を追加しました",
      body: "クロスワード広場が全5作品になりました。Vol.4では日本の地理や身近な生き物、料理の知識を試せます。Vol.5では四字熟語やことわざ、季節の行事に挑戦。どちらも7×7マスの全3問です。"
    },
    en: {
      title: "Two new crosswords: Vol. 4 Chishiki Biyori 2 – Geography of Japan and Vol. 5 Chishiki Biyori 3 – Four-Character Idioms",
      body: "Crossword Plaza now has five games. Test your knowledge of Japanese geography, wildlife and cooking in Vol. 4, or explore idioms, proverbs and seasonal events in Vol. 5. Each game includes three 7×7 puzzles."
    }
  },
  {
    date: "2026-12-25", category: "crossword", url: "/games/crossword/vol3/",
    related: {url: "/games/crossword/", ja: "クロスワード広場へ", en: "Browse all crosswords"},
    ja: {
      title: "「Vol.3 ちしき日和」を公開！ クロスワード広場に3作品がそろいました",
      body: "一般常識を問う13のカギに挑戦してみませんか？ 新しい総合ページから「カナ日和」「ひらめきパズル」「ちしき日和」を選んで遊べます。"
    },
    en: {
      title: "Vol. 3 Chishiki Biyori is here! Find all three games in Crossword Plaza",
      body: "Test your general knowledge with 13 clues in Japanese. Our new crossword hub brings together Kana Days, Riddle Crosswords and Chishiki Biyori."
    }
  },
  {
    "date": "2026-12-21",
    "category": "game",
    "url": "/games/money-catch-gate/",
    "related": {
      "url": "/games/money-catch-gate/savings/",
      "ja": "マイ貯金箱",
      "en": "My Savings"
    },
    "ja": {
      "title": "新作ゲーム『マネーキャッチ・ゲート』登場！",
      "body": "降ってくるコインや紙幣、宝石を集めるアクションゲームが登場！ 2つのゲートを同時に操り、爆弾をかわしながら60秒で最高記録を目指そう。完走するたびに「マイ貯金箱」にお金が貯まるよ。目指せ、伝説の億万長者！"
    },
    "en": {
      "title": "New game: Money Catch Gate!",
      "body": "Steer two gates to catch coins, bills and gems. Dodge bombs and see how much you can save in 60 seconds! Finish each round to add your earnings to My Savings. Can you earn the Legendary Billionaire title?"
    }
  },
  {
    date: "2026-12-20", category: "game", url: "/ot-jump/",
    related: { url: "/records/", ja: "完走記録ランキング", en: "Leaderboard" },
    ja: {
      title: "新作アクション『ワンタップ・ジャンプ』を公開しました！（42.195km完走タイムアタック＆記録ページ実装）",
      body: "累計42.195kmの完走タイムを競うハイスピード・ワンタップアクション『ワンタップ・ジャンプ』を追加しました。途中経過の自動保存や、完走タイムを仮の名前で登録できる「完走記録ランキング」ページも公開しています。"
    },
    en: {
      title: 'New Game Released: "ONE-TAP JUMP" (42.195km Marathon Time Attack & Leaderboard)',
      body: 'Play "ONE-TAP JUMP", a high-speed one-tap action game where you race to finish a 42.195km marathon! Includes auto-save progress and a new Leaderboard page to register your clear times.'
    }
  },
  {
    date: "2026-12-18", category: "game", url: "/games/keyopen/",
    ja: {"title":"新作ゲーム『カギを開けろ』を公開しました！","body":"光の針がターゲットに重なる瞬間にタップして、金庫のカギを開けましょう。成功するたびに針が逆回転し、スピードが上がります。"},
    en: {"title":"Unlock the Vault is here!","body":"Tap when the glowing hand reaches the target. Each hit reverses the hand and speeds it up."}
  },
  {
    date: "2026-12-17", category: "crossword", url: "/games/crossword/vol2/",
    ja: {"title":"新作『Vol.2 ひらめきパズル｜なぞなぞパズル』を公開しました！","body":"やわらかい頭で解く言葉遊びクロスワードです。"},
    en: {"title":"New in Vol. 2: Riddle Crosswords!","body":"Think sideways to solve these Japanese word puzzles."}
  },
  {
    date: "2026-12-16", category: "crossword", url: "/games/crossword/",
    ja: {"title":"クロスワード専用ページを公開し、第1弾『Vol.1 カナ日和』を追加しました","body":"7×7マスのカタカナクロスワードを全5ステージ楽しめます。"},
    en: {"title":"Crosswords are here with Vol. 1: Kana Days","body":"Solve five Japanese crosswords on 7×7 grids using katakana."}
  },
  {
    date: "2026-12-15", category: "game", url: "/games/achichi/",
    ja: {"title":"Vol.10「Achichi」を公開しました","body":"小さな「胚」を育てて成長を見守る生物観察ゲームです。1日2回のエサやりと環境選びで、4種類のうちどの生き物に進化するかが決まります。"},
    en: {"title":"Vol. 10: Achichi is here","body":"Raise a tiny embryo. Feed it twice a day and choose its habitat to see which of four creatures it becomes."}
  },
  {
    date: "2026-12-13", category: "site", url: null,
    ja: {"title":"ゲームURLの統合とデータ引き継ぎに関するお知らせ","body":"サイト内の快適性向上のため、Vol.1〜Vol.6のゲームURLを pockeme.com 内に統合しました。仕様上、旧URLで保存されていたハイスコアや進行データは新しいURLへ引き継がれませんので、あらかじめご了承ください。"},
    en: {"title":"New game URLs and saved progress","body":"We moved games 1–6 to pockeme.com. High scores and progress saved at the old addresses do not carry over to the new ones."}
  },
  {
    date: "2026-12-11", category: "game", url: "/unchi-buriburi/",
    ja: {"title":"Vol.8「絶叫！うんちブリブリ」を公開しました","body":"恐怖BGMの中、左右に揺れながら落ちるウンチをよけるスリル満点の回避アクションゲームを追加しました。"},
    en: {"title":"Vol. 8: Poop Panic! is here","body":"Dodge falling poop as it sways from side to side to a spooky soundtrack."}
  },
  {
    date: "2026-12-09", category: "game", url: "/games/grid-duel/",
    ja: {"title":"Vol.7「光路 / GRID DUEL」を公開しました","body":"光の軌跡でAIの進路をふさぐ陣取り対戦アクションゲームを追加しました。"},
    en: {"title":"Vol. 7: Grid Duel is here","body":"Use a trail of light to cut off your AI opponent and claim territory."}
  },
  {
    date: "2026-12-06", category: "game", url: "/games/cat-merge/",
    ja: {"title":"Vol.6「Cat-marge（猫マージパズル）」を公開しました","body":"同じ猫を合体させて次の猫を見つけていく合体パズルゲームを追加しました。"},
    en: {"title":"Vol. 6: Cat Merge is here","body":"Match identical cats to discover the next cat in the collection."}
  },
  {
    date: "2026-12-05", category: "game", url: "/games/merge-puzzle/",
    ja: {"title":"Vol.5「マージパズル（2048）」を公開しました","body":"同じ数字のタイルを合体させて2048を目指す数字合体パズルを追加しました。"},
    en: {"title":"Vol. 5: Merge Puzzle (2048) is here","body":"Combine tiles with the same number and see if you can reach 2048."}
  },
  {
    date: "2026-12-04", category: "game", url: "/games/stack-shift/",
    ja: {"title":"Vol.4「stack-shift（ブロック重ね）」を公開しました","body":"タイミングよくブロックを重ねて高さを競うブロック積みパズルを追加しました。"},
    en: {"title":"Vol. 4: Stack Shift is here","body":"Time each drop to stack the blocks as high as you can."}
  },
  {
    date: "2026-12-03", category: "game", url: "/games/fruit-drop/",
    ja: {"title":"Vol.3「果実ドロップ（果実落とし）」を公開しました","body":"同じフルーツをぶつけて大きく進化させる物理演算パズルゲームを追加しました。"},
    en: {"title":"Vol. 3: Fruit Drop is here","body":"Bring matching fruits together to grow bigger ones in this physics puzzle."}
  },
  {
    date: "2026-12-01", category: "game", url: "/games/yoiyami-dungeon/",
    ja: {"title":"Vol.2「宵闇の迷宮（3×3ローグライト）」を公開しました","body":"3×3マスのダンジョンを突き進む手軽な本格ローグライトRPGを追加しました。"},
    en: {"title":"Vol. 2: The Dusk Labyrinth is here","body":"Explore a 3×3 dungeon in this quick roguelite RPG."}
  },
  {
    date: "2026-12-01", category: "game", url: "/games/quick-reversi/",
    ja: {"title":"Vol.1「クイックリバーシ」＆Pockeme（ポケミー）を公開しました","body":"スキマ時間にサッと遊べる無料ブラウザゲーム集「Pockeme（ポケミー）」と、1分決着のスピードリバーシを公開しました。"},
    en: {"title":"Pockeme launches with Vol. 1: Pockeme Quick Reversi","body":"Pockeme brings you free browser games for short breaks. Start with a one-minute match of Pockeme Quick Reversi."}
  }
];
