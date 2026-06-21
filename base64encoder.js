export function numberToBase64(num) {
  // convert number to string first
  const str = num.toString();

  // convert to base64
  return Buffer.from(str, "utf-8").toString("base64");
}

export function base64ToNumber(base64) {
  const decoded = Buffer.from(base64, "base64").toString("utf-8");
  return Number(decoded);
}
