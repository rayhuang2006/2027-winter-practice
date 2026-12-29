# 寒假練習簿

[開啟練習簿](https://rayhuang2006.github.io/2027-winter-practice/) · [第一週講義](week01/01-lesson.md)

每人先選自己的名字。A 是 bosenda，B 是 Jz_Bacon，C 是袁凱立。三個人各寫共同 3 題和個人 6 題。排行榜只算自己的指定題，同分並列。切換題單可以加練，額外完成會顯示在各題下方。學長可以選段祺瑞打斷奇瑞、luke 或 i.am.t。「其他」可自填留言署名。

留言板按週分開，逐題討論依週次與題號分開。進度與留言公開，選名不驗證身分，請只勾自己的進度，不要填個資。頁面每 10 秒讀取更新。舊版本機資料不會自動公開。

## 更新

編輯 week01 至 week06 底下的 01-lesson.md 和 02-practice.md。題單格式沿用第一週，題號在同週內必須唯一，已使用的題號不要換給別題。日期填在 board/dates.json 的六個欄位。教師筆記請留在本機。

用 Python 3、Pandoc 和 Node.js 24 以上執行

```sh
python3 board/build.py
(cd board && node test.mjs)
cp board/dist/index.html index.html
```

main 存原始碼，gh-pages 根目錄用 board/dist/index.html 和 .nojekyll。board/serve.mjs 僅預覽版面。

## 共用資料

GitHub Pages 提供靜態網頁。共用 API 由獨立的 Worker 和 D1 提供，程式副本在 board/worker.mjs。更新這份副本不會自動重新部署 API。留言保留在資料庫，畫面按週取每串最近 60 則，整週至多 1500 則。題目請用英數字、點、底線或連字號作為代碼，長度至多 20 字。

## 第一堂課

[學生講義](https://rayhuang2006.github.io/2027-winter-practice/#lesson)　[投影簡報](https://rayhuang2006.github.io/2027-winter-practice/#slides-1)　[1C 簽退](https://rayhuang2006.github.io/2027-winter-practice/#checkin)

投影片由 week01/slides.md 產生，單獨一行的三個連字號分頁。鍵盤左右鍵翻頁，Home、End 到首尾。Windows 環境從第 7 頁開始，Mac 從第 9 頁開始，第 11 頁合流。第 25 頁停下來寫 1C。

截圖由瀏覽器轉成 JPEG 後上傳至共用服務的 R2 儲存空間。每個名單選項一張，第一次上傳的瀏覽器保留修改與移除用的憑證。不要清除網站資料或使用無痕模式。截圖和留言公開，無法驗證簽退者的身分。
