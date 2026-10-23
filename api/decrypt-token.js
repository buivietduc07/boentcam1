
function fromHex(hex) {
  if (typeof hex !== "string" || !/^(?:[0-9a-fA-F]{2})*$/.test(hex)) {
    throw new Error("Invalid hexadecimal value");
  }

  return Uint8Array.from(
    hex.match(/.{2}/g) || [],
    (byte) => parseInt(byte, 16)
  );
}

export async function decryptTelegramToken() {
  const keyHex = process.env.TOKEN_ENCRYPTION_KEY;
  const ciphertextHex = process.env.TOKEN_CIPHERTEXT;
  const nonceHex = process.env.TOKEN_NONCE;
  const tagHex = process.env.TOKEN_TAG;

  if (!keyHex || !ciphertextHex || !nonceHex || !tagHex) {
    throw new Error("Missing encryption configuration");
  }

  const keyBytes = fromHex(keyHex);
  const ciphertext = fromHex(ciphertextHex);
  const nonce = fromHex(nonceHex);
  const tag = fromHex(tagHex);

  if (
    keyBytes.length !== 32 ||
    nonce.length !== 12 ||
    tag.length !== 16 ||
    ciphertext.length === 0
  ) {
    throw new Error("Invalid AES-256-GCM data");
  }

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    ["decrypt"]
  );

  const combined = new Uint8Array(
    ciphertext.length + tag.length
  );

  combined.set(ciphertext);
  combined.set(tag, ciphertext.length);

  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: nonce, tagLength: 128 },
    cryptoKey,
    combined
  );

  return new TextDecoder().decode(plaintext);
}
