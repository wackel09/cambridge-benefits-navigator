// PII Detection — runs client-side BEFORE anything is sent to the API

const PII_PATTERNS = [
  { name: "Social Security Number", regex: /\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/ },
  { name: "date of birth", regex: /\b(?:0[1-9]|1[0-2])[-\/]\s*(?:0[1-9]|[12]\d|3[01])[-\/]\s*(?:19|20)\d{2}\b/ },
  { name: "date of birth", regex: /\b(?:0[1-9]|[12]\d|3[01])[-\/]\s*(?:0[1-9]|1[0-2])[-\/]\s*(?:19|20)\d{2}\b/ },
  { name: "date of birth", regex: /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+(?:19|20)\d{2}\b/i },
  { name: "email address", regex: /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/ },
  { name: "credit or debit card number", regex: /\b(?:\d[-.\s]?){13,19}\b/ },
  { name: "bank account number", regex: /\b(?:account|acct|routing)\s*#?\s*:?\s*\d{6,17}\b/i },
  { name: "street address", regex: /\b\d{1,5}\s+(?:[A-Z][a-z]+\s){1,3}(?:St(?:reet)?|Ave(?:nue)?|Rd|Road|Blvd|Boulevard|Dr(?:ive)?|Ln|Lane|Way|Ct|Court|Pl(?:ace)?|Cir(?:cle)?|Ter(?:race)?)\b\.?\s*(?:#?\s*\d+[A-Za-z]?\b|(?:Apt|Unit|Suite|Ste|Fl|Floor)\s*\.?\s*#?\s*\d+[A-Za-z]?\b)?/i },
  { name: "driver's license number", regex: /\b(?:license|licence|dl|DL)\s*#?\s*:?\s*[A-Za-z0-9]{6,12}\b/i },
  { name: "passport number", regex: /\b(?:passport)\s*#?\s*:?\s*[A-Za-z0-9]{6,9}\b/i },
];

const PII_KEYWORDS = [
  { phrase: /\bmy\s+ssn\s+is\b/i, name: "Social Security Number" },
  { phrase: /\bmy\s+social\s+(?:security\s+)?(?:number|#)\s*(?:is)?\b/i, name: "Social Security Number" },
  { phrase: /\bmy\s+date\s+of\s+birth\s+is\b/i, name: "date of birth" },
  { phrase: /\bborn\s+on\s+\w+\s+\d/i, name: "date of birth" },
  { phrase: /\bi\s+was\s+born\b/i, name: "date of birth" },
  { phrase: /\bmy\s+dob\s+is\b/i, name: "date of birth" },
  { phrase: /\bmy\s+(?:bank|routing)\s+(?:account\s+)?number\b/i, name: "bank account number" },
  { phrase: /\bmy\s+(?:credit|debit)\s+card\b/i, name: "credit or debit card number" },
  { phrase: /\bmy\s+passport\s+(?:number|#)\b/i, name: "passport number" },
  { phrase: /\bmy\s+(?:driver'?s?\s+)?licen[sc]e\s+(?:number|#|is)\b/i, name: "driver's license number" },
];

export function detectPII(text) {
  const found = new Set();
  for (const { name, regex } of PII_PATTERNS) {
    if (regex.test(text)) found.add(name);
  }
  for (const { phrase, name } of PII_KEYWORDS) {
    if (phrase.test(text)) found.add(name);
  }
  return [...found];
}
