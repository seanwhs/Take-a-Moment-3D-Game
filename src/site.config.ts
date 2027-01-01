/**
 * Edit this file to change the site's wording, author credit and help numbers.
 * Everything else (books, comics, videos, stories, documents) comes from /content.
 */
// Scamwatch's online form is closed for the holidays. This note hides itself when it reopens.
const scamwatchClosed = Date.now() < Date.parse('2027-01-04T12:00:00+11:00')

export const siteConfig = {
  name: 'Take a Moment',
  tagline: 'Scam safety for everyone',
  author: 'Sean Wong',
  // The central rule shown on the home page. Order = Stop, Pause, Go.
  rule: [
    { word: 'Don’t give.', detail: 'Never share a one-time passcode (OTP) or verification code — or your password or money — just because a message asks you to.' },
    { word: 'Don’t click.', detail: 'Don’t click links or open attachments, and never ring a number the message gives you. Verify using a number or website you already trust.' },
    { word: 'Verify.', detail: 'Check through a door you chose yourself: your bank’s app, the number on your card, or a number you already have or find on the official website.' },
  ],
  // Help numbers (Singapore). Confirm on the official sites before each release.
  helplines: [
    { name: 'ScamShield Helpline', number: '1799', tel: '1799', note: 'Open 24 hours. Ask if a message or call is a known scam.', site: 'https://www.scamshield.gov.sg' },
    { name: 'Police Hotline', number: '1800-255-0000', tel: '18002550000', note: 'To report a scam or get advice.', site: 'https://www.police.gov.sg' },
    { name: 'Police report online', number: '', tel: '', note: 'If you lost money or details, lodge a report from home.', site: 'https://www.police.gov.sg/e-services/lodge-police-report' },
    { name: 'National Mindline', number: '1771', tel: '1771', note: '24-hour emotional support. Being scammed hurts more than most things; shame and panic are treatable, and you are not the first.', site: 'https://www.imher.gov.sg/mental-health-matters/national-mindline' },
  ],
  // Reporting contacts outside Singapore. Checked December 2026. Confirm before each release.
  overseas: [
    { country: 'Malaysia', text: 'National Scam Response Centre: 997', url: '' },
    { country: 'Australia', text: scamwatchClosed
      ? 'Scamwatch (not a police report). Email ScamwatchInterimReporting@accc.gov.au. If you lost money, report it at cyber.gov.au/report'
      : 'Scamwatch (not a police report)', url: 'https://www.scamwatch.gov.au/report-a-scam' },
    { country: 'United Kingdom', text: 'Report Fraud: 0300 123 2040. In Scotland, call Police Scotland on 101', url: 'https://www.reportfraud.police.uk' },
    { country: 'United States', text: 'ReportFraud.ftc.gov', url: 'https://reportfraud.ftc.gov' },
    { country: 'Canada', text: 'Canadian Anti-Fraud Centre: 1-888-495-8501', url: 'https://antifraudcentre-centreantifraude.ca' },
  ],
  policeReportUrl: 'https://www.police.gov.sg/e-services/lodge-police-report',
  emergency: { label: 'In danger right now? Call the Police', number: '999', tel: '999' },
} as const
