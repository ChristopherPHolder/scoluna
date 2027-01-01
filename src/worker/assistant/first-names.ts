/**
 * What an assistant calls each child: the first name only, with an initial when two in a group
 * share it ("Mia H."), and a number when even that is the same. A surname a teacher typed never
 * leaves Scoluna.
 */
export function firstNames(
  kids: readonly { readonly id: string; readonly name: string }[],
): ReadonlyMap<string, string> {
  const split = kids.map(({ id, name }) => {
    const [first = '', ...rest] = name.trim().split(/\s+/);
    const initial = [...(rest.at(-1) ?? '')][0];
    return { id, first, full: initial ? `${first} ${initial.toUpperCase()}.` : first };
  });
  const count = (names: readonly string[]) => {
    const counts = new Map<string, number>();
    for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
    return counts;
  };
  const firsts = count(split.map(({ first }) => first));
  const named = split.map(({ id, first, full }) => ({
    id,
    name: firsts.get(first)! > 1 ? full : first,
  }));
  const names = count(named.map(({ name }) => name));
  const seen = new Map<string, number>();
  return new Map(
    named.map(({ id, name }) => {
      if (names.get(name) === 1) return [id, name];
      const number = (seen.get(name) ?? 0) + 1;
      seen.set(name, number);
      return [id, `${name} (${number})`];
    }),
  );
}
