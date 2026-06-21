export function encode(num) {
  const chars =
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

  let n = BigInt(num);
  let result = "";

  while (n > 0n) {
    const remainder = Number(n % 62n);

    result = chars[remainder] + result;

    n = n / 62n;
  }

  return result || "0";
}
