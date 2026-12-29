# 寒假競程班 W1｜從 Python 到 C++，寫出第一個 AC

**今天的挑戰**　比賽打完了，你手上只有逐回合的勝負紀錄。最長連勝幾回合？如果紀錄只能讀一次，你需要記住什麼？

輸入第一個整數 n（1 到 100000），接著有 n 個整數。1 代表贏，0 代表輸。只輸出最長連勝的長度。

```text
8
1 1 0 1 1 1 0 1
```

答案是 3。現在把最後一個 0 改成 1，答案是多少？先用紙筆算，等下再用程式驗證。

## 01　先跑通一次

這六週會從 C++、排序、STL，走到前綴和、二分搜尋、遞迴和動態規劃。從下週起，每次先由大家講上週的題目，再學新主題。今天先完成一次「讀題 → 寫程式 → 自測 → 送出」。

1. 在 [Codeforces](https://codeforces.com/register) 和 [CSES](https://cses.fi/register/) 建立帳號。這週作業都在 Codeforces，先確認能開 [Assiut Sheet 1](https://codeforces.com/group/MWSDmqGsZm/contest/219158) 的練習題並看到提交入口。
2. 開啟 C++ 主控台專案，將下面程式存成 `main.cpp`。在 IDE 選 Build and Run。用終端機的同學可在檔案所在目錄執行 `g++ -std=c++17 -Wall -Wextra main.cpp -o main`，再執行 `./main`（Windows PowerShell 用 `.\main.exe`）。
3. 輸入 `8 3`，按 Enter。試試把兩個數字分兩行輸入，結果會變嗎？

```cpp
#include <iostream>
using namespace std;

int main() {
    long long x, y;
    cin >> x >> y;
    cout << x + y << '\n';
    return 0;
}
```

| 你會的 Python | 這週用的 C++ | 要注意什麼 |
|---|---|---|
| `x, y = map(int, input().split())` | `long long x, y; cin >> x >> y;` | 先宣告，讀數字時會跳過空白與換行 |
| `print(x, y)` | `cout << x << ' ' << y << '\n';` | 空格和換行自己加 |
| `if x == y:` | `if (x == y) { ... }` | 大括號決定範圍，縮排幫人讀懂 |
| `and, or, not` | `&&`、`\|\|`、`!` | 比較用雙等號，指定值用單等號 |
| `for i in range(n):` | `for (int i = 0; i < n; ++i)` | 最後一次的 i 是 n−1 |

`#include <iostream>` 提供輸入輸出工具。程式從 `main` 開始，`using namespace std;` 讓這份短程式可以直接寫 `cin` 和 `cout`。一般敘述以分號結尾。

### 第一次送出｜[1C · Simple Calculator](https://codeforces.com/group/MWSDmqGsZm/contest/219158/problem/C)

把剛才的程式改成題目要求的三行算式。輸入 `8 3` 應得到

```text
8 + 3 = 11
8 * 3 = 24
8 - 3 = 5
```

第一行可以寫成 `cout << x << " + " << y << " = " << x + y << '\n';`。另外兩行自己補上。再測 `100000 100000`，乘積是多少？

在該題選 Submit，確認題號與 C++ 語言，貼上完整程式或上傳原始碼。只輸出題目要求的內容，拿掉「請輸入」之類的提示。

| 結果 | 先做哪件事 |
|---|---|
| CE 編譯失敗 | 從第一個錯誤看起，也檢查上一行的分號 |
| WA 答案錯誤 | 對照輸出格式，再試相等、最小、最大輸入 |
| RE 執行錯誤 | 檢查除數是否可能為零等不合法操作 |
| TLE 超時 | 手算會跑幾次，檢查迴圈有沒有前進 |
| AC 通過 | 留下你最有用的一組測資，準備下週講題 |

## 02　數學式搬進 C++ 會發生什麼？

**先預測，再上機。** 若 `int a = 100000;`，下面哪些寫法能保證在常見的 32 位元 int 環境下算對？

- `long long p = a * a;`
- `long long q = 1LL * a * a;`

答案是第二個。第一個先用 int 做乘法，結果超過上限 2147483647，發生有號整數溢位，行為未定義。第二個從第一次乘法就使用 long long。也可以一開始就把 a 宣告成 long long。

| 型別 | 常見用途 | 例子 |
|---|---|---|
| int | 次數、索引 | `int n = 8;` |
| long long | 大整數、總和、乘積 | `long long total = 0;` |
| double | 有小數的近似值 | `double avg = 7.0 / 2;` |
| char | 單一字元 | `char op = '+';` |
| bool | 條件真假 | `bool win = true;` |

整數相除會朝零截斷。試著填完最後一欄。

| 算式 | C++ | Python 對照 |
|---|---:|---|
| `7 / 2` | 3 | `7 // 2` |
| `-7 / 2` | −3 | `-7 // 2` 得多少？ |
| `-7 % 2` | −1 | `-7 % 2` 得多少？ |
| `7.0 / 2` | 3.5 | `7 / 2` |

**隨堂題**　要判斷負數是不是奇數，`x % 2 == 1` 和 `x % 2 != 0` 哪個可靠？用 −3 驗證。

## 03　條件與輸入

輸入一個字元，數字輸出 1，其他輸出 0。注意字元 `'7'` 和整數 `7` 的差別。

```cpp
#include <iostream>
using namespace std;

int main() {
    char c;
    cin >> c;
    if ('0' <= c && c <= '9') {
        cout << 1 << '\n';
    } else {
        cout << 0 << '\n';
    }
}
```

Python 可以寫連鎖比較。C++ 的 `0 <= x <= 10` 會先算出 true 或 false，再拿 1 或 0 跟 10 比。請找一個讓它判錯的 x。

若輸入是 `3 + 5`，可以宣告 `int a, b; char op;`，再用 `cin >> a >> op >> b;`。要區分三種情況，可在 if 與 else 之間加入 `else if (op == '-') { ... }`。

## 04　何時停止讀取？

**已知筆數**　讀 n 場，每場只看一次。請先寫一個 for 迴圈，輸出總共贏了幾場。

**遇到指定值停止**　下面改用 −1 表示紀錄結束。輸入 `1 0 1 -1 1` 只算前兩場勝利。

```cpp
#include <iostream>
using namespace std;

int main() {
    int x, wins = 0;
    while (cin >> x) {
        if (x == -1) {
            break;
        }
        if (x == 1) {
            ++wins;
        }
    }
    cout << wins << '\n';
}
```

`while (cin >> x)` 每輪先嘗試讀一個值，讀不到就停止。`break` 會跳出最內層迴圈。若題目有 T 筆獨立測資，外層跑 T 次，內層處理一筆，記得每次重新設定計數器。

## 05　回到開場｜最長連勝

總勝場相同的兩份紀錄 `1 1 0 0` 和 `1 0 1 0`，答案一樣嗎？

先填表，想清楚「目前」和「曾經」各自代表什麼。

| 讀到的結果 | 起點 | 1 | 1 | 0 | 1 | 1 | 1 | 0 | 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 目前連勝 | 0 | 1 | 2 | 0 | | | | | |
| 歷史最長 | 0 | 1 | 2 | 2 | | | | | |

**先獨立寫 10 分鐘，再往下對照。** 自測全輸、全贏，以及最長連勝出現在最後的情況。

---

### 參考實作

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int streak = 0, best = 0;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        if (x == 1) {
            ++streak;
        } else {
            streak = 0;
        }
        if (streak > best) {
            best = streak;
        }
    }
    cout << best << '\n';
}
```

每讀完一場，streak 是以這場結尾的連勝長度。最長的一段要麼早就出現過，要麼剛好在這場結束，所以每輪只要比較舊的 best 和新的 streak。這也解釋了為什麼不用存下所有紀錄。

**加練**　若還要輸出最長連勝第一次出現的結束場次（從 1 開始，全輸輸出 0），要在哪一行記錄？把 `>` 改成 `>=` 會怎樣？

## 下課前

用一句話解釋「為什麼只在輸掉時更新 best 會錯」，並給出最短反例。接著領取共同題和自己的分組題，下週帶一題來講。
