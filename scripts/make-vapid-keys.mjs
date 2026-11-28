// Makes the key pair that lets your server send push notifications to your devices. Run with: npm run vapid
//
//   PUBLIC key  -> VITE_VAPID_PUBLIC_KEY  (in .env.local and your host's build settings; safe to share)
//   PRIVATE key -> Supabase function secret VAPID_PRIVATE_KEY  (keep it secret; never put it in the app)
import { createECDH, generateKeyPairSync } from 'node:crypto';
import { pathToFileURL } from 'node:url';

/** A P-256 key pair in the URL-safe base64 form the Web Push standard uses. */
export function makeVapidKeys() {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const pub = publicKey.export({ format: 'jwk' });
  const priv = privateKey.export({ format: 'jwk' });
  const publicKeyB64 = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, 'base64url'), Buffer.from(pub.y, 'base64url')]).toString('base64url');
  return { publicKey: publicKeyB64, privateKey: priv.d };
}

/** True when the public key really belongs to the private key. */
export function matches({ publicKey, privateKey }) {
  const ecdh = createECDH('prime256v1');
  ecdh.setPrivateKey(Buffer.from(privateKey, 'base64url'));
  return ecdh.getPublicKey().toString('base64url') === publicKey;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const keys = makeVapidKeys();
  console.log('\nPUBLIC key  (goes in .env.local as VITE_VAPID_PUBLIC_KEY):\n' + keys.publicKey);
  console.log('\nPRIVATE key (goes in Supabase as the secret VAPID_PRIVATE_KEY, and nowhere else):\n' + keys.privateKey + '\n');
}
