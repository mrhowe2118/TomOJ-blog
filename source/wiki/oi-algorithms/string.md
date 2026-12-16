---
title: 字符串
---

## 定位

B5 的落点。字符串题的分水岭不在算法多难，在「能不能用 $O(n)$ 的办法做本来 $O(n^2)$ 的匹配」。先掌握哈希和 KMP，再碰 Trie 和 AC 自动机。

## 核心概念

- **字符串哈希**：把串看成 $B$ 进制数取模。$h[i] = h[i-1] \cdot B + s[i]$，子串哈希 $O(1)$；单模可被构造碰撞，正式赛用双模或随机 $B$。
- **KMP**：`nxt[i]` = 前缀 $s[0..i]$ 的最长相等真前后缀长度。失配时 `j = nxt[j-1]` 跳，文本串不回退，$O(n + m)$。
- **循环节**：若 $n \bmod (n - \pi[n-1]) = 0$，最短循环节长度为 $n - \pi[n-1]$。
- **Trie（字典树）**：按字符逐层建树，前缀查询 $O(L)$；节点数上限 = 串总长度 × 字符集。
- **AC 自动机**：Trie + `fail` 指针（BFS 构建），多模式串匹配 $O(\sum |s| + \text{文本长})$；`fail` 指向「最长后缀且是某模式串前缀」的节点。
- **后缀数组 / 后缀自动机**：省选级，先理解定义再写。

## 常见问题

**Q：哈希会不会被卡？**
A：单模（如 $10^9+7$）和自然溢出都能被构造数据卡掉。稳妥写法：双模（$10^9+7$、$10^9+9$）或随机 base + `unsigned long long` 自然溢出。

**Q：KMP 的 `nxt` 数组含义到底是什么？**
A：`nxt[i]` 是 `s[0..i]` 的最长相等真前后缀长度。求的时候用「自己和自己匹配」：`i` 是当前位置，`j` 是已匹配长度。

**Q：字符串输入用 `cin` 还是 `scanf`？**
A：数据 $10^6$ 级就关同步：`ios::sync_with_stdio(false); cin.tie(0);`；含空格用 `getline`，注意前面有 `>>` 时要 `cin.ignore()`。

**Q：求循环节的公式怎么记？**
A：`p = n - nxt[n-1]`；若 `n % p == 0` 则 `p` 是最短循环节，否则没有完整循环节。

**Q：AC 自动机的 fail 指针和 KMP 的 nxt 什么关系？**
A：一回事，只是 KMP 在单串上跳，AC 在 Trie 的节点上跳。构建时 BFS 逐层算 `fail[child] = fail[父节点取 fail 后的那个 child]`。

## 实践示例

```cpp
// KMP 求 nxt 数组
vector<int> getNext(const string& s) {
    int n = s.size();
    vector<int> nxt(n, 0);
    for (int i = 1; i < n; i++) {
        int j = nxt[i - 1];
        while (j > 0 && s[i] != s[j]) j = nxt[j - 1];
        if (s[i] == s[j]) j++;
        nxt[i] = j;
    }
    return nxt;
}
// s = "ababa" → nxt = {0, 0, 1, 2, 3}
```

要点：① `j` 初值是 `nxt[i-1]`，不是 0；② 失配跳 `nxt[j-1]`，别写 `nxt[j]`；③ `s[i] == s[j]` 判断在 while 之后。

## 关联阅读

- [基础算法](/wiki/oi-algorithms/basic/)：前缀和与进制思想
- [数学](/wiki/oi-algorithms/math/)：哈希取模、逆元
- [动态规划](/wiki/oi-algorithms/dp/)：字符串 DP（编辑距离、LCS）
