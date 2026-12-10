export const recruitmentCompany = {
  annualSales: "270億円",
  employeeCount: "正社員180名"
};

export const workplaces = {
  hadano: "秦野工場（神奈川県秦野市）",
  hiratsuka: "平塚工場（神奈川県平塚市）",
  showroom: "鍵盤楽器ショールーム（神奈川県平塚市）"
};

export const jobs = [
  {
    url: "graduate.html", track: "新卒採用", name: "楽器製造・調整スタッフ", location: workplaces.hadano,
    summary: "楽器の組み立てと出荷前の調整を担当します。",
    conditions: "2027年3月に大学・専門学校などを卒業見込みの方",
    terms: "正社員、入社時研修あり", documents: "履歴書、卒業見込証明書", deadline: "2027-02-26",
    responsibilities: [
      ["部品の確認", "木部や金具が仕様に合っているかを作業前に確かめます。"],
      ["組み立て・調整", "担当工程で部品を取り付け、楽器の弾きやすさを整えます。"],
      ["出荷前の記録", "音や外観の確認結果を残し、次の担当者に引き継ぎます。"]
    ],
    related: ["internship-craft.html", "製造・調整の仕事体験を見る"]
  },
  {
    url: "graduate-web.html", track: "新卒採用", name: "Web・UIデザイン職", location: workplaces.hadano,
    summary: "商品検索や比較画面の設計と、ユーザビリティ評価を担当します。",
    conditions: "2028年3月に大学・大学院・専門学校などを卒業・修了見込みの方",
    terms: "正社員、入社時研修あり", documents: "履歴書、制作物や授業で取り組んだ課題（任意）", deadline: "2027-06-30",
    responsibilities: [
      ["使い方を調べる", "商品を探す人がどの情報で迷うか、テストや問い合わせから調べます。"],
      ["画面を設計する", "楽器の仕様、音のサンプル、在庫や販売店を見つけやすい画面に整えます。"],
      ["改善を確かめる", "試作画面を利用者に操作してもらい、結果をもとにチームで修正します。"]
    ],
    related: ["internship-web-ui.html", "Web・UIの実務体験を見る"]
  },
  {
    url: "mid-career.html", track: "中途採用", name: "楽器修理スタッフ", location: workplaces.hiratsuka,
    summary: "弦楽器や管楽器の点検、修理と調整を担当します。",
    conditions: "弦楽器または管楽器の修理・調整の実務経験", conditionLabel: "必要な経験",
    terms: "正社員、経験に応じて待遇を決定", documents: "履歴書、職務経歴書",
    responsibilities: [
      ["症状の確認", "受付時の相談内容と楽器の状態を照らし合わせます。"],
      ["修理・調整", "保管や使用の状況を踏まえて、必要な作業と期間を担当者に伝えます。"],
      ["返却前の検査", "作業後に音や動作を確認し、メンテナンスの要点を記録します。"]
    ],
    related: ["graduate.html", "新卒採用を見る"]
  },
  {
    url: "graduate-content.html", track: "新卒採用", name: "ECコンテンツ制作職", location: workplaces.hadano,
    summary: "楽器の写真、商品説明、比較用の仕様情報を制作します。",
    conditions: "2028年3月に大学・大学院・専門学校などを卒業・修了見込みの方",
    terms: "正社員、撮影と商品登録の研修あり", documents: "履歴書、写真・文章などの制作例（任意）", deadline: "2027-06-30",
    responsibilities: [
      ["掲載素材を作る", "楽器の形や素材が伝わるように写真を撮り、見せる順番を考えます。"],
      ["仕様を整理する", "担当者と型番や付属品を確認し、商品説明に反映します。"],
      ["公開前に点検する", "価格、在庫、配送区分などの表示が製品資料と合うか確認します。"]
    ],
    related: ["internship-ec-content.html", "EC商品ページ制作の実務体験を見る"]
  },
  {
    url: "graduate-quality.html", track: "新卒採用", name: "品質評価スタッフ", location: workplaces.hiratsuka,
    summary: "楽器の音や使い心地を評価し、出荷前の品質を確かめます。",
    conditions: "2028年3月に大学・大学院・専門学校などを卒業・修了見込みの方",
    terms: "正社員、検査手順の研修あり", documents: "履歴書、卒業見込証明書", deadline: "2027-06-30",
    responsibilities: [
      ["検査する", "確認項目に沿って音、動作、外観を調べます。"],
      ["傾向を調べる", "記録を比較し、繰り返し見つかる不具合や調整箇所を整理します。"],
      ["改善につなげる", "結果を製造担当に伝え、調整後に同じ手順でもう一度確認します。"]
    ],
    related: ["internship-quality.html", "音と品質検査の実務体験を見る"]
  },
  {
    url: "showroom-career.html", track: "中途採用", name: "ショールーム接客スタッフ", location: workplaces.showroom,
    summary: "来店者の用途や予算を聞き、試奏とモデル選びをサポートします。",
    conditions: "販売または接客の経験がある方", conditionLabel: "必要な経験",
    terms: "正社員、取扱楽器の研修あり", documents: "履歴書、職務経歴書",
    responsibilities: [
      ["用途を聞く", "練習の場所、使いたい機能、予算を聞き取ります。"],
      ["試奏を案内する", "候補の機種を比較できるように準備し、違いを説明します。"],
      ["購入後を案内する", "配送や設置、修理受付について、必要な窓口を案内します。"]
    ],
    related: ["internship-showroom.html", "ショールーム接客の実務体験を見る"]
  }
];

