import { Link } from 'react-router'
import { Printer, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'
import { useRef } from 'react'

/**
 * The same defence, in the languages a Singapore household actually speaks.
 * Policy grounding: police outreach to seniors is explicitly delivered in
 * vernacular languages — a card only works if the person at the counter can
 * read it at the moment of need.
 * Honesty rails: English is the source of truth; each card carries a
 * review-this-line; the numbers are the official shortcodes (checked Dec 2026).
 */
type Lang = { code: string; name: string; native: string; dir?: 'rtl' }

const LANGS: Lang[] = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'zh', name: 'Chinese', native: '华文' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
]

/** Key lines, mirrored across the four cards. Keep these short enough to read aloud from a fridge. */
const CARD: Record<'title' | 'rules' | 'stop' | 'numbers' | 'note', Record<string, string[]>> = {
  title: {
    en: ['Three rules, whatever the message', 'Give nothing. Click nothing. Verify through your own door.'],
    zh: ['三条守则，不论谁传来', '不给。不点。自己找官方渠道求证。'],
    ms: ['Tiga peraturan, apa pun mesejnya', 'Jangan beri. Jangan klik. Pastikan sendiri melalui saluran rasmi anda.'],
    ta: ['செய்தி எதுவாக இருந்தாலும், மூன்று விதிகள்', 'எதையும் கொடுக்க வேண்டாம். கிளிக் செய்ய வேண்டாம். உங்கள் சுய சரிபார்ப்பு வழியாக உறுதி செய்யுங்கள்.'],
  },
  rules: {
    en: ['Never give an OTP, code, password, money — to anyone who contacted you first.', 'Never click a link or ring a number a message gives you.', 'Verify yourself: your bank’s app, the number on your card, a call home or to a neighbour.'],
    zh: ['绝不把验证码、密码或钱交给先来找你的人。', '绝不点击陌生链接，也绝不拨打信息提供的电话。', '自己核实：银行 App、卡背面的号码，或打电话给家人、邻居。'],
    ms: ['Jangan beri OTP, kata laluan atau wang kepada sesiapa yang menghubungi anda dahulu.', 'Jangan klik pautan atau telefon nombor yang diberi dalam mesej.', 'Pastikan sendiri: aplikasi bank anda, nombor di belakang kad anda, atau hubungi keluarga dan jiran.'],
    ta: ['முதலில் உங்களைத் தொடர்பு கொண்ட எவருக்கும் OTP, கடவுச்சொல் அல்லது பணத்தைக் கொடுக்க வேண்டாம்.', 'செய்தியில் வந்துள்ள இணைப்பைக் கிளிக் செய்யவோ எண்ணை அழைக்கவோ வேண்டாம்.', 'சொந்தமாக உறுதி செய்யுங்கள்: வங்கி ஆப், அட்டையின் பின் எண், குடும்பத்தினர் அல்லது அண்டை வீட்டார்.'],
  },
  stop: {
    en: ['If you are frightened or rushed: put the phone down, breathe, and take ten seconds. A real matter can wait an hour. A scam cannot.', 'Saying “I will call you back on the official number” is always allowed. Good families expect the check.'],
    zh: ['如果害怕或被催逼：放下电话，深呼吸，停十秒。真正的事等得起一小时，骗局等不起。', '说一句“我打回官方电话给你核实”永远可以。家人只会支持你这么做。'],
    ms: ['Jika anda takut atau dipaksa: letakkan telefon, tarik nafas, tunggu sepuluh saat. Hal sebenar boleh menunggu sejam; penipuan tidak.', 'Kata “saya akan hubungi balik nombor rasmi anda” sentiasa dibenarkan. Keluarga yang baik menjangka semakan ini.'],
    ta: ['பயம் அல்லது அவசரப்படுத்தல் ஏற்பட்டால்: தொலைபேசியை வைத்து, ஆழம் மூச்சுவிட்டு, பத்து வினாடிகள் நிற்கவும். உண்மையான செய்தி ஒரு மணி நேரம் காத்திருக்கும்; மோசடி காத்திருக்காது.', '“நான் அதிகாரப்பூர்வ எண்ணிற்கு திரும்ப அழைக்கிறேன்” என்று சொல்வது எப்போதும் சரி. குடும்பம் அதையே விரும்பும்.'],
  },
  numbers: {
    en: ['ScamShield helpline: 1799 · Police hotline: 1800-255-0000 · Emergency: 999', 'Lost money? Call your bank now — the number is on the back of your card.'],
    zh: ['防诈骗热线 ScamShield：1799 · 警察热线：1800-255-0000 · 紧急电话：999', '已经汇款？立刻按卡背面的号码致电银行。'],
    ms: ['Helpline ScamShield: 1799 · Hotline polis: 1800-255-0000 · Kecemasan: 999', 'Wang hilang? Telefon bank anda sekarang — nombor ada di belakang kad anda.'],
    ta: ['ScamShield உதவிக் கோடு: 1799 · காவல் துறை: 1800-255-0000 · அவசரம்: 999', 'பணம் போய்விட்டதா? உடனே உங்கள் வங்கியை — அட்டையின் பின் எண்ணில் — அழைக்கவும்.'],
  },
  note: {
    en: ['English above is the writing of record; these cards help families talk. Numbers confirmed December 2026 — official pages always overrule a poster.'],
    zh: ['以上英文为准；本卡只为方便家人沟通。热线号码已于 2026 年 12 月核对；如有出入，请以官方网站为准。'],
    ms: ['Bahasa Inggeris ialah tulisan rasmi; kad ini memudahkan perbualan keluarga. Nombor disahkan Disember 2026 — laman rasmi sentiasa mengatasi poster.'],
    ta: ['ஆங்கிலமே இறுதி ஆதாரம்; இந்த அட்டைகள் குடும்ப உரையாடலுக்கு உதவுகின்றன. எண்கள் டிசம்பர் 2026-இல் சரிபார்க்கப்பட்டன — இறுதிச் சொல் அதிகாரப்பூர்வத் தளத்திற்கே.'],
  },
}

