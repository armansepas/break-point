export const policies = {
  request: "New key for every request",
  customer: "One key per customer",
  operation: "One key per payment attempt",
};

// The simulated provider atomically reuses the first receipt for a given key.
export function replay(policy: keyof typeof policies) {
  const receipts = new Map<string, string>();
  return ["pay-42-a", "pay-42-a", "pay-43-a"].map((operation, i) => {
    const key = { request: "req-" + i, customer: "Mina", operation }[policy];
    const previous = receipts.get(key);
    const receipt = previous ?? "C" + (receipts.size + 1);
    receipts.set(key, receipt);
    return {
      label: ["Dinner", "Retry after timeout", "Second order"][i],
      key,
      receipt,
      pass: receipt === ["C1", "C1", "C2"][i],
    };
  });
}
