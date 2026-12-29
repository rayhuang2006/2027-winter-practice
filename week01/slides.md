# 第一支 C++ 程式

中央數學　寒假競程班

今天的目標是親手拿到第一個 Accepted。

---

# 這六週怎麼練？

前兩週先熟悉 C++，再練陣列和排序。第三週用 STL 解題，第四週練前綴和、二分搜尋與遞迴。最後兩週學動態規劃。

從下週起，每個人帶一題來講。可以講成功的解法，也可以帶一筆讓程式出錯的測資。

---

# 今天的三個小時

**前 60 分鐘**　註冊兩個題庫，讓 CPH 跑過第一筆測資。

**休息 10 分鐘後**　用 65 分鐘寫 C++，從模板練到迴圈。

**再休息 10 分鐘**　最後 35 分鐘每人寫完 1C，提交後貼上 AC 截圖。

---

# 先登入 CSES

打開 [CSES 註冊頁](https://cses.fi/register/)，填好 Username 和兩次密碼。已經有帳號就直接登入。

打開 [Problem Set](https://cses.fi/problemset/)，選一題找到 Input 和 Output。

**先停在題目頁。** 等每個人都找到 Constraints 再繼續。

---

# 再登入 Codeforces

到 [Codeforces](https://codeforces.com/register) 註冊。Handle 是公開名稱，依畫面提示完成驗證。

開啟 [Assiut 的 Sheet 1](https://codeforces.com/group/MWSDmqGsZm/contest/219158)。若系統要求加入群組，先完成加入。

找到 [C. Simple Calculator](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C) 和提交入口，留著這個分頁。

---

# 先開資料夾，再建檔案

安裝 [VS Code 桌面版](https://code.visualstudio.com/download)，用 Open Folder 開啟 `winter/week01`，新增 `check.cpp`。

VS Code 負責編輯，GNU G++ 把程式編譯成執行檔。等一下才會用 CPH 跑測資。

**Windows 看下一頁，Mac 從第 9 頁開始。**

---

# Windows 的 GCC 安裝

安裝 [MSYS2](https://www.msys2.org/) 後，打開 **MSYS2 UCRT64**。

```bash
pacman -Syu
```

若更新要求關閉視窗，重開 UCRT64 再跑一次。更新完成後安裝工具鏈，按 Enter 選全部，再按 Y。

```bash
pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain
```

[微軟安裝指南](https://code.visualstudio.com/docs/cpp/config-mingw)

---

# Windows 怎麼找到 g++？

在使用者環境變數的 Path 新增 `C:\msys64\ucrt64\bin`。若改過安裝位置，請調整路徑。

完全關閉再重開 VS Code。在 PowerShell 執行

```powershell
where.exe g++
g++ --version
```

第一個結果應指向 `ucrt64\bin\g++.exe`。

---

# Mac 的 GCC 安裝

在「終端機」執行第一行，等開發工具安裝完成再檢查 Homebrew。

```bash
xcode-select --install
brew --version
```

找不到 brew 就先依 [Homebrew 官網](https://brew.sh/) 的 Next steps 完成設定，重開終端機，再安裝 [GCC](https://formulae.brew.sh/formula/gcc)。

```bash
brew install gcc
```

---

# Mac 要選哪一個 g++？

```bash
ls "$(brew --prefix gcc)"/bin/g++-*
```

複製最後是 `g++-數字` 的完整路徑。在終端機貼上路徑，空一格再打 `--version`。

**看到 GNU GCC 才算找到。** 系統的 `g++` 可能是 Apple Clang，通常找不到今天要用的 `bits/stdc++.h`。

---

# CPH 和瀏覽器怎麼配合？

在 VS Code 安裝 [Competitive Programming Helper](https://marketplace.visualstudio.com/items?itemName=DivyanshuAgrawal.competitive-programming-helper)。用 Settings 搜尋

```text
cph.language.cpp.Command
cph.language.cpp.Args
```

第一欄填剛才的編譯器路徑，Windows 也可填 `g++`。第二欄填 `-std=c++17`。

在 Chrome 或 Firefox 安裝 [Competitive Companion](https://github.com/jmerle/competitive-companion#readme)，釘選綠色加號。

---

# 你的電腦能把 41 變成 42 嗎？

把這段存成 `check.cpp`，用 CPH 的 Run Testcases 新增一筆測資。輸入填 41，預期輸出填 42。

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

---

# 把 1C 的範例帶進 VS Code

保持 VS Code 開著資料夾，回到 [1C 題目頁](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C) 點綠色加號。

看到新題目和 `5 10` 這筆輸入了嗎？匯入失敗就手動建立 `1C.cpp`，用 Run Testcases 貼上範例。

**休息 10 分鐘。** 回來後從空白檔案開始寫。

---

# 正式開始寫 C++

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    return 0;
}
```

第一行載入 GNU 常用標頭。第二行讓我們省略 `std::`。程式從 main 開始執行。

**這份程式執行完，螢幕上會出現什麼？**

---

# 一個變數能裝多大的數？

```cpp
int n = 3;
long long total = 0;
double avg = 3.5;
char op = '+';
bool ok = true;
string name = "Ada";
```

常見的 32 位元 int 最大是 **2,147,483,647**。64 位元 long long 最大約是 9.22 × 10¹⁸。

---

# cin 怎麼讀兩個數？

Python

```python
a, b = map(int, input().split())
```

C++

```cpp
int a, b;
cin >> a >> b;
```

試著把 8 和 3 分兩行輸入。兩段程式的讀法有何不同？

---

# cout 裡哪些是文字？

```cpp
cout << a << " + " << b << " = " << a + b << '\n';
```

輸入 8 和 3 時，畫面上會印出

```text
8 + 3 = 11
```

引號裡的加號會印出來。引號外的加號才會做加法。拿掉字串裡的空格，再看一次結果。

---

# 負數的除法和 Python 一樣嗎？

```cpp
cout << 7 / 2 << '\n';
cout << 7.0 / 2 << '\n';
cout << -7 / 2 << '\n';
cout << -7 % 2 << '\n';
```

先寫下四個預測，再用電腦驗證。第三行和 Python 的 `-7 // 2` 相同嗎？

---

# 負數也能判斷奇偶

C++ 整數除法朝零截斷。上頁依序得到 3、3.5、−3、−1。

```cpp
if (x % 2 != 0) {
    cout << "odd\n";
} else {
    cout << "even\n";
}
```

把條件換成 `x % 2 == 1`，哪個負數會讓它答錯？

---

# x 有沒有落在 0 到 10 之間？

```cpp
if (0 <= x && x <= 10) {
    cout << "in\n";
} else {
    cout << "out\n";
}
```

C++ 的 `0 <= x <= 10` 先算左邊的比較，再拿 0 或 1 跟 10 比。

**用 x = 11 驗證。** 如果改問「落在區間外」，怎麼用 `||` 表示？

---

# for 會讀幾個數？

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

輸入 `3 8 -3 2`。請說出每輪的 i 和 sum。改成 `i <= n` 會多讀幾個數？

---

# while 什麼時候停？

```cpp
int x;
while (cin >> x) {
    if (x == 0) break;
    if (x < 0) continue;
    cout << x << '\n';
}
```

輸入 `4 -2 9 0 7`。為什麼 −2 和 7 都不會印出來？它們各自卡在哪一步？

---

# 多筆測資要在哪裡歸零？

```cpp
int t;
cin >> t;
while (t--) {
    int n;
    cin >> n;
    long long sum = 0;
    // 在這裡放前面的 for 迴圈
    cout << sum << '\n';
}
```

補好迴圈後，測試 `2 3 8 -3 2 1 5`。答案應為 7 和 5。把 sum 移到外面會怎樣？

---

# 休息 10 分鐘

回來後打開 [Simple Calculator](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C)。最後 35 分鐘，每個人都要用自己的帳號提交一次。

---

# 1C 要印出完整算式

輸入兩個正整數，各自最大是 100000。這題只有一組輸入。

```text
5 10
```

```text
5 + 10 = 15
5 * 10 = 50
5 - 10 = -5
```

**自己動手寫。** 先印出第一行，再補乘法和減法。用 CPH 測一次。

---

# 範例過了，可以送了嗎？

在 CPH 新增一筆輸入。

```text
100000 100000
```

先別按執行。請把預期的第二行寫出來，數一數乘積有幾位。

**你選的型別放得下嗎？**

---

# 乘積會到 100 億

```text
100000 + 100000 = 200000
100000 * 100000 = 10000000000
100000 - 100000 = 0
```

如果 x、y 都是 int，`long long p = x * y;` 仍會先用 int 相乘，超出範圍時行為未定義。

一開始就宣告 `long long x, y;`，再跑一次兩筆測資。

---

# 對照自己的 1C 程式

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

---

# 在 Codeforces 送出 1C

回到 [題目頁](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C)，選 Submit，核對 C 題和 GNU C++17 或更新版本，送出完整的 `.cpp` 原始碼。

看 My Submissions 最新一筆。CE 先看第一個編譯錯誤。WA 先核對格式、負差及最大乘積。

**Codeforces 顯示 Accepted 才算 AC。**

---

# 下週每人帶一題來講

共同題是 **1G、2C、2D**。在練習簿選自己的名字，另有 6 題個人練習。今天的 1C 另外算。

挑一題，準備一組自己設計的測資。還沒過也可以講，讓大家一起找錯。

---

# 貼上 AC 截圖就下課

只截題名和 Accepted，別把信箱或其他分頁一起截進去。

Windows 按 **Win + Shift + S**。Mac 按 **⇧⌘4**。

到[講義底下簽退](#checkin)，選名字、預覽截圖，確認可以公開後送出。看到自己的截圖就完成了。
