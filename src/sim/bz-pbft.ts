// PBFT (Castro and Liskov 1999): one request through the normal case (section
// 4.2), counting messages only. Replica 0 is the primary; the replicas in
// `silent` receive but send nothing. The counts follow the paper's rules:
//
// - the primary sends a pre-prepare to every backup;
// - a backup that accepts it sends a prepare to every replica and logs its own;
// - a replica is prepared when it has the pre-prepare and 2f prepares from
//   different backups (the primary sends no prepare);
// - a prepared replica sends a commit to every replica and logs its own; it has
//   committed locally with 2f + 1 commits from different replicas;
// - the client takes a result once f + 1 replicas have sent it.
//
// Signatures, views and sequence numbers do not enter: every live replica here
// is correct, so the counts are all that decide the outcome.

export type ReplicaState = {
  id: number;
  prepares: number[]; // the backups whose prepare this replica logged
  prepared: boolean;
  commits: number[]; // the replicas whose commit this replica logged
  committed: boolean;
};

export type NormalCase = { n: number; f: number; replicas: ReplicaState[]; replies: number; accepted: boolean };

export function normalCase(n: number, f: number, silent: number[] = []): NormalCase {
  const live = Array.from({ length: n }, (_, i) => i).filter((i) => !silent.includes(i));
  const primaryLive = live.includes(0);
  // Backups that received a pre-prepare and send a prepare.
  const preparers = primaryLive ? live.filter((i) => i !== 0) : [];
  const replicas: ReplicaState[] = live.map((id) => ({ id, prepares: [...preparers], prepared: false, commits: [], committed: false }));
  for (const r of replicas) r.prepared = primaryLive && r.prepares.length >= 2 * f;
  const committers = replicas.filter((r) => r.prepared).map((r) => r.id);
  for (const r of replicas) {
    r.commits = [...committers];
    r.committed = r.prepared && r.commits.length >= 2 * f + 1;
  }
  const replies = replicas.filter((r) => r.committed).length;
  return { n, f, replicas, replies, accepted: replies >= f + 1 };
}

// The new primary's choice in a view change (section 4.4). Each view-change
// message carries, for every request its sender prepared after the latest
// stable checkpoint, a certificate: the pre-prepare and 2f matching prepares,
// which fix a sequence number, a view and a request. For every sequence number
// from the one after the checkpoint to the highest one any certificate names,
// the new primary proposes again the request of the certificate with the
// highest view; where no certificate names the number, it fills the gap with a
// null request, whose execution is a no-op.

export type Certificate = { seq: number; view: number; request: string };
export const NULL_REQUEST = "null";

export function newViewProposals(certs: Certificate[], stable = 0): Array<{ seq: number; request: string }> {
  const after = certs.filter((c) => c.seq > stable);
  const top = Math.max(stable, ...after.map((c) => c.seq));
  const out: Array<{ seq: number; request: string }> = [];
  for (let seq = stable + 1; seq <= top; seq++) {
    const named = after.filter((c) => c.seq === seq);
    const best = named.reduce<Certificate | null>((b, c) => (b === null || c.view > b.view ? c : b), null);
    out.push({ seq, request: best ? best.request : NULL_REQUEST });
  }
  return out;
}
