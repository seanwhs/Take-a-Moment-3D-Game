/**
 * The first hour: a hand-picked order through the Pause Room, designed like a
 * curriculum, not a shuffle — easy hook, contrast with a genuine message, an
 * OTP lesson, authority under pressure, a chain that escalates on screen,
 * and a quiet closer so the room ends feeling ordinary, which is the goal.
 */
export interface TourStop {
  room: string
  before: string
  after: string
}

export const TOUR: TourStop[] = [
  { room: 'parcel',
    before: 'The gentlest start: one text, one small fee, no drama yet. Notice the two moves — a worry, and a doorway that is not yours.',
    after: 'You just met hook and ask, naked as a postcard. Everything else in this room is these two wearing better clothes.' },
  { room: 'genuine-telco',
    before: 'Now a real message with no trouble in it. Count what it asks for: nothing. Calm is a signature fraud cannot copy.',
    after: 'That feeling — “boring, so fine” — is the second half of the skill. Safety has a texture, and you just touched it.' },
  { room: 'bank-alert',
    before: 'A bank-flavoured call about a charge. Watch for the code that “proves” your identity; codes are doors, not signatures.',
    after: 'If there is one habit to keep off this site, it is this one: the code belongs to you alone.' },
  { room: 'government-call',
    before: 'Uniform on the phone. The lesson here is not the badge — it is the two facts that ride with it: they contacted you first, and it cannot wait.',
    after: 'Authority plus hurry is the costume, and you now know both pieces of it. Real offices survive being called back.' },
  { room: 'two-step',
    before: 'Your first three-turn call: a text, then a ring, then a “transfer to another department”. Keep your eye on the wall lights — the road itself is the lesson.',
    after: 'Scams are a process, not an event. Seeing a process fail early is exactly the skill this whole room teaches.' },
  { room: 'sunday-dinner',
    before: 'The tour ends the way safety feels in real life: family, small plans, nothing asked. Read it, smile, close the app.',
    after: 'You have seen the six faces of the thing and the one face of the ordinary. The rest of 77 rooms are practice; this hour was the map.' },
]
