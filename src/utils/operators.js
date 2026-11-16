// Single source of truth for the CRM's rule operators (Approval Management > Add Rules, and anywhere a rule is shown).
//
// DISPLAY RULE
//  - FORMS (inputs where the user picks an operator, e.g. the Approval Management wizard): math operators show the text
//    AND the symbol, "Is (=)", "Greater Than (>)"; every other operator is plain text.
//  - DETAIL / VIEW pages and any other read-only display: math operators show the symbol only (full name as tooltip /
//    aria-label); every other operator is plain text.
// To change which operators count as math, edit MATH_OPERATOR_SYMBOLS only.

// All 17 operators the live CRM offers, in the CRM's order.
export const OPERATOR_NAMES = [
  'Is', 'Is Not', 'Is Empty', 'Is Not Empty', 'Is One Of', 'Is Not One Of', 'Contains', 'Less Than', 'Less Or Equal',
  'Greater Than', 'Greater Or Equal', 'Between', 'Not Between', 'Begins With', 'Not Begins With', 'Ends With', 'Not Ends With',
]

// The math operators (6) -> their symbol. Everything not listed here is text.
export const MATH_OPERATOR_SYMBOLS = {
  'Is': '=',
  'Is Not': '≠',
  'Less Than': '<',
  'Less Or Equal': '≤',
  'Greater Than': '>',
  'Greater Or Equal': '≥',
}

// Behaviour groups (what value input an operator needs). Names only; presentation goes through the helpers below.
export const EMPTY_OPERATORS = ['Is Empty', 'Is Not Empty'] // no value input
export const MULTI_OPERATORS = ['Is One Of', 'Is Not One Of'] // multi-select value
export const BETWEEN_OPERATORS = ['Between', 'Not Between'] // two value inputs

export const isMathOperator = (name) => Object.prototype.hasOwnProperty.call(MATH_OPERATOR_SYMBOLS, name)
export const operatorSymbol = (name) => (isMathOperator(name) ? MATH_OPERATOR_SYMBOLS[name] : '')

// VIEW pages: what to render for an operator: its symbol if it is a math operator, otherwise its name.
export const operatorLabel = (name) => (isMathOperator(name) ? MATH_OPERATOR_SYMBOLS[name] : name)

// FORMS: text plus symbol for math operators ("Is (=)", "Greater Than (>)"), plain text for the rest.
export const operatorFormLabel = (name) => (isMathOperator(name) ? `${name} (${MATH_OPERATOR_SYMBOLS[name]})` : name)

// Full name for tooltips and screen readers ("Greater Than"), plus the symbol for math ones ("Greater Than (>)").
export const operatorTitle = (name) => operatorFormLabel(name)

// Option object for <SearchableSelect> in FORMS: label is "Is (=)" style, searchable by name or symbol.
export const operatorOption = (name) => ({ value: name, label: operatorFormLabel(name), search: `${name} ${operatorSymbol(name)}`.trim() })
