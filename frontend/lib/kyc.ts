export interface CountryOption {
  code: string
  name: string
  currency: string
  flag_emoji: string
  document_label: string
  document_type: string
  document_format: string
  dial_code: string
  example_document: string
}

export const FALLBACK_COUNTRIES: CountryOption[] = [
  {
    code: "NG",
    name: "Nigeria",
    currency: "NGN",
    flag_emoji: "🇳🇬",
    document_label: "National Identity Number (NIN)",
    document_type: "nin",
    document_format: "11 digits",
    dial_code: "+234",
    example_document: "12345678901",
  },
  {
    code: "US",
    name: "United States",
    currency: "USD",
    flag_emoji: "🇺🇸",
    document_label: "Social Security Number (SSN)",
    document_type: "ssn",
    document_format: "9 digits",
    dial_code: "+1",
    example_document: "123456789",
  },
  {
    code: "KE",
    name: "Kenya",
    currency: "KES",
    flag_emoji: "🇰🇪",
    document_label: "National ID Number",
    document_type: "national_id",
    document_format: "8 digits",
    dial_code: "+254",
    example_document: "12345678",
  },
  {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    flag_emoji: "🇬🇧",
    document_label: "National Insurance (NI) Number",
    document_type: "ni_number",
    document_format: "9 alphanumeric",
    dial_code: "+44",
    example_document: "QQ123456A",
  },
  {
    code: "GH",
    name: "Ghana",
    currency: "GHS",
    flag_emoji: "🇬🇭",
    document_label: "Ghana Card (PIN)",
    document_type: "ghana_card",
    document_format: "10-15 chars",
    dial_code: "+233",
    example_document: "GHA-123456789-0",
  },
  {
    code: "ZA",
    name: "South Africa",
    currency: "ZAR",
    flag_emoji: "🇿🇦",
    document_label: "South African ID",
    document_type: "sa_id",
    document_format: "13 digits",
    dial_code: "+27",
    example_document: "9001015009087",
  },
  {
    code: "CA",
    name: "Canada",
    currency: "CAD",
    flag_emoji: "🇨🇦",
    document_label: "Social Insurance Number (SIN)",
    document_type: "sin",
    document_format: "9 digits",
    dial_code: "+1",
    example_document: "123456789",
  },
  {
    code: "DE",
    name: "Germany / EU",
    currency: "EUR",
    flag_emoji: "🇪🇺",
    document_label: "National Identity Card",
    document_type: "national_id",
    document_format: "9-10 chars",
    dial_code: "+49",
    example_document: "T220001293",
  },
]

