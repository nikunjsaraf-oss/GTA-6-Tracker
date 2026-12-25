/*
 * ============================================================================
 * FILE: src/utils/searchIndex.ts — Trie + Inverted Index + Fuzzy Search Engine
 * ============================================================================
 * In plain English:
 *   Powers instant, typo-tolerant Global Search (Cmd+K / thumb search):
 *     - Trie gives instant prefix matches ("flam" -> Flamingos, "yoga" -> Yoga).
 *     - Inverted index maps tokens to document IDs without scanning everything.
 *     - Bounded Levenshtein distance catches typos ("medittation" -> Meditation).
 * ============================================================================
 */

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
  return prev[b.length];
}

export class SearchIndex {
  private readonly docs: SearchDoc[] = [];
  private readonly root = new TrieNode();
  private readonly inverted = new Map<string, Set<number>>();
  private readonly vocab: string[] = [];
  private readonly titleLower: string[] = [];

  constructor(docs: SearchDoc[]) {
    const vocabSet = new Set<string>();
    docs.forEach((doc, idx) => {
      this.docs.push(doc);
      const tLow = doc.title.toLowerCase();
      this.titleLower.push(tLow);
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
    this.vocab = Array.from(vocabSet);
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

  search(rawQuery: string, limit = 30, includeSpoilers = true): SearchDoc[] {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return [];
    const tokens = tokenize(q);
    if (tokens.length === 0) return [];

    const scores = new Map<number, number>();
    const addScore = (idx: number, pts: number) => {
      scores.set(idx, (scores.get(idx) ?? 0) + pts);
    };

    for (const tok of tokens) {
      // Exact inverted index hit
      const exact = this.inverted.get(tok);
      if (exact) {
        for (const idx of exact) addScore(idx, 10);
      }
      // Prefix Trie hit
      const prefixHits = this.lookupPrefix(tok);
      for (const idx of prefixHits) addScore(idx, 5);
      // Fuzzy fallback only when token is >= 4 chars and exact/prefix matches are sparse
      if (tok.length >= 4 && (exact?.size ?? 0) + prefixHits.length < 6) {
        const maxDist = tok.length >= 7 ? 2 : 1;
        for (let v = 0; v < this.vocab.length; v++) {
          const word = this.vocab[v];
          if (word === tok) continue;
          const d = boundedLevenshtein(tok, word, maxDist);
          if (d <= maxDist) {
            const set = this.inverted.get(word);
            if (set) {
              const pts = d === 1 ? 3 : 1.5;
              for (const idx of set) addScore(idx, pts);
            }
          }
        }
      }
    }

    // Boost exact phrase matches in title
    for (const [idx] of scores) {
      if (this.titleLower[idx].includes(q)) addScore(idx, 18);
      if (this.titleLower[idx].startsWith(q)) addScore(idx, 12);
    }

    return Array.from(scores.entries())
      .filter(([idx]) => includeSpoilers || !this.docs[idx].spoiler)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([idx]) => this.docs[idx]);
  }
}
