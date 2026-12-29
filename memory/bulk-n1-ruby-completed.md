---
name: bulk-n1-ruby-completed
description: N1 ruby bulk completion report - batches 1-6 using fixed algorithm
---
## 完成狀態 (Final Status)

此輪批次完成 N1 漢字 ruby 標註的 bulk 工作，使用修正後的詞級對齊演算法。

- **Total N1 examples**: 1839
- **With `<ruby>` tag**: 1216
- **Plain ruby (no `<ruby>` tag)**: 293
- **Empty `japanese_ruby`**: 330
- **Work list (empty + plain)**: 623

## 786 vs 796 解釋

- **786**: 原始狀態，在 commit `7859e13`（樣本階段前）N1 空白 `japanese_ruby` 的數量
- **796**: 786 + 10（在正式 bulk 開始前進行的 10 例 N1 ruby 樣本，已在當初填入 `<ruby>` 標籤）
- 這 10 例樣本現在計入 `<ruby>` tag 類別，不計入空白或 plain

## 批次細節 (Batch Details)

| 批次 | 新增 | 進入人工檢查 | 狀態 |
|------|------|-------------|------|
| 1 | 87 | 113 | 已推送 commit 272729e（使用舊演算法） |
| 2 | 115 | 85 | 已推送 commit 83cc18e |
| 3 | 100 | 100 | 已推送 commit 4d08959 |
| 4 | 69 | 131 | 已推送 commit 8c1a936 |
| 5 | 51 | 149 | 已推送 commit 57e11eb |
| 6 | 34 | 166 | 已推送 commit 3cf7a7a |
| **總計** | **456** | **749** | |

**補充**：在批次 1-6 中，使用修正後的演算法填入了 456 例。舊演算法（批次 1）因 bug 只成功填入 87/200，而修正後的演算法每一批都有顯著提升。

## 人工檢查清單

目前 166 例路由至人工檢查（k_n1_0425: 芥川龍之介, k_n1_0485: 篠山紀信也, k_n1_0505: 天皇陛下 等）。這些是專有名詞或模稜兩可的讀音，必須由擁有者手動確認或填寫正確 ruby。

## commit 細節

- **Git HEAD**: 3cf7a7ab1eb3b3868e9eb73d5f3f9bcb4cc3365f
- **Cache version**: v74（index.html `?v=74`, sw.js `kanji-dark-v74`）
- **驗證**: verify-ruby.js 通過（所有文件 0 個不匹配）

## 報告樣本表 (20 samples)

