---
title: 数学
---

信奥的数学部分有个特点：**结论不难，难在证明和实现**。筛法的边界、逆元的条件、取模的顺序，这三处是失分重灾区。

## 知识点清单

| 知识点 | 核心问题 | 典型复杂度 | 状态 |
| --- | --- | --- | --- |
| [数论基础](#数论基础) | 整除、gcd、exgcd、同余 | $O(\log n)$ | 已整理 |
| [素数筛](#素数筛) | 埃氏筛与线性筛的边界 | $O(n)$ | 已整理 |
| [唯一分解](#唯一分解) | 分解质因数与约数个数 | $O(\sqrt n)$ | 已整理 |
| [组合数学](#组合数学) | 加法/乘法原理、容斥、卡特兰数 | 按题 | 已整理 |
| [快速幂与逆元](#快速幂与逆元) | 模意义下的除法何时合法 | $O(\log n)$ | 已整理 |
| [博弈论](#博弈论) | SG 函数与必胜必败态 | 按题 | 已整理 |
| [线性代数](#线性代数) | 矩阵乘法、高斯消元 | $O(n^3)$ | 已整理 |

## 核心概念

- **整除与同余**：$a \mid b$；$\gcd(a, b) = \gcd(b, a \bmod b)$（`gcd(a, 0) = a`）；$a \equiv b \pmod m$。
- **exgcd**：解 $ax + by = \gcd(a, b)$，也用来求模意义下的逆元。
- **素数筛**：埃氏 $O(n \log \log n)$；线性筛 $O(n)$——每个合数只被它最小的质因子标记一次。
- **唯一分解**：$n = \prod p_i^{e_i}$，约数个数 $\prod (e_i + 1)$，$O(\sqrt n)$ 分解。
- **快速幂与逆元**：$a^{p-2} \equiv a^{-1} \pmod p$（$p$ 质数且 $a \not\equiv 0$）；模数非质数时用 exgcd 解 $ax \equiv 1 \pmod m$，条件是 $\gcd(a, m) = 1$。
- **组合数**：$C(n, k) = \frac{n!}{k!(n-k)!}$；$n$ 大用阶乘预处理 + 逆元阶乘，$O(1)$ 查询。
- **SG 函数**：$sg(x) = \operatorname{mex}\{sg(y) \mid x \to y\}$；异或和为 0 先手必败。

## 关键公式

线性筛的核心是**每个合数只被标记一次**：设 $\operatorname{spf}(x)$ 为 $x$ 的最小质因子，则合数 $x$ 只在 $i = x / \operatorname{spf}(x)$、$p = \operatorname{spf}(x)$ 时被标记。于是总标记次数等于 $2 \sim n$ 中合数的个数，不超过 $n$，故复杂度为 $O(n)$：

$$\sum_{\substack{x \le n \\ x \text{ 为合数}}} 1 \;=\; n - 1 - \pi(n) \;<\; n$$

模意义下求 $a / b$（$p$ 为质数）：

$$\frac{a}{b} \bmod p \;=\; a \cdot b^{-1} \bmod p, \qquad b^{-1} \equiv b^{p-2} \pmod p$$

## 知识点详解

### 数论基础

- `gcd(a, b) = gcd(b, a % b)`，`gcd(a, 0) = a`。
- exgcd：求 $ax + by = \gcd(a, b)$ 的一组解；逆元即 $ax \equiv 1 \pmod m$ 的解。
- 同余：$a \equiv b \pmod m$；加减乘随意，**除法要逆元**。
- 快速幂：二进制拆分，$O(\log n)$（见下文）。

### 素数筛

- **埃氏筛**：从 2 开始，把每个质数的倍数筛掉；$O(n \log \log n)$。
- **线性筛**：每个合数只被它的最小质因子筛一次；$O(n)$；代码见「实践示例」。
- 单个数判素：试除到 $\sqrt n$，$O(\sqrt n)$；要判很多数用筛。
- 边界：`i` 从 2 到 `n`；内层 `if (i % prime[j] == 0) break;`。

### 唯一分解

- 试除：`i` 从 2 到 `i * i <= n`，能除尽就计指数；最后剩 `n > 1` 就是一个大质因子。
- 约数个数 $\prod (e_i + 1)$，约数之和 $\prod (1 + p + \dots + p^{e_i})$。
- 预处理 `spf[]` 后单次分解 $O(\log n)$。
- 求 lcm：`a / gcd(a, b) * b`（先除后乘防溢出）。

### 组合数学

- 加法 / 乘法原理；容斥：$|A \cup B| = |A| + |B| - |A \cap B|$。
- 组合数：$C(n, k) = \frac{n!}{k!(n-k)!}$；模意义下阶乘预处理 + 逆元阶乘，$O(1)$ 查询。
- 帕斯卡递推：`C[i][j] = C[i-1][j-1] + C[i-1][j]`，$O(n^2)$。
- 卡特兰数 1, 1, 2, 5, 14, 42…：出栈序列数、括号匹配方案数。
- $n \ge p$ 时用卢卡斯定理（见 FAQ）。

### 快速幂与逆元

- 快速幂：$a^b$ 把 $b$ 二进制拆分，$O(\log b)$；乘法用 `long long`。
- 费马小定理：$a^{p-1} \equiv 1 \pmod p$（$p$ 质数）→ $a^{-1} \equiv a^{p-2}$，要求 $a \not\equiv 0$。
- 模数非质数：exgcd 求逆，前提 $\gcd(a, m) = 1$。
- 线性求逆元：`inv[i] = (p - p / i) * inv[p % i] % p`，$O(n)$。

### 博弈论

- 必胜态 N / 必败态 P：N 能一步到 P；P 只能到 N。
- **SG 函数**：$sg(x) = \operatorname{mex}\{sg(y) \mid x \to y\}$。
- Nim 游戏：各堆石子数异或和 $\ne 0$ 先手胜。
- 前提：公平组合游戏、无环、双方信息完全。

### 线性代数

- 矩阵乘法：$C_{ij} = \sum_k A_{ik} B_{kj}$；$O(n^3)$。
- 矩阵加速：把递推写成矩阵幂（斐波那契等），配合快速幂 $O(\log n)$。
- 高斯消元：增广矩阵化为上三角再回代，$O(n^3)$；用 `eps` 处理浮点。
- 矩阵乘法有结合律、无交换律。

## 常见问题

**Q：线性筛为什么是 O(n)？**
A：每个合数 $x$ 只在 $i = x / \operatorname{spf}(x)$ 时被 $p = \operatorname{spf}(x)$ 标一次，总次数 = 合数个数 $< n$。`if (i % prime[j] == 0) break;` 保证 `prime[j]` 不超过 `i` 的最小质因子。

**Q：逆元什么时候存在？**
A：$\gcd(b, m) = 1$。模数是质数时所有 $1 \sim p-1$ 都有逆元；模数非质数时费马失效，只能 exgcd，且不一定有解。

**Q：$n \ge p$ 时组合数怎么算？**
A：卢卡斯定理：$C(n, k) \bmod p = C(n/p, k/p) \cdot C(n \bmod p, k \bmod p) \bmod p$（$p$ 为质数）。

**Q：取模减法出现负数怎么办？**
A：写 `(a - b + mod) % mod`，或 `((a - b) % mod + mod) % mod`。C++ 的 `%` 结果是向零取整的。

**Q：`gcd(a, 0)` 是多少？**
A：`a`。所以 `gcd(0, a) = a`、`gcd(0, 0) = 0`，递归边界写 `return b ? gcd(b, a % b) : a;` 就到 0 停。

**Q：线性筛里 `i * prime[j]` 会不会溢出？**
A：$n = 10^8$ 量级会。循环条件写 `1LL * i * prime[j] <= n`，标记时也用 `i * prime[j]`（此时已保证 ≤ n，安全）。

## 实践示例

```cpp
const int N = 1e6 + 10;
int prime[N], cnt;
bool notPrime[N];
void sieve(int n) {
    for (int i = 2; i <= n; i++) {
        if (!notPrime[i]) prime[++cnt] = i;              // i 是质数
        for (int j = 1; j <= cnt && 1LL * i * prime[j] <= n; j++) {
            notPrime[i * prime[j]] = true;              // 用 i 的最小质因子标记
            if (i % prime[j] == 0) break;               // 保证只被最小质因子筛一次
        }
    }
}
```

要点：① `1LL *` 防溢出；② `break` 必须在标记**之后**；③ `i` 枚举到 `n`，不是 $\sqrt n$。

## 常见坑

{% note 筛法边界 线性筛里 `if (i % prime[j] == 0) break;` 必须在标记之后、循环体末尾，位置错一位就会重复标记。另外 i 的上界要到 n，不是 $\sqrt n$。 color:red %}

{% note 逆元的存在条件 只有 $\gcd(b, p) = 1$ 时逆元才存在。模数不是质数时费马小定理失效，要改用 exgcd 求逆元。 color:orange %}

## 训练建议

先把筛法写到「闭眼能写、边界不用想」，再进组合数学。筛法是后面几乎所有数论题的公共底座。

## 关联阅读

- [基础算法](/wiki/oi-algorithms/basic/)：二分（模意义下二分答案）
- [动态规划](/wiki/oi-algorithms/dp/)：计数 DP 取模
- [字符串](/wiki/oi-algorithms/string/)：哈希取模