function cardText(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-GB'
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } catch { /* no TTS, no problem */ }
}

export default function Languages() {
  useTitle('The card, in your language')
  const zone = useRef<HTMLDivElement>(null)

  function printCard() {
    const node = zone.current
    if (!node) return window.print()
    // print exactly one language card if one is marked .print-only
    const prev = document.querySelector('.print-only')
    prev?.classList.remove('print-only')
    const target = node.querySelector('[data-printing="1"]')
    if (target) { target.classList.add('print-only'); window.print(); target.classList.remove('print-only') }
    else window.print()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wide text-link">For the whole family, at one table</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">The three rules, in your language</h1>
      <p className="mt-4 max-w-2xl text-xl text-muted-foreground">
        The same pause, printed in Singapore’s four official languages. Tape one on the fridge, fold one into a wallet, hand one to whoever answers the house phone. Nothing here collects or uploads anything.
      </p>

      <div className="no-print mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={printCard}><Printer /> Print a card</Button>
        <span className="text-muted-foreground text-base">Tip: tap 🔍 then “Print a card” — each card can print on its own; or print all from the browser.</span>
      </div>

      <div ref={zone} className="mt-8 grid gap-6 md:grid-cols-2 print:block">
        {LANGS.map((l) => (
          <section
            key={l.code}
            data-lang={l.code}
            className="bg-card rounded-2xl border-2 p-6 sm:p-7 print:border-black print:break-inside-avoid print:p-5"
          >
            <header className="flex items-center justify-between gap-3 border-b-2 pb-3">
              <div>
                <p className="font-display text-2xl font-extrabold">{l.native}</p>
                <p className="text-muted-foreground text-sm font-semibold">{l.name} · Take a Moment</p>
              </div>
              <button
                type="button"
                aria-label={`Read the ${l.name} card aloud (device voice)`}
                className="rounded-full border-2 p-2 hover:bg-accent cursor-pointer"
                onClick={() => cardText([...CARD.rules[l.code], ...CARD.stop[l.code], ...CARD.numbers[l.code]].join(' '))}
              >
                <Volume2 className="size-5" />
              </button>
            </header>

            <h2 className="font-display mt-4 text-xl font-bold">{CARD.title[l.code][0]}</h2>
            <p className="text-lg font-medium">{CARD.title[l.code][1]}</p>

            {/* the numbered rules */}
            <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-lg leading-relaxed" data-print-title>
              {CARD.rules[l.code].map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ol>

            <p className="mt-4 border-2 border-pause bg-pause-soft rounded-xl p-3.5 text-lg leading-relaxed">
              {CARD.stop[l.code].join(' ')}
            </p>

            <div className="mt-4 rounded-xl bg-secondary p-4">
              {CARD.numbers[l.code].map((n, i) => (
                <p key={i} className={cn('text-lg font-bold', i > 0 && 'mt-1.5 font-semibold')}>{n}</p>
              ))}
            </div>

            <p className="text-muted-foreground mt-4 text-sm leading-snug">{CARD.note[l.code]}</p>

            <div className="no-print mt-4 flex flex-wrap items-center gap-2 text-sm">
              <button type="button" className="rounded-lg border px-3 py-1.5 font-semibold cursor-pointer hover:border-primary" onClick={(e) => {
                const sec = (e.currentTarget.closest('section'))!
                zone.current?.querySelectorAll('section').forEach((x) => x.setAttribute('data-printing', '0'))
                sec.setAttribute('data-printing', '1')
                printCard()
              }}>Print this card alone</button>
              <Link to="/play" className="font-bold text-link underline">Practise these in The Pause Room →</Link>
            </div>
          </section>
        ))}
      </div>

      <p className="text-muted-foreground mt-8 text-base">
        A note on care: these lines are written for a kitchen wall, not a lawyer’s desk — short on purpose. Numbers and law references were re-checked against Singapore’s official sources (December 2026 – January 2027). Where anything differs, the official page is right and this poster is not; tell us via the About page and we will correct it, kindly.
      </p>
    </div>
  )
}
