/**
 * What to do with a scam once you have spotted it, by the way it arrived.
 * Used by the Report page, the message checker and the game, so the advice always matches.
 * Phone menus change between versions: review these steps from time to time.
 */
export type Via = 'text' | 'email' | 'chat' | 'call' | 'social' | 'web'

export interface Step { title: string; text: string; how?: string[] }
export interface Channel { id: Via; label: string; short: string; steps: Step[] }

const keepProof: Step = {
  title: 'Take a screenshot',
  text: 'Screenshot the message and who sent it, plus any web address, email header or payment receipt, before anything is removed. You will need them for your report.',
}

export const CHANNELS: Channel[] = [
  {
    id: 'text', label: 'Text message (SMS or iMessage)', short: 'Text message',
    steps: [
      { title: 'Do not reply or tap', text: 'No link, no number, not even “STOP”. A reply tells the sender your number is in use.' },
      keepProof,
      { title: 'Report it', text: 'Report before you delete, while you still have the message.', how: [
        'ScamShield app: choose Report a Scam and add your screenshot.',
        'iPhone: if you see “Report Junk” or “Report Spam” under the message, tap it.',
        'Android (Google Messages): press and hold the conversation, choose Block, and tick Report spam.',
      ] },
      { title: 'Block the sender', text: 'Scammers change numbers, but blocking still stops this one.', how: [
        'iPhone: open the message, tap the number at the top, then Block.',
        'Android: open the message, tap the three dots, then Block and report spam.',
      ] },
      { title: 'Delete it', text: 'So that nobody taps it later by mistake. If police are investigating, wait until the officer says you may.' },
    ],
  },
  {
    id: 'email', label: 'Email', short: 'Email',
    steps: [
      { title: 'Do not reply, click or open', text: 'Leave links and attachments alone, including an “unsubscribe” link in a suspicious email.' },
      keepProof,
      { title: 'Report it', text: 'Use the report button in your email, and ScamShield.', how: [
        'Gmail: open the email, tap the three dots, then Report phishing.',
        'Outlook: choose Report, then Report phishing.',
        'Other email: look for Report spam, Junk or Phishing.',
        'ScamShield app: choose Report a Scam and add your screenshot.',
      ] },
      { title: 'Block the sender', text: 'In the email menu, choose Block sender (the wording differs a little between apps).' },
      { title: 'Delete it', text: 'Delete the email, then empty the Bin or Trash. If police are investigating, keep it until the officer says you may delete.' },
    ],
  },
  {
    id: 'chat', label: 'WhatsApp, Telegram or another chat app', short: 'Chat app',
    steps: [
      { title: 'Stop replying', text: 'You do not owe an explanation or a goodbye. Do not join any group they invite you to.' },
      keepProof,
      { title: 'Report it in the app', text: 'Report before you delete the chat.', how: [
        'WhatsApp: open the chat, tap the name or number, then Report.',
        'Telegram: open the chat or group, tap the name, then look for Report.',
        'ScamShield app: choose Report a Scam and add your screenshot.',
      ] },
      { title: 'Block the sender', text: 'In the same menu, choose Block. Leave any group you were added to.' },
      { title: 'Delete the chat', text: 'If police are investigating, keep it until the officer says you may delete. If it pretended to be someone you know, call that person on their usual number and tell them.' },
    ],
  },
  {
    id: 'call', label: 'Phone call', short: 'Phone call',
    steps: [
      { title: 'Hang up', text: 'You do not need to be polite or give a reason. Do not press any numbers, and do not call back.' },
      { title: 'Write it down', text: 'Note the number, the time, who they claimed to be and what they asked for. It stays in your recent calls.' },
      { title: 'Report it', text: 'Report the number so others can be protected.', how: [
        'ScamShield app: choose Report a Scam, then the option for a call.',
        'Not sure it was a scam? Call the ScamShield Helpline on 1799.',
      ] },
      { title: 'Block the caller', text: 'Block the number on your phone. A home phone may need your phone company’s help.', how: [
        'iPhone: Phone, then Recents, tap the ⓘ beside the number, then Block Caller. If you cannot see it, go to Settings, Apps, Phone, Blocked Contacts.',
        'Android: Phone, then Recents, press and hold the number, then Block or Report spam.',
      ] },
      { title: 'Check with someone you trust', text: 'A frightening call leaves you shaken. Tell a family member or friend what was said.' },
    ],
  },
  {
    id: 'social', label: 'Social media or online marketplace', short: 'Social or marketplace',
    steps: [
      { title: 'Stop, and stay on the platform', text: 'Do not move to another chat app or pay outside the platform’s own checkout.' },
      keepProof,
      { title: 'Report the profile, post or advert', text: 'Use the three dots on the profile, post or listing, then Report.', how: [
        'Also send it to ScamShield, with your screenshot.',
      ] },
      { title: 'Block the account', text: 'From the same menu, choose Block.' },
      { title: 'Delete the conversation', text: 'If police are investigating, keep it until the officer says you may delete. Otherwise remove the chat, and warn friends if the account copied someone you know.' },
    ],
  },
  {
    id: 'web', label: 'Website, pop-up or QR code', short: 'Website or QR',
    steps: [
      { title: 'Close the page', text: 'Do not type anything, download anything or ring a number shown in a pop-up.' },
      keepProof,
      { title: 'Report it', text: 'Send the web address or screenshot to ScamShield.', how: [
        'A sticker over a real QR code? Tell the shop, carpark operator or staff nearby.',
      ] },
      { title: 'Remove what it left behind', text: 'Delete any file you downloaded and uninstall any app you were told to add. If an app was installed, switch on flight mode and call your bank from another phone.' },
    ],
  },
]

export const channelById = (id: string | null) => CHANNELS.find((c) => c.id === id)

/** Match a game scenario to the right set of steps. */
export function viaFor(device: string, channel: string): Via {
  if (device === 'landline' || /call/i.test(channel)) return 'call'
  if (/sms|text/i.test(channel)) return 'text'
  if (/e-?mail/i.test(channel)) return 'email'
  if (/market|social|facebook|instagram/i.test(channel)) return 'social'
  if (/qr|web/i.test(channel)) return 'web'
  return 'chat'
}
