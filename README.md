# Interval Timer (PWA)

Vite + React + TypeScript で作っています。

```
npm install
npm run storybook   # 部品と画面を http://localhost:6006 で見る
npm run dev         # アプリを動かす
npm test            # 計算とタイマーのテスト
npm run build       # 型を確認して dist/ に出力する
```

- `src/core/`: プランの計算とタイマー (画面や時刻に依存しない関数)
- `src/components/`、`src/screens/`: 部品と画面。props だけで表示が決まる
- `src/tokens.css`: 色、角丸、字間、文字の大きさ。Storybook の Controls の「Tokens」で試し、決まった値をここに書く

## 使い方

- ホームにはプリセット一覧、終了時刻、START だけを置いています。行をタップして選び、START で始めます。
- 選んだ行の鉛筆ボタンで、名前を付け、作業・休憩・サイクルを ± で変えます。`+ NEW` で新しいプリセットを作ります。
- 編集画面の右上のゴミ箱で削除します。直後に「UNDO」で戻せます。
- 実行中の ✕ は、警告を出してから終了します。直後に「RESUME」で戻せます。
- 実行中にページを更新したり閉じたりしても、開き直すと続きから始まります。閉じている間も時間は進みます (一時停止中は進みません)。更新した後の音は、ブラウザによっては画面を一度タップするまで鳴りません。
- プランは「作業 → 休憩」の繰り返しで、最後の休憩は省きます。
- プリセットと実行中のタイマーはこの端末の localStorage に保存します。

## URL でプリセットを渡す

```
https://<user>.github.io/<repo>/?plan=w25,r5&x=4
```

- `plan`: `w作業,r休憩` の 1 組だけです。数字は分、末尾 `s` は秒 (例 `w30s,r10s`)
- `x`: 繰り返し回数 (省略時 1)

開くと、同じプリセットを選びます。なければ追加して選びます。音と画面常時表示はブラウザの仕様でユーザー操作が必要なため、自動開始はしません。

## GitHub Pages へのデプロイ

`main` に push すると、GitHub Actions がテストとビルドをして公開します。リポジトリの Settings → Pages → Source は「GitHub Actions」にしておきます。