export const internshipCourses = [
  {
    id: "web-ui", name: "Web・UIの実務体験", format: "実務体験", location: workplaces.hadano,
    start: "2026-12-21", end: "2026-12-25", days: 5, time: "10:00〜16:00",
    summary: "社員と一緒に楽器サイトを評価し、商品検索や比較画面の改善案を考えます。",
    preparation: "普段使うWebサイトで、商品を探すときに分かりやすい例を一つ選んでおきます。",
    belongings: "筆記用具。作業用PCは会場に用意します。",
    outcome: "操作の観察メモ、検索画面または商品比較画面の改善案。",
    activities: [
      ["1日目", "サイト運営チームと商品検索の課題を確認する"],
      ["2〜3日目", "検索と商品比較を実際に操作し、迷いやすい箇所を整理する"],
      ["4〜5日目", "改善画面の案を作り、社員のレビューを受ける"]
    ]
  },
  {
    id: "craft", name: "楽器製造・調整の仕事体験", format: "見学・実習", location: workplaces.hadano,
    start: "2026-12-22", end: "2026-12-22", days: 1, time: "10:00〜16:00",
    summary: "製造ラインを見学し、スタッフとともに楽器の点検や調整を体験します。",
    preparation: "身近な楽器を一つ思い浮かべ、部品や音について知りたいことを考えます。",
    belongings: "筆記用具、動きやすい服装、つま先が覆われた靴。",
    outcome: "組み立てから出荷検査までの工程メモと、点検で見つけた気づき。",
    activities: [
      ["午前", "工場を見学し、組み立てと出荷検査の流れを学ぶ"],
      ["午後", "スタッフの指導で音や外観を点検し、結果を振り返る"]
    ]
  },
  {
    id: "planning", name: "楽器の商品企画", format: "グループ演習", location: workplaces.hiratsuka,
    start: "2027-01-18", end: "2027-01-22", days: 5, time: "10:00〜16:00",
    summary: "練習用の課題をもとに、楽器のアイデアをチームで企画します。",
    preparation: "楽器を使う場面を一つ選び、使う人が困りそうな点を考えます。",
    belongings: "筆記用具。試作に使う画材と材料は会場に用意します。",
    outcome: "利用場面を説明する企画シートと簡単な試作品。",
    activities: [
      ["1〜2日目", "課題に合う利用者と使い方を整理する"],
      ["3〜4日目", "チームで企画案を組み立て、簡単な試作品を作る"],
      ["5日目", "企画を発表し、担当者の意見を聞く"]
    ]
  },
  {
    id: "ec-content", name: "EC商品ページ制作", format: "実務体験", location: workplaces.hadano,
    start: "2026-12-16", end: "2026-12-18", days: 3, time: "10:00〜16:00",
    summary: "撮影と商品説明を担当する社員と、楽器の商品ページの下書きを作ります。",
    preparation: "気になる楽器の商品ページを一つ選び、購入前に知りたい情報をメモします。",
    belongings: "筆記用具。撮影機材と編集用PCは会場に用意します。",
    outcome: "撮影カットの案と、仕様・付属品・用途をまとめた商品説明。",
    activities: [
      ["1日目", "製品資料を読み、撮影する箇所と伝える特徴を決める"],
      ["2日目", "写真を撮り、用途や付属品が伝わる商品説明を書く"],
      ["3日目", "商品ページを組み、社員と写真・表記・仕様を確認する"]
    ]
  },
  {
    id: "quality", name: "音と品質検査の実務体験", format: "実務体験", location: workplaces.hiratsuka,
    start: "2027-01-25", end: "2027-01-29", days: 5, time: "10:00〜16:00",
    summary: "品質評価スタッフと音や動作を確認し、検査結果の違いを記録します。",
    preparation: "同じ楽器でも音の聞こえ方が変わる場面を一つ考えます。",
    belongings: "筆記用具、動きやすい服装、つま先が覆われた靴。",
    outcome: "検査記録と、音や動作の違いを説明する短いレポート。",
    activities: [
      ["1日目", "検査項目を確認し、音と動作の記録方法を学ぶ"],
      ["2〜3日目", "スタッフと複数の楽器を確認して結果を比較する"],
      ["4〜5日目", "確認結果をまとめ、検査で改善できる点を共有する"]
    ]
  },
  {
    id: "showroom", name: "ショールーム接客の実務体験", format: "実務体験", location: workplaces.showroom,
    start: "2027-11-18", end: "2027-11-19", days: 2, time: "10:00〜16:00",
    summary: "鍵盤楽器の試奏案内に同席し、用途に合う機種を提案する流れを学びます。",
    preparation: "電子ピアノを選ぶときに質問したい内容を二つ考えます。",
    belongings: "筆記用具、動きやすい服装。",
    outcome: "来店時の質問を整理したシートと、候補機種の比較メモ。",
    activities: [
      ["1日目", "試奏の準備と案内に同席し、用途や予算の聞き方を学ぶ"],
      ["2日目", "相談例から機種を絞り、比較と配送案内をスタッフと練習する"]
    ]
  }
];
