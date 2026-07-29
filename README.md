# 黃弘林｜太平洋房屋 個人形象網站

三峽北大特區・鶯歌不動產顧問的個人介紹網站。純靜態網頁（HTML / CSS / JavaScript），無需建置工具。

## 網站架構

1. **形象照 Hero** — 個人形象照與標語
2. **服務區域** — 三峽北大特區、鶯歌；電梯大樓／透天／公寓
3. **戰績** — 服務年資與成交件數
4. **服務項目** — 資產配置、稅務諮詢、不動產買賣
5. **預約諮詢** — 表單導向 LINE 諮詢

## 檔案說明

| 路徑 | 用途 |
|---|---|
| `index.html` | 網站主體與 SEO meta、結構化資料 |
| `css/style.css` | 樣式與品牌配色 |
| `js/main.js` | 選單、表單送出、年份 |
| `images/profile-photo.png` | 形象照（已去背） |

## 修改內容

- **聯絡資訊、服務項目文字**：直接編輯 `index.html`
- **品牌配色**：`css/style.css` 最上方的 `:root` 變數

```css
:root {
  --pacific-primary-red: #E00000;
  --pacific-secondary-brown: #231815;
  --pacific-highlight-pink: #EE828A;
  --pacific-highlight-light: #F5C0C4;
  --pacific-white: #FFFFFF;
}
```

## 本機預覽

```bash
python3 -m http.server 5173
```

開啟 http://localhost:5173
