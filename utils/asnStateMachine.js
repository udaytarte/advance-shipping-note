const VALID_TRANSITIONS = {
  draft: ['submitted', 'cancelled'],
  submitted: ['in_transit', 'cancelled'],
  in_transit: ['arrived', 'cancelled'],
  arrived: ['receiving', 'cancelled'],
  receiving: ['received', 'partially_received', 'discrepancy'],
  discrepancy: ['received', 'partially_received', 'cancelled'],
  received: [],
  partially_received: [],
  cancelled: []
};

const validateStateTransition = (currentStatus, nextStatus) => {
  if (!VALID_TRANSITIONS[currentStatus]) return false;
  return VALID_TRANSITIONS[currentStatus].includes(nextStatus);
};

module.exports = { validateStateTransition, VALID_TRANSITIONS };
