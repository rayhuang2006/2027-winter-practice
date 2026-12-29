# 寒假練習簿

[課程網站](https://rayhuang2006.github.io/2027-winter-practice/) · [第一週講義](week01/01-lesson.md) · [分組題單](week01/02-practice.md)

選 A、B、C 其中一組就有共同題和自己的題目。D 是學長示範。點題名開 Codeforces，做完自行打勾。GitHub Pages 上的勾選和筆記只保存在目前瀏覽器。每週挑一題帶著測資來講。

## 更新課程

在對應的 week01 至 week06 資料夾編輯 01-lesson.md 和 02-practice.md。題單格式沿用第一週，題號同一週內不可重複。日期填在 board/dates.json 的六個欄位。教師筆記請留在本機。

使用 Python 3、Pandoc 和 Node.js 24 以上執行以下指令。發布分支 gh-pages 只需要產生的 index.html 和 .nojekyll。

```sh
python3 board/build.py
(cd board && node test.mjs)
cp board/dist/index.html index.html
git add index.html board/ week*/01-lesson.md week*/02-practice.md
git commit -m "Update weekly practice"
git push origin main
```

若要手動更新發布分支，把 board/dist/index.html 的內容放到 gh-pages 根目錄的 index.html，保留 .nojekyll。

## 可選的共用模式

在持久化主機執行 node board/serve.mjs，預設使用 http://127.0.0.1:8787 和工作目錄的 board.sqlite。可設定 HOST、PORT、DB。共用模式允許所有訪客留言和修改任何組別的勾選，適合小班在受信任的網路使用。GitHub Pages 不會執行這個服務。
