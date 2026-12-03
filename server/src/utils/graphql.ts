export function parseGraphqlPayload(
  body: string,
  isGet: boolean,
): {
  query: string;
  variables: Record<string, unknown> | string | null;
  operationName: string | null;
} {
  if (isGet) {
    try {
      const parsed = JSON.parse(body) as {
        query?: string;
        variables?: string | Record<string, unknown>;
        operationName?: string;
      };
      const variables = parsed.variables;
      const variablesParsed =
        typeof variables === "string"
          ? variables
            ? JSON.parse(variables)
            : null
          : (variables ?? null);
      return {
        query: parsed.query ?? "",
        variables: variablesParsed,
        operationName: parsed.operationName ?? null,
      };
    } catch {
      return { query: body, variables: null, operationName: null };
    }
  }
  try {
    const parsed = JSON.parse(body) as {
      query?: string;
      variables?: Record<string, unknown>;
      operationName?: string;
    };
    return {
      query: parsed.query ?? "",
      variables: parsed.variables ?? null,
      operationName: parsed.operationName ?? null,
    };
  } catch {
    return { query: body, variables: null, operationName: null };
  }
}

export function getRootFieldsFromQuery(query: string): string[] {
  const fields: string[] = [];
  let depth = 0;
  let i = 0;
  const isWord = (c: string) =>
    (c >= "0" && c <= "9") || (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || c === "_";
  const isSpace = (c: string) => c === " " || c === "\t" || c === "\n" || c === "\r";

  while (i < query.length) {
    const ch = query[i];
    if (ch === "{") {
      depth++;
      i++;
      continue;
    }
    if (ch === "}") {
      depth--;
      i++;
      continue;
    }
    if (depth !== 1) {
      i++;
      continue;
    }

    while (i < query.length && (isSpace(query[i]) || query[i] === ",")) {
      i++;
    }
    if (i >= query.length) {
      break;
    }
    if (query[i] === "{" || query[i] === "}") {
      continue;
    }
    if (!isWord(query[i])) {
      i++;
      continue;
    }

    const start = i;
    i++;
    while (i < query.length && isWord(query[i])) {
      i++;
    }
    let j = i;
    while (j < query.length && isSpace(query[j])) {
      j++;
    }
    if (j < query.length && (query[j] === "(" || query[j] === "{")) {
      fields.push(query.slice(start, i));
      i = j;
      continue;
    }
  }
  return fields;
}
