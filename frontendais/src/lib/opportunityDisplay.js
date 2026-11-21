/**
 * Shared display helpers for opportunity metadata.
 *
 * The list, detail, recommended and saved pages all render the same three
 * fields, and all three used to be hardcoded per page. That is how the same
 * bug ended up in four files: a missing deadline was rendered as
 * "Always Open" (which claims the opportunity never closes, when the truth is
 * that the source page simply never published a date) and a missing country
 * was rendered as "Worldwide" (which claims the opportunity is open to every
 * nationality, when the truth is that the scraper could not resolve a country).
 * Both are separate concepts, so both get their own label here.
 */

export const DEADLINE_NOT_STATED = 'Not stated by source';
export const DEADLINE_CLOSED = 'Closed';
export const COUNTRY_NOT_RESOLVED = 'Country not specified';

const MS_PER_DAY = 1000 * 60 * 60 * 24;
export const URGENT_WINDOW_DAYS = 14;

const toDateOnly = (value) =>
  typeof value === 'string' ? value.split('T')[0] : value;

/**
 * Describe an opportunity's deadline.
 *
 * @returns {{
 *   kind: 'none' | 'closed' | 'upcoming',
 *   text: string,
 *   daysLeft: number|null,
 *   isUrgent: boolean,
 *   isUrgentEligible: boolean,
 *   reason: string|null
 * }}
 */
export const describeDeadline = (opportunity) => {
  const deadline = toDateOnly(opportunity?.deadline);
  const status = opportunity?.deadline_status ?? null;
  const reason = opportunity?.deadline_status_reason ?? null;

  // `deadline_status` is authoritative: the pipeline marks a row
  // 'unavailable' when no closing date exists on the source page, and
  // 'expired' once the date has passed.
  if (!deadline) {
    // Show more specific message based on the reason
    const text = reason
      ? formatDeadlineReason(reason)
      : DEADLINE_NOT_STATED;

    return {
      kind: 'none',
      text,
      daysLeft: null,
      isUrgent: false,
      isUrgentEligible: false,
      reason,
    };
  }

  const target = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return {
      kind: 'none',
      text: DEADLINE_NOT_STATED,
      daysLeft: null,
      isUrgent: false,
      isUrgentEligible: false,
      reason: 'Invalid date format',
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((target - today) / MS_PER_DAY);

  if (status === 'expired' || daysLeft < 0) {
    return {
      kind: 'closed',
      text: `${deadline} (${DEADLINE_CLOSED.toLowerCase()})`,
      daysLeft,
      isUrgent: false,
      isUrgentEligible: false,
      reason: 'Deadline has passed',
    };
  }

  return {
    kind: 'upcoming',
    text: deadline,
    daysLeft,
    isUrgent: daysLeft >= 0 && daysLeft <= URGENT_WINDOW_DAYS,
    isUrgentEligible: true,
    reason: null,
  };
};

/**
 * Format the deadline reason into a user-friendly message.
 */
const formatDeadlineReason = (reason) => {
  if (!reason) return DEADLINE_NOT_STATED;

  // Convert technical reasons to user-friendly messages
  const reasonMap = {
    'No deadline provided on the page.': 'Rolling deadline',
    'Reported deadline matches crawl date, position is open on a rolling basis.': 'Rolling deadline',
    'Reported deadline matches publication date, position is open on a rolling basis.': 'Rolling deadline',
    'Rolling deadline (open until filled)': 'Rolling deadline',
    'Extracted deadline from page content': 'Deadline stated on page',
  };

  // Check if the reason contains key phrases
  if (reason.includes('Rolling deadline') || reason.includes('rolling basis')) {
    return 'Rolling deadline';
  }
  if (reason.includes('Extracted deadline')) {
    return 'Deadline stated on page';
  }
  if (reason.includes('No deadline provided')) {
    return 'Rolling deadline';
  }

  return reasonMap[reason] || DEADLINE_NOT_STATED;
};

/**
 * The location to show. A null country means the scraper never resolved one,
 * which is NOT the same as "open to the whole world".
 */
export const describeLocation = (opportunity) => {
  const name = opportunity?.country?.name;
  if (!name) return COUNTRY_NOT_RESOLVED;
  if (opportunity?.location_type) {
    return `${name} (${opportunity.location_type})`;
  }
  return name;
};

/** True when the source page published a closing date at all. */
export const hasDeadline = (opportunity) =>
  Boolean(toDateOnly(opportunity?.deadline));

/** True when the opportunity can no longer be applied to. */
export const isDeadlinePassed = (opportunity) => {
  if (opportunity?.deadline_passed) return true;
  return describeDeadline(opportunity).kind === 'closed';
};

/** Human-readable Ethiopian-eligibility verdict, plus why. */
export const describeEligibility = (status) =>
  ({
    eligible: 'Open to Ethiopians',
    potentially_eligible: 'Likely open to Ethiopians',
    not_eligible: 'Not open to Ethiopians',
    unknown: 'Eligibility not stated',
  }[status] ?? 'Eligibility not stated');

/** Tooltip copy explaining an "Eligibility not stated" badge on hover. */
export const ELIGIBILITY_HINTS = {
  eligible:
    'The source page explicitly confirms Ethiopian applicants may apply.',
  potentially_eligible:
    'No rule excluding Ethiopian applicants was found, but the source does not confirm it either.',
  not_eligible: 'The source page explicitly excludes Ethiopian applicants.',
  unknown:
    'The source page states no citizenship or eligibility rule, so we could not confirm whether Ethiopians may apply. Check the official page before applying.',
};

export const eligibilityBadgeStyle = (status) =>
  ({
    eligible: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    potentially_eligible: 'bg-amber-50 text-amber-700 border-amber-200',
    not_eligible: 'bg-red-50 text-red-700 border-red-200',
    unknown: 'bg-slate-100 text-slate-600 border-slate-200',
  }[status] ?? 'bg-slate-100 text-slate-600 border-slate-200');