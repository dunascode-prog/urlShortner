// snowflake.js

const EPOCH = 1704067200000n; // Jan 1, 2024

const MACHINE_ID = 1n;

const MACHINE_BITS = 10n;
const SEQUENCE_BITS = 12n;

const MAX_SEQUENCE = (1n << SEQUENCE_BITS) - 1n;

let lastTimestamp = 0n;
let sequence = 0n;

function currentTimestamp() {
  return BigInt(Date.now());
}

export function generateId() {
  let timestamp = currentTimestamp();

  if (timestamp < lastTimestamp) {
    throw new Error("Clock moved backwards");
  }

  if (timestamp === lastTimestamp) {
    sequence = (sequence + 1n) & MAX_SEQUENCE;

    if (sequence === 0n) {
      while (timestamp <= lastTimestamp) {
        timestamp = currentTimestamp();
      }
    }
  } else {
    sequence = 0n;
  }

  lastTimestamp = timestamp;

  return (
    ((timestamp - EPOCH) << (MACHINE_BITS + SEQUENCE_BITS)) |
    (MACHINE_ID << SEQUENCE_BITS) |
    sequence
  );
}
