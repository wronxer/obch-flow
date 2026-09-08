export function findClientCardForAdvisor(clients, referenceClient, advisorId) {
  if (!referenceClient || !advisorId) return null;
  return clients.find(c =>
    c.advisor_id === advisorId &&
    c.id !== referenceClient.id &&
    (
      (referenceClient.birth_number && c.birth_number === referenceClient.birth_number) ||
      (referenceClient.email && c.email === referenceClient.email) ||
      (referenceClient.phone && c.phone === referenceClient.phone)
    )
  ) || null;
}
