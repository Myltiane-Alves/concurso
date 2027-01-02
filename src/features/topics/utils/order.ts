type TopicLike = {
  id: string;
  code: string | null;
  parentId: string | null;
  position?: number | null;
};

/** Compara numerações como "1.2" e "1.10" por partes numéricas (1.10 vem depois de 1.9). */
export function compareCodes(a: string, b: string) {
  const pa = a.split(".");
  const pb = b.split(".");
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i];
    const y = pb[i];
    if (x === undefined) return -1; // "1" vem antes de "1.1"
    if (y === undefined) return 1;
    const nx = /^\d+$/.test(x) ? Number(x) : NaN;
    const ny = /^\d+$/.test(y) ? Number(y) : NaN;
    if (!Number.isNaN(nx) && !Number.isNaN(ny)) {
      if (nx !== ny) return nx - ny;
    } else if (x !== y) {
      return x.localeCompare(y, "pt-BR");
    }
  }
  return 0;
}

function compareSiblings(a: TopicLike, b: TopicLike) {
  if (a.code && b.code) {
    const byCode = compareCodes(a.code, b.code);
    if (byCode !== 0) return byCode;
  } else if (a.code) {
    return -1; // com numeração vem antes de sem numeração
  } else if (b.code) {
    return 1;
  }
  return (a.position ?? 0) - (b.position ?? 0);
}

/**
 * Coloca os conteúdos na ordem do edital: cada item logo antes dos seus subitens, e os irmãos
 * pela numeração (1.1, 1.2, 1.3...). Itens sem numeração ficam no fim do seu nível, pela posição.
 * Devolve também o nível (depth) de cada um, para mostrar o recuo.
 */
export function orderTopics<T extends TopicLike>(topics: T[]): (T & { depth: number })[] {
  const ids = new Set(topics.map((t) => t.id));
  const children = new Map<string | null, T[]>();

  for (const topic of topics) {
    const parent = topic.parentId && ids.has(topic.parentId) ? topic.parentId : null;
    children.set(parent, [...(children.get(parent) ?? []), topic]);
  }

  const result: (T & { depth: number })[] = [];
  const seen = new Set<string>();

  const walk = (parent: string | null, depth: number) => {
    for (const topic of [...(children.get(parent) ?? [])].sort(compareSiblings)) {
      if (seen.has(topic.id)) continue;
      seen.add(topic.id);
      result.push({ ...topic, depth });
      walk(topic.id, depth + 1);
    }
  };
  walk(null, 0);

  // Segurança: qualquer item fora da árvore (dado inconsistente) não pode sumir da lista.
  for (const topic of topics) if (!seen.has(topic.id)) result.push({ ...topic, depth: 0 });

  return result;
}

/** Texto do <option>: numeração + título, com recuo conforme o nível. */
export function topicOptionLabel(topic: { code: string | null; title: string; depth?: number }) {
  return `${"\u00A0\u00A0\u00A0".repeat(topic.depth ?? 0)}${topic.code ? `${topic.code} ` : ""}${topic.title}`;
}
