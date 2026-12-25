/*
 * ============================================================================
 * FILE: src/utils/searchIndex.ts — Trie + BK-Tree + Inverted Index + LRU Search
 * ============================================================================
 * Instant, typo-tolerant Global Search:
 *   - Inverted index maps exact tokens to doc IDs in O(1).
 *   - Trie gives instant prefix matches in O(L) ("flam" -> Flamingos).
 *   - BK-Tree (Burkhard-Keller metric tree) accelerates fuzzy Levenshtein
 *     typo lookups in typical O(log V) instead of scanning the full vocab.
 *   - O(1) LruCache memoizes recent query results.
 * ============================================================================
 */
import { LruCache } from './lruCache';

export type SearchDocKind = 'trophy' | 'checklist' | 'guide' | 'missable' | 'source' | 'pin';

export interface SearchDoc {
  id: string;
  kind: SearchDocKind;
  title: string;
  subtitle?: string;
  keywords: string;
  spoiler?: boolean;
}

class TrieNode {
  children = new Map<string, TrieNode>();
  docIndices: number[] = [];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

/** Fast bounded Levenshtein distance (returns maxDist + 1 early if exceeded). */
export function boundedLevenshtein(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let minRow = curr[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < minRow) minRow = curr[j];
    }
    if (minRow > maxDist) return maxDist + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length] > maxDist ? maxDist + 1 : prev[b.length];
}

interface BKNode {
  word: string;
  children: Map<number, BKNode>;
}

/** Burkhard-Keller metric tree for fast Levenshtein fuzzy matching. */
export class BKTree {
  private root: BKNode | null = null;
  public size = 0;

  insert(word: string): void {
    if (!word) return;
    if (!this.root) {
      this.root = { word, children: new Map() };
      this.size = 1;
      return;
    }
    let node = this.root;
    while (true) {
      const d = boundedLevenshtein(word, node.word, 16);
      if (d === 0) return;
      const next = node.children.get(d);
      if (!next) {
        node.children.set(d, { word, children: new Map() });
        this.size += 1;
        return;
      }
      node = next;
    }
  }

  /** Returns all words within `maxDist` edit distance using triangle-inequality pruning. */
  search(query: string, maxDist = 2): { word: string; distance: number }[] {
    if (!this.root) return [];
    const results: { word: string; distance: number }[] = [];
    const stack: BKNode[] = [this.root];
    while (stack.length > 0) {
      const node = stack.pop()!;
      const d = boundedLevenshtein(query, node.word, Math.max(maxDist, 16));
      if (d <= maxDist) results.push({ word: node.word, distance: d });
      const lo = d - maxDist;
      const hi = d + maxDist;
      for (const [edgeDist, child] of node.children) {
        if (edgeDist >= lo && edgeDist <= hi) stack.push(child);
      }
    }
    return results;
  }
}

export class SearchIndex {
  private readonly docs: SearchDoc[] = [];
  private readonly root = new TrieNode();
  private readonly inverted = new Map<string, Set<number>>();
  private readonly bkTree = new BKTree();
  private readonly titleLower: string[] = [];
  private readonly queryCache = new LruCache<string, SearchDoc[]>(64);

  constructor(docs: SearchDoc[]) {
    const vocabSet = new Set<string>();
    docs.forEach((doc, idx) => {
      this.docs.push(doc);
      this.titleLower.push(doc.title.toLowerCase());
      const titleTokens = tokenize(doc.title);
      const allTokens = new Set([...titleTokens, ...tokenize(doc.keywords)]);
      for (const tok of allTokens) {
        vocabSet.add(tok);
        let set = this.inverted.get(tok);
        if (!set) {
          set = new Set<number>();
          this.inverted.set(tok, set);
        }
        set.add(idx);
        this.insertTrie(tok, idx);
      }
    });
    for (const word of vocabSet) this.bkTree.insert(word);
  }

  private insertTrie(token: string, docIdx: number): void {
    let node = this.root;
    const limit = Math.min(token.length, 18);
    for (let i = 0; i < limit; i++) {
      const ch = token[i];
      let next = node.children.get(ch);
      if (!next) {
        next = new TrieNode();
        node.children.set(ch, next);
      }
      node = next;
      if (node.docIndices.length < 40 && !node.docIndices.includes(docIdx)) {
        node.docIndices.push(docIdx);
      }
    }
  }

  private lookupPrefix(prefix: string): number[] {
    let node: TrieNode | undefined = this.root;
    const limit = Math.min(prefix.length, 18);
    for (let i = 0; i < limit; i++) {
      node = node.children.get(prefix[i]);
      if (!node) return [];
    }
    return node.docIndices;
  }

  get cacheHitRate(): number {
    return this.queryCache.hitRate;
  }

  search(rawQuery: string, limit = 30, includeSpoilers = true): SearchDoc[] {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return [];
    const cacheKey = `${includeSpoilers ? '1' : '0'}:${limit}:${q}`;
    const cached = this.queryCache.get(cacheKey);
    if (cached) return cached;

    const tokens = tokenize(q);
    if (tokens.length === 0) return [];

    const scores = new Map<number, number>();
    const addScore = (idx: number, pts: number) => {
      scores.set(idx, (scores.get(idx) ?? 0) + pts);
    };

    for (const tok of tokens) {
      const exact = this.inverted.get(tok);
      if (exact) {
        for (const idx of exact) addScore(idx, 10);
      }
      const prefixHits = this.lookupPrefix(tok);
      for (const idx of prefixHits) addScore(idx, 5);

      // BK-Tree fuzzy fallback when token >= 4 chars and exact/prefix matches are sparse
      if (tok.length >= 4 && (exact?.size ?? 0) + prefixHits.length < 6) {
        const maxDist = tok.length >= 7 ? 2 : 1;
        const fuzzyHits = this.bkTree.search(tok, maxDist);
        for (const hit of fuzzyHits) {
          if (hit.word === tok) continue;
          const set = this.inverted.get(hit.word);
          if (!set) continue;
          const pts = hit.distance === 1 ? 3 : 1.5;
          for (const idx of set) addScore(idx, pts);
        }
      }
    }

    for (const [idx] of scores) {
      if (this.titleLower[idx].includes(q)) addScore(idx, 18);
      if (this.titleLower[idx].startsWith(q)) addScore(idx, 12);
    }

    const results = Array.from(scores.entries())
      .filter(([idx]) => includeSpoilers || !this.docs[idx].spoiler)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([idx]) => this.docs[idx]);

    this.queryCache.set(cacheKey, results);
    return results;
  }
}
