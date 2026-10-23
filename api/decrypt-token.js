
import crypto from "node:crypto";

export function decryptTelegramToken() {
  const keyHex = process.env.TOKEN_ENCRYPTION_KEY;
  const ciphertextHex = process.env.TOKEN_CIPHERTEXT;
  const nonceHex = process.env.TOKEN_NONCE;
  const tagHex = process.env.TOKEN_TAG;

  if (!keyHex || !ciphertextHex || !nonceHex || !tagHex) {
    throw new Error("Missing encryption environment variables");
  }

  const key = Buffer.from(keyHex, "hex");
  const ciphertext = Buffer.from(ciphertextHex, "hex");
  const nonce = Buffer.from(nonceHex, "hex");
  const tag = Buffer.from(tagHex, "hex");

  if (key.length !== 32 || nonce.length !== 12 || tag.length !== 16) {
    throw new Error("Invalid AES-256-GCM configuration");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    nonce
  );

  decipher.setAuthTag(tag);

  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final()
  ]).toString("utf8");
}
