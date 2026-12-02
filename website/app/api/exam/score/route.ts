import exam from '@/site-logic/practice/exam.json';
import { maxTotal } from '@/site-logic/practice/exam.mjs';
import { recordExam } from '@/site-logic/practice/examStore';

// The one request the exam makes after it loads (R-EXAM-007): POST { set, total } on finishing. It counts the total in the set's
// hash and returns the percentile of R-EXAM-014. Nothing else goes with it: no answer, no name, no address is read or kept.
// Best-effort in the site's usual way: with no store the answer is { ok: false } and the result says too few have taken the set.
export const runtime = 'nodejs';

export async function POST(req: Request) {
  let body: { set?: unknown; total?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') return Response.json({ ok: false, error: 'bad_json' }, { status: 400 });
  const total = Number(body.total);
  const low = -exam.penalty * exam.questions.length;
  if (body.set !== exam.set || !Number.isInteger(total) || total < low || total > maxTotal(exam)) {
    return Response.json({ ok: false, error: 'bad_record' }, { status: 400 });
  }
  const p = await recordExam(exam.set, total);
  if (!p) return Response.json({ ok: false });
  return Response.json({ ok: true, ...p });
}
