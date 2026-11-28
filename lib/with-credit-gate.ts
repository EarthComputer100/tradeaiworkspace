export async function runWithCreditGate<T>(
  _action: string,
  _metadataOrFn?: unknown,
  maybeFn?: () => Promise<T>,
  onCreditsUpdated?: (remainingCredits: number) => void
): Promise<T> {
  const exec = typeof _metadataOrFn === "function" ? (_metadataOrFn as () => Promise<T>) : maybeFn;
  if (!exec) {
    throw new Error("Missing execution callback in runWithCreditGate");
  }
  const result = await exec();
  if (onCreditsUpdated) {
    onCreditsUpdated(95);
  }
  return result;
}

export const withCreditGate = runWithCreditGate;