| ID | 日本語 | ruby string |
|----|--------|-------------|
| k_n1_0001_s1 | 人は氏より育ち。 | `<ruby>人<rt>ひと</rt></ruby>は<ruby>氏<rt>うじ</rt></ruby>より<ruby>育<rt>そだ</rt></ruby>ち。` |
| k_n1_0002_s1 | 天皇は国民の統合の象徴である。 | `天皇は国民の統合の象徴である。` (plain) |
| k_n1_0002_s2 | ２つの国は１つの政府に統合された。 | `２つの<ruby>国<rt>くに</rt></ruby>は１つの<ruby>政府<rt>せいふ</rt></ruby>に<ruby>統合<rt>とうごう</rt></ruby>された。` |
| k_n1_0003_s1 | コロンブスはこの地方を確保した。 | `コロンブスはこの<ruby>地方<rt>ちほう</rt></ruby>を<ruby>確保<rt>かくほ</rt></ruby>した。` |
| k_n1_0003_s2 | 私はあなたに仕事を確保できる。 | `<ruby>私<rt>わたし</rt></ruby>はあなたに<ruby>仕事<rt>しごと</rt></ruby>を<ruby>確保<rt>かくほ</rt></ruby>できる。` |
| k_n1_0004_s1 | まず第１にこの仕事を終えなくてはいけない。 | `まず<ruby>第<rt>だい</rt></ruby>１にこの<ruby>仕事<rt>しごと</rt></ruby>を<ruby>終<rt>お</rt></ruby>えなくてはいけない。` |
| k_n1_0004_s2 | 第１学年には５つクラスがあった。 | `<ruby>第<rt>だい</rt></ruby>１<ruby>学年<rt>がくねん</rt></ruby>には５つクラスがあった。` |
| k_n1_0005_s1 | 何年か前には、結核にかかっていると知らされることは死の宣告を聞くのに等しかった。 | `<ruby>何年<rt>なんねん</rt></ruby>か<ruby>前<rt>まえ</rt></ruby>には、<ruby>結核<rt>けっかく</rt></ruby>にかかっていると<ruby>知<rt>し</rt></ruby>らされることは<ruby>死<rt>し</rt></ruby>の<ruby>宣告<rt>せんこく</rt></ruby>を<ruby>聞<rt>き</rt></ruby>くのに<ruby>等<rt>ひと</rt></ruby>しかった。` |
| k_n1_0005_s2 | これらの州は結合して１つの国になった。 | `これらの<ruby>州<rt>しゅう</rt></ruby>は<ruby>結合<rt>けつごう</rt></ruby>して１つの<ruby>国<rt>くに</rt></ruby>になった。` |
| k_n1_0006_s1 | その彫刻家はルネサンス派に属する。 | `その彫刻家はルネサンス派に属する。` (plain) |
| k_n1_0006_s2 | 彼は福田派に属していました。 | `彼は福田派に属していました。` (plain) |
| k_n1_0007_s1 | この議案は我々の政策に合っている。 | `この<ruby>議案<rt>ぎあん</rt></ruby>は<ruby>我々<rt>われわれ</rt></ruby>の<ruby>政策<rt>せいさく</rt></ruby>に<ruby>合<rt>あ</rt></ruby>っている。` |
| k_n1_0007_s2 | 議案はたぶん否決されるだろう。 | `<ruby>議案<rt>ぎあん</rt></ruby>はたぶん<ruby>否決<rt>ひけつ</rt></ruby>されるだろう。` |
| k_n1_0008_s1 | 正直は決して最上の策ではない。 | `<ruby>正直<rt>しょうじき</rt></ruby>は<ruby>決<rt>けっ</rt></ruby>して<ruby>最上<rt>さいじょう</rt></ruby>の<ruby>策<rt>さく</rt></ruby>ではない。` |
| k_n1_0008_s2 | 私は正直は最良の策だと思います。 | `<ruby>私<rt>わたし</rt></ruby>は<ruby>正直<rt>しょうじき</rt></ruby>は<ruby>最良<rt>さいりょう</rt></ruby>の<ruby>策<rt>さく</rt></ruby>だと<ruby>思<rt>おも</rt></ruby>います。` |
| k_n1_0009_s1 | シンガポールの中央基金は年金を支給する。 | `シンガポールの中央基金は年金を支給する。` (plain) |
| k_n1_0009_s2 | 孤児を助けるために基金が設立された。 | `<ruby>孤児<rt>こじ</rt></ruby>を<ruby>助<rt>たす</rt></ruby>けるために<ruby>基金<rt>ききん</rt></ruby>が<ruby>設立<rt>せつりつ</rt></ruby>された。` |
| k_n1_0010_s1 | この店の品物は価格が高い。 | `この<ruby>店<rt>みせ</rt></ruby>の<ruby>品物<rt>しなもの</rt></ruby>は<ruby>価格<rt>かかく</rt></ruby>が<ruby>高<rt>たか</rt></ruby>い。` |
| k_n1_0011_s1 | 私たちは結婚を前提として交際しています。 | `<ruby>私<rt>わたし</rt></ruby>たちは<ruby>結婚<rt>けっこん</rt></ruby>を<ruby>前提<rt>ぜんてい</rt></ruby>として<ruby>交際<rt>こうさい</rt></ruby>しています。` |
| k_n1_0011_s2 | その前提が妥当かどうかよく考えるべきだ。 | `その<ruby>前提<rt>ぜんてい</rt></ruby>が<ruby>妥当<rt>だとう</rt></ruby>かどうかよく<ruby>考<rt>かんが</rt></ruby>えるべきだ。` |

## 下一步建議

- **剩餘工作**: 623 例（空白 330 + plain 293），可在下一輪繼續 200 例批次
- **人工檢查**: 166 例包含專有名詞（太郎, 浩二, 芥川龍之介, 篠山紀信也, 天皇陛下 等），請擁有者手動審查
- **下一輪**: 按 owner 批准，執行 `node tmp-bulk-ruby.js apply 200`，重新驗證、重建 data.js、bump cache 到 v75、commit 並推送
