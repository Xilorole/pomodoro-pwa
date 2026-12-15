# インターバルタイマー (PWA)

ビルド不要の静的ファイルだけで動きます (`index.html` / `sw.js` / `manifest.webmanifest` / `icons/`)。

## URL でスケジュールを渡す

```
https://<user>.github.io/<repo>/?plan=w25,r5&x=4
```

- `plan`: `w`=運動(緑)、`r`=休憩(黄)。数字は分、末尾 `s` は秒 (例 `w30s,r10s`)
- `x`: 全体の繰り返し回数 (省略時 1)

URL を開くと設定が入った状態で止まっているので、スタートを押して始めます。
音と画面常時表示はブラウザの仕様でユーザー操作が必要なため、自動開始はしません。

## GitHub Pages へのデプロイ

1. このフォルダを GitHub リポジトリに push する
2. Settings → Pages → Branch を `main` / `(root)` にして保存する
3. 表示された URL をスマホで開き、ホーム画面に追加する
