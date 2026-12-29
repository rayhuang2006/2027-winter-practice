# 第一次用 C++ 拿到 Accepted

今天每個人都要在自己的電腦上跑測資，親手送出 [Assiut 1C](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C)，再到頁尾貼上 Codeforces 的通過截圖。

| 上課時間 | 這段結束時，你能做到什麼？ |
|---|---|
| 0:00–0:20 | 分別登入 CSES 和 Codeforces，找到今天的題目 |
| 0:20–1:00 | 在 VS Code 用 CPH 跑過一筆測資 |
| 1:00–1:10 | 休息 |
| 1:10–2:15 | 從空白檔案寫出 C++，能讀數字、做判斷、跑迴圈 |
| 2:15–2:25 | 休息 |
| 2:25–3:00 | 實作 1C、提交、查看判題結果、截圖簽退 |

## 01　註冊 CSES

1. 開啟 [CSES 註冊頁](https://cses.fi/register/)。填 Username、Password 和 Password again。下方姓名、信箱等欄位依需要填。
2. 完成註冊後登入，打開 [Problem Set](https://cses.fi/problemset/)，找到 Introductory Problems。
3. 任選一題，找出 Input、Output、Constraints 和 Example。先不用提交。以後我們會在這裡練排序與 DP。

**確認**　你能看到自己的帳號，重新開啟題庫也能找到題目。

## 02　註冊 Codeforces

1. 開啟 [Codeforces 註冊頁](https://codeforces.com/register)。如果已經有帳號，直接選 Enter 登入。Handle 是同學會看到的使用者名稱。
2. 照頁面完成註冊與信箱驗證。若收不到信，檢查地址、垃圾郵件和驗證提示。
3. 打開 [Assiut 新人訓練群組](https://codeforces.com/group/MWSDmqGsZm)，若頁面要求加入，先依指示加入。進 [Sheet 1](https://codeforces.com/group/MWSDmqGsZm/contest/219158)，選 **C. Simple Calculator**。
4. 找到提交入口和 My Submissions。用平常的練習模式即可。今天的「1C」是第 1 份題單的 C 題，直接點課程連結最準。

**確認**　畫面上有你的 Handle，題目是 Simple Calculator。把分頁留著，等一下用來匯入範例。

## 03　讓 VS Code 找到編譯器

先從 [VS Code 官網](https://code.visualstudio.com/download) 安裝桌面版。在電腦上建立 `winter/week01`，用 File 選單的 Open Folder 打開這個資料夾。每題存成一個 `.cpp` 檔。可以先安裝 Microsoft 的 C/C++ 擴充套件提供補字與錯誤提示，編譯器仍需另外安裝。

**下面兩條路只做一條。** 已經有 GNU GCC 的人先試版本和範本，成功就直接跳到第 04 節。

### Windows 10／11（一般 Intel、AMD 64 位元電腦）

1. 從 [MSYS2](https://www.msys2.org/) 安裝 x86_64 版。以下假設保留預設資料夾 `C:\msys64`。在開始功能表打開 **MSYS2 UCRT64**。
2. 在 **UCRT64** 執行 `pacman -Syu`。如果更新要求關閉視窗，重新開 UCRT64 再跑一次，直到完成。
3. 在同一種終端機貼上下面的指令。詢問套件編號時按 Enter 採用全部，再按 Y 確認。

```bash
pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain
```

4. 在 Windows 搜尋「編輯您帳戶的環境變數」。選使用者變數的 Path，按「編輯」、「新增」，填 `C:\msys64\ucrt64\bin`。若自訂安裝位置就改前段路徑，保留原有項目。
5. 關閉所有 VS Code 視窗再重開。從 Terminal 選 New Terminal，在 **PowerShell** 執行以下兩行。

```powershell
where.exe g++
g++ --version
```

預期第一個位置是 `C:\msys64\ucrt64\bin\g++.exe`。若有多個版本，記下 UCRT64 這一個的完整路徑，稍後指定給 CPH。

[Windows 安裝說明](https://code.visualstudio.com/docs/cpp/config-mingw)　[MSYS2 更新說明](https://www.msys2.org/docs/updating/)

### macOS（Apple Silicon 與 Intel）

1. 開啟「終端機」，執行 `xcode-select --install`。若提示已經安裝，可以繼續，否則等安裝完成。
2. 執行 `brew --version`。找不到指令時，依 [Homebrew 官網](https://brew.sh/) 安裝。照安裝結尾的 **Next steps** 設好 shell，再開新終端機確認 `brew --version` 成功。
3. 安裝 GNU GCC，列出實際可用的 C++ 編譯器。

```bash
brew install gcc
ls "$(brew --prefix gcc)"/bin/g++-*
```

4. 複製輸出中檔名為 `g++-數字` 的完整路徑。以下用自動找路徑的寫法，請在同一個終端機依序執行。

```bash
CXX="$(ls "$(brew --prefix gcc)"/bin/g++-[0-9]* | head -n 1)"
echo "$CXX"
"$CXX" --version
```

**確認**　版本資訊顯示 GCC。Mac 的 `/usr/bin/g++` 可能執行 Apple Clang，它通常沒有這堂課用的 `bits/stdc++.h`。CPH 要填 `echo "$CXX"` 印出的實際路徑，不能直接填 `$CXX`。不用改動系統編譯器。

[macOS 開發工具](https://code.visualstudio.com/docs/cpp/config-clang-mac)　[Homebrew GCC](https://formulae.brew.sh/formula/gcc)

## 04　安裝 CPH，先驗證環境

**VS Code 端**　打開 Extensions，安裝 [Competitive Programming Helper (cph)](https://marketplace.visualstudio.com/items?itemName=DivyanshuAgrawal.competitive-programming-helper)。開啟 Settings，依序搜尋下列設定。在圖形介面填值，不用加引號。

| 設定 | Windows | macOS |
|---|---|---|
| `cph.language.cpp.Command` | `g++` 或 UCRT64 的完整執行檔路徑 | 剛才找到的 GNU `g++-數字` 完整路徑 |
| `cph.language.cpp.Args` | `-std=c++17` | `-std=c++17` |

**瀏覽器端**　用 Chrome 或 Firefox，從 [Competitive Companion](https://github.com/jmerle/competitive-companion#readme) 選對應的擴充套件商店安裝，將綠色加號釘在工具列。

**先手動跑一次。** 在 VS Code 新增 `check.cpp`，貼上下面這段並存檔。現在只驗證工具能不能工作，休息後再逐行拆解。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int x;
    cin >> x;
    cout << x + 1 << '\n';
    return 0;
}
```

用命令選擇區（Windows 按 Ctrl + Shift + P，Mac 按 ⇧⌘P）搜尋 `CPH`，選 Run Testcases。手動新增一筆 Input 為 `41`、Expected Output 為 `42` 的測資並執行。改成 `-1` 和 `0` 再跑一次。

**再自動匯入。** 保持 VS Code 開著資料夾，回到 [1C 題目頁](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C) 按綠色加號。回到 VS Code，確認新題目的輸入是 `5 10`。先把題目檔留著。

### 如果卡住了

| 現象 | 先做這件事 |
|---|---|
| 找不到 g++ 或出現 ENOENT | 在 VS Code 的終端機確認版本。重新核對 Command，改填完整路徑，再重開 VS Code |
| 找不到 bits/stdc++.h | 查看實際使用的編譯器。若 GCC 還在安裝，今天的程式可先把第一行換成 `#include <iostream>`，搭配可用的 C++ 編譯器 |
| 綠色加號沒反應 | 確認 VS Code 已打開資料夾、CPH 已啟用，瀏覽器在單題頁。仍失敗就建 `1C.cpp`，用 Run Testcases 手動貼第 09 節的範例 |
| CPH 執行錯誤，想知道問題出在哪 | 存好 `check.cpp`，確認終端機位於該資料夾，直接用下面的兩行測試。執行後輸入 `41` 並按 Enter |

Windows PowerShell

```powershell
g++ -std=c++17 check.cpp -o check.exe
.\check.exe
```

macOS（在設定過 CXX 的同一個終端機）

```bash
"$CXX" -std=c++17 check.cpp -o check
./check
```

## 05　正式開始 C++：基本模板

先關掉 `check.cpp`，從空白檔案打一遍。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    return 0;
}
```

- `#include <bits/stdc++.h>` 一次引入許多 GNU C++ 常用標頭，並非標準 C++ 的一部分。
- `using namespace std;` 讓我們可以把 `std::cin` 寫成 `cin`。
- 執行從 `main` 開始。大括號包住程式區塊，縮排方便人閱讀。宣告和一般運算敘述的最後要有分號。
- `return 0;` 表示正常結束。現在這份程式不會印出任何字。

## 06　先看數值範圍，再選型別

Python 的整數可以隨需要變大。C++ 宣告變數時就要選型別。下面是這堂課常見環境的用法。

| 宣告 | 可以拿來做什麼？ |
|---|---|
| `int n = 3;` | 次數、索引。常見 32 位元，範圍 −2,147,483,648 到 2,147,483,647 |
| `long long total = 0;` | 整數總和、乘積。常見 64 位元，上限約 9.22 × 10¹⁸ |
| `double avg = 3.5;` | 需要小數時常用，浮點數只能近似某些值。`float` 的精度通常較低 |
| `char op = '+';` | 一個字元，使用單引號 |
| `bool ok = true;` | 真或假，另一個值是 `false` |
| `string name = "Ada";` | 一串文字，使用雙引號 |

**先猜**　兩個輸入都能放進 int，它們的乘積也一定放得下嗎？

## 07　cin、cout 與條件判斷

下面的片段都放進 `main` 裡、`return 0;` 前。每個片段分開試。

```cpp
int a, b;
cin >> a >> b;
cout << a << " + " << b << " = " << a + b << '\n';
```

輸入 `8 3`，會印出 `8 + 3 = 11`。把兩個數分到兩行讀，結果也一樣。`cin >>` 讀數字會跳過前面的空白和換行；`cout` 不會幫你補空格。`" + "` 是印出來的字，`a + b` 才是運算。

| 算式 | 結果 | 理由 |
|---|---:|---|
| `7 / 2` | 3 | 整數相除，商朝零截斷 |
| `7.0 / 2` | 3.5 | 有浮點數參與計算 |
| `-7 / 2` | −3 | Python 的 `-7 // 2` 則是 −4 |
| `-7 % 2` | −1 | 商乘除數再加餘數，應等於原數 |

```cpp
int x;
cin >> x;
if (x > 0) {
    cout << "positive\n";
} else if (x < 0) {
    cout << "negative\n";
} else {
    cout << "zero\n";
}
```

`=` 用來賦值，`==` 才是比較。其他比較有 `!=`、`<`、`>`、`<=`、`>=`。邏輯「而且」、「或者」、「否定」分別寫成 `&&`、`||`、`!`。

**試試看**　把條件改成 `0 <= x && x <= 10`。在 C++ 寫成 `0 <= x <= 10` 會先得到 0 或 1 再和 10 比。拿 11 測一次。再想想，判斷奇數時為什麼 `x % 2 != 0` 能處理 −3？

## 08　for 和 while

### 已知有 n 個數

```cpp
int n;
cin >> n;
long long sum = 0;
for (int i = 0; i < n; ++i) {
    int x;
    cin >> x;
    sum += x;
}
cout << sum << '\n';
```

`for` 先做一次初始化，每輪先判斷條件，進入大括號後才更新索引。`++i` 讓 i 增加 1，`sum += x` 等同於 `sum = sum + x`。

輸入 `3 8 -3 2`，第一個 3 代表筆數。i 依序是 0、1、2，sum 依序是 8、5、7。若改成 `i <= n`，會多讀幾個數？

### 讀到指定值才停

```cpp
int x;
while (cin >> x) {
    if (x == 0) break;
    if (x < 0) continue;
    cout << x << '\n';
}
```

每輪先嘗試讀值，讀不到就停。`break` 離開最內層迴圈，`continue` 直接開始下一輪。輸入 `4 -2 9 0 7` 只會印出 4 和 9，各占一行。

### 多筆獨立測資

```cpp
int t;
cin >> t;
while (t--) {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        sum += x;
    }
    cout << sum << '\n';
}
```

假設 t 一開始是非負整數。`t--` 先用舊值判斷，再減 1。用 `2 3 8 -3 2 1 5` 測試，兩行答案應為 7 和 5。如果把 sum 移到 while 外面，第二行會變多少？

## 09　全班實作 1C

打開 [Simple Calculator](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C)。讀兩個介於 1 和 100000 的整數 X、Y，依序印加法、乘法、減法的**完整算式**。只讀一組，這題不用迴圈。

題目範例輸入

```text
5 10
```

預期輸出

```text
5 + 10 = 15
5 * 10 = 50
5 - 10 = -5
```

**先自己寫。** 把第一行跑通，照格式補另外兩行。到 CPH 加入第二筆測資 `100000 100000`，先在紙上寫出你預期的三行，再執行程式。

<details>
<summary>跑完後再展開：最大輸入的答案與型別陷阱</summary>

```text
100000 + 100000 = 200000
100000 * 100000 = 10000000000
100000 - 100000 = 0
```

乘積是 10¹⁰，超過 32 位元 int 的上限。若 x 和 y 都是 int，`long long p = x * y;` 仍然先用 int 相乘，發生有號整數溢位時行為未定義。把兩個輸入都宣告成 long long，或從第一步寫 `1LL * x * y`。

</details>

<details>
<summary>自己完成後再對照完整程式</summary>

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    long long x, y;
    cin >> x >> y;
    cout << x << " + " << y << " = " << x + y << '\n';
    cout << x << " * " << y << " = " << x * y << '\n';
    cout << x << " - " << y << " = " << x - y << '\n';
    return 0;
}
```

</details>

## 10　提交到 Codeforces

1. 回到 1C 題目頁，選 Submit 或 Submit Code，確認題號是 **C. Simple Calculator**。
2. 語言選清單中可用的 GNU C++17 或更新版本。貼完整原始碼或選 `.cpp` 檔。不要把測資、Markdown 圍欄或執行檔傳上去。
3. 送出後在 My Submissions 找最新的一筆，等判題結束。CPH 只跑你手上的測資，Codeforces 顯示 **Accepted** 才算 AC。

| 結果 | 下一步 |
|---|---|
| Compilation error | 看第一個錯誤和上一行，確認分號、括號、語言與檔案 |
| Wrong answer | 比對空格、符號、行序，測試負差、相等和最大乘積 |
| Runtime error | 用相同輸入在本機重跑，檢查非法運算 |
| Time limit exceeded | 確認迴圈停止條件，1C 只需要讀一次 |
| Accepted | 截取這一筆的題名和判題結果 |

## 課後練習

回「練習題」選自己的名字，完成共同 3 題與個人 6 題，1C 不計在內。下週挑一題講自己的方法和測資。卡住也可以帶程式來討論。

**下課前請在下方簽退。** Windows 按 Win + Shift + S，Mac 按 ⇧⌘4。只保留題名和 Accepted，裁掉信箱、帳號、其他分頁與通知。看清楚預覽再送出，截圖和留言都會公開。
