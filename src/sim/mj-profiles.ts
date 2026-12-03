// The profiles of the chapter on majority rule and cycles (zh/preference/08-majority.md),
// in one place: the text quotes them, the figures start from them, and the tests check
// every number the text gives about them. Plain data; read with parseProfile from
// ./voting.ts. Options are letters; what a letter stands for is in the labels.

// Moot's roadmap with two options: A geo-replication, B transactions. Five
// maintainers.
export const MOOT_TWO = "3:AB 2:BA";

// The same five maintainers with a third option, C a stable storage plugin interface.
// A beats B 3 to 2, B beats C 4 to 1, C beats A 3 to 2.
export const MOOT_CYCLE = "2:ABC 2:BCA 1:CAB";
export const MOOT_LABELS = {
  zh: ["跨地域复制", "事务", "存储插件接口"],
  en: ["geo-replication", "transactions", "storage plugin interface"],
};

// Three voters, three options, each ranking a rotation of the others.
export const CONDORCET_THREE = "ABC BCA CAB";

// Condorcet, Essai (1785), Discours préliminaire, pp. lviii-lx: 60 voters, A has the
// most first places (23), yet B beats A 35 to 25, C beats A 37 to 23 and C beats B
// 41 to 19. The split of the 18 voters for C (16 rank B second, 2 rank A second)
// is his.
export const CONDORCET_60 = "23:ACB 19:BCA 16:CBA 2:CAB";

// Essai, p. lxi: 60 voters whose majorities contradict each other: A beats B 33 to 27,
// B beats C 42 to 18, C beats A 35 to 25.
export const CONDORCET_60_CYCLE = "23:ABC 17:BCA 2:BAC 10:CAB 8:CBA";

// Essai, pp. clxxvii-clxxix and p. 295: the 81 voters on which Condorcet answers the
// positional method of "a celebrated geometer". A beats B 41 to 40 and C 60 to 21, but
// any decreasing weights rank B above A.
export const CONDORCET_81 = "30:ABC 1:ACB 10:CAB 29:BAC 10:BCA 1:CBA";

// Found by a computer search for this book: Moot's 21 contributors rank five roadmap
// proposals, and five rules pick five winners. The Borda winner, D, is nobody's first
// choice. Also in test/voting.test.ts.
export const FIVE = "8:AEDBC 5:BDCEA 4:CDEBA 3:EDCBA 1:ACBED";

// Moot's release cadence: five options on a line, the five maintainers' rankings
// single-peaked on it. Peaks at 2, 2, 4, 6 and 8 weeks.
export const RELEASE = {
  profile: "2:ABCDE CBDAE DCEBA EDCBA",
  positions: [2, 3, 4, 6, 8],
  labels: { zh: ["2 周", "3 周", "4 周", "6 周", "8 周"], en: ["2 wk", "3 wk", "4 wk", "6 wk", "8 wk"] },
};

// Seven voters whose majorities cycle, broken by the Kemeny ranking at its weakest
// link: A over B 5 to 2, B over C 5 to 2, C over A 4 to 3. Also in test/voting.test.ts.
export const KEMENY_SEVEN = "3:ABC 2:BCA 2:CAB";
