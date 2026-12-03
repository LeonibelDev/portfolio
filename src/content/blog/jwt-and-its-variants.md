---
title: "JWT and Its Variants: JWS, JWE, and Choosing the Right Token"
description: "A practical guide to JSON Web Tokens: what the three segments actually mean, when to sign, when to encrypt, and how to avoid the classic mistakes."
pubDate: 2026-12-03
tags: ["Security", "Backend", "JWT", "Authentication"]
cover: "/blog/jwt-variants.svg"
coverAlt: "Diagram of a JWT with header, payload and signature segments, plus the JWS, JWE and nested JWT variants."
featured: true
---

JWT is one of those acronyms that quietly does too much work. It gets used for access tokens, ID tokens, session cookies, API keys, and occasionally as a synonym for “authentication” itself. That ambiguity is where most of the trouble starts.

A JSON Web Token is not a security protocol. It is a **claims container**: a compact, URL-safe way to move a set of statements between two parties. The security properties come from how that container is serialized and protected — usually as a **JWS** (signed) or a **JWE** (encrypted).

Once you separate the container from the protection, the family makes much more sense.

## A token is a container, not a security guarantee

A JWT has three logical parts:

- **Header** — metadata about the token, such as the signing algorithm (`alg`), the token type (`typ`), and sometimes a key identifier (`kid`).
- **Payload** — the claims. Registered claims like `iss`, `sub`, `aud`, and `exp` live alongside anything your application defines.
- **Signature** — proof that the header and payload were produced by someone who had the right key.

In compact serialization, those parts are base64url-encoded and joined with dots:

```plaintext
base64url(header) . base64url(payload) . signature
```

That is the format you see in an `Authorization: Bearer ...` header. It is compact, easy to pass through HTTP, and easy to inspect.

It is also **not encrypted**. Base64url is an encoding, not a cryptographic operation. Anyone holding the token can decode the header and payload. The signature protects integrity, not confidentiality.

<figure class="diagram">
  <div class="diagram-scroll">
    <img src="/blog/jwt-variants.svg" alt="Diagram showing a JWT split into header, payload and signature, with JWS, JWE and nested JWT variants" width="1000" height="780" loading="lazy" />
  </div>
  <figcaption>The JWT container, its signed and encrypted serializations, and where nested tokens fit.</figcaption>
</figure>

That distinction is the first rule: **never put a secret in a JWT payload unless the token is encrypted**. A signed token is readable by anyone who intercepts it.

## JWS: signed tokens

A JWS is a JWT with a cryptographic signature. The compact form is the familiar three-part token. The signature is computed over the encoded header and payload, using a key and an algorithm.

Common choices:

| Algorithm | Key type | Use it when |
| --- | --- | --- |
| `HS256` | Shared secret | One service signs and verifies, or a small trusted group shares the key. |
| `RS256` | RSA key pair | Many services verify tokens through a public JWKS endpoint. |
| `ES256` | ECDSA P-256 | You want smaller tokens and modern cryptography with wide support. |
| `EdDSA` | Ed25519 | Your stack supports it and you want strong, modern signatures. |

The key question with JWS is not “which algorithm is best?” It is “who needs to verify the token, and how do they get the key?”

With `HS256`, everyone who can verify a token can also mint one. That is fine inside a single service or a tightly controlled pair of services. It is a poor fit for a public API where dozens of consumers need to verify tokens but should not be able to create them.

With asymmetric algorithms (`RS256`, `ES256`, `EdDSA`), the signer keeps the private key and publishes the public key. Verifiers fetch the public key from a JWKS endpoint and use the `kid` in the token header to select the right one.

Here is the signing and verification flow with [`jose`](https://github.com/panva/jose), a modern JavaScript implementation:

```js
import { SignJWT, jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET)

const token = await new SignJWT({ role: 'admin' })
  .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
  .setSubject('user_123')
  .setIssuer('https://api.example.com')
  .setAudience('https://app.example.com')
  .setIssuedAt()
  .setExpirationTime('15m')
  .sign(secret)

const { payload, protectedHeader } = await jwtVerify(token, secret, {
  issuer: 'https://api.example.com',
  audience: 'https://app.example.com',
  algorithms: ['HS256'],
})
```

Three details matter more than the syntax:

1. **Pin the algorithm.** Passing `algorithms: ['HS256']` prevents an attacker from swapping the header to an unexpected algorithm and exploiting a verifier that trusts whatever the token says.
2. **Validate the claims.** A valid signature is not enough. Check `iss`, `aud`, `exp`, and `nbf` against the context you expect. A token minted for one audience should not work for another.
3. **Keep lifetimes short.** Access tokens are not sessions. Fifteen minutes is a common ceiling; refresh tokens handle the long-lived part with rotation and revocation.

## JWE: encrypted tokens

A JWE adds confidentiality. The payload is encrypted, so the claims are not visible to intermediaries or to anyone who happens to hold the token.

Compact JWE serialization has five parts:

```plaintext
base64url(protected header) .
base64url(encrypted key) .
base64url(initialization vector) .
base64url(ciphertext) .
base64url(authentication tag)
```

That is why a JWE looks longer and has more dots than a JWS. The protected header describes both the key-management algorithm (`alg`) and the content-encryption algorithm (`enc`). For example: `RSA-OAEP-256` for key wrapping and `A256GCM` for authenticated encryption.

A minimal encryption and decryption flow with `jose`:

```js
import { CompactEncrypt, compactDecrypt } from 'jose'

const claims = new TextEncoder().encode(
  JSON.stringify({ sub: 'user_123', role: 'admin' }),
)

const jwe = await new CompactEncrypt(claims)
  .setProtectedHeader({ alg: 'RSA-OAEP-256', enc: 'A256GCM' })
  .encrypt(publicKey)

const { plaintext } = await compactDecrypt(jwe, privateKey)
const decoded = JSON.parse(new TextDecoder().decode(plaintext))
```

JWE is the right tool when the claims themselves are sensitive: internal identifiers, entitlement data, short-lived secrets that must cross a boundary, or tokens that pass through infrastructure you do not fully trust.

It is usually **not** the right default for browser sessions. Encrypting a cookie does not solve revocation, XSS, or CSRF. It adds key-management complexity, larger tokens, and a new class of failure modes. Use it when confidentiality is an actual requirement, not because it sounds more secure.

<div class="callout">
  <p class="callout-label">Rule of thumb</p>
  <p>Use JWS when services need to verify claims without a shared session store. Use JWE when the claims themselves are sensitive. Use an opaque session when immediate revocation matters more than statelessness.</p>
</div>

## Nested JWTs: sign first, then encrypt

A nested JWT puts a signed JWT inside an encrypted JWE. The inner JWS provides end-to-end integrity; the outer JWE provides confidentiality. Intermediaries can see the outer envelope but not the claims inside.

The outer JWE header usually sets `cty: "JWT"` to signal that the plaintext is itself a JWT. The inner token keeps its own `iss`, `aud`, and `exp`, so the receiver can validate it independently of the encryption layer.

Nested tokens are useful when:

- A gateway needs to route or inspect the outer envelope but must not read the claims.
- Multiple services need to verify who issued the claims, while the payload stays confidential in transit.
- You need both a signature and encryption, and you cannot rely on transport security alone.

They are also easy to overuse. Every layer adds keys, rotation rules, debugging friction, and failure modes. If TLS already protects the transport and the receiver is trusted, a plain JWS is usually enough.

## The rest of the family

JWT sits inside a wider set of standards called **JOSE** (JSON Object Signing and Encryption):

- **JWA** (RFC 7518) defines the algorithms, such as `HS256`, `RS256`, `ES256`, and `A256GCM`.
- **JWK** (RFC 7517) defines how keys are represented as JSON.
- **JWKS** is a published set of public keys, usually served at `/.well-known/jwks.json`, so verifiers can rotate keys without redeploying.
- **JWS** (RFC 7515) defines signing.
- **JWE** (RFC 7516) defines encryption.
- **JWT** (RFC 7519) defines the claims container that JWS and JWE carry.

A useful comparison:

| Format | Confidentiality | Integrity | Best fit |
| --- | --- | --- | --- |
| JWS | No | Yes | Access tokens, ID tokens, service-to-service calls |
| JWE | Yes | Yes | Sensitive claims, tokens crossing untrusted layers |
| Nested JWT | Yes | Yes | Sign then encrypt when both properties are required |
| Opaque session | N/A | Server-side | Browser sessions, instant revocation |

Two related alternatives are worth knowing:

- **PASETO** is a versioned token format designed with safer defaults and fewer algorithm choices. It is a good option when you control both ends and want to avoid the JOSE algorithm matrix.
- **Opaque session IDs** store state on the server. They are trivial to revoke and do not leak claims, but they require a session store and a lookup on every request. For many browser applications, that trade-off is still excellent.

## The security checklist

Most JWT incidents are not caused by broken cryptography. They come from trusting a token too early, validating the wrong thing, or treating a stateless token as a session.

- **Reject `alg: none`.** Never let the token choose an unprotected mode.
- **Pin allowed algorithms.** Do not let the header dictate an algorithm your verifier did not expect.
- **Validate `iss` and `aud`.** A token for another service is not valid for yours.
- **Check `exp` and `nbf` with a small clock skew.** A few seconds of tolerance is normal; minutes are not.
- **Use `kid` and JWKS for rotation.** Publish public keys, cache them with a sensible TTL, and handle unknown key IDs gracefully.
- **Never decode and trust.** Decoding is for debugging. Verification happens before any claim is used.
- **Keep tokens small.** Cookies and headers have size limits. Do not turn a JWT into a database row.
- **Do not store secrets in the payload.** Signed tokens are readable. Use JWE if confidentiality is required.
- **Store browser tokens carefully.** Prefer `HttpOnly`, `Secure`, `SameSite` cookies over `localStorage` for long-lived credentials.
- **Plan revocation.** Short access-token lifetimes plus refresh-token rotation, a token version, a denylist, or opaque sessions. Pick one and document it.
- **Protect JWE private keys.** Encryption is only as strong as the key handling around it.
- **Log verification failures, not token contents.** Tokens often contain personal data; do not leak them into logs.

## A decision guide

Start with the threat model, not the library.

**You need stateless authorization across services.**
Use a JWS access token with a short lifetime, a clear `aud`, and a JWKS-based verification path. Add refresh-token rotation if users need long sessions.

**The claims are sensitive.**
Use JWE, or a nested JWT if you also need the inner token to be independently signed and verifiable. Keep the key-management story simple and auditable.

**You need immediate revocation.**
Use an opaque session ID backed by a server-side store. A JWT can be revoked with a denylist or a version claim, but at that point you have reintroduced state. Be honest about the trade-off.

**You are integrating with an identity provider.**
You are probably consuming an OIDC ID token, which is a JWS. Validate it with the provider’s JWKS, check `iss`, `aud`, `exp`, and the nonce where applicable.

**You need to pass a few claims through a trusted chain.**
A JWS is usually enough. Keep the payload minimal and give each service a narrow, explicit audience.

## Closing thoughts

The JWT family is not a ladder where JWE is “more secure” than JWS. They solve different problems. A signed token protects integrity; an encrypted token protects confidentiality; a nested token combines both at the cost of complexity.

The safest token is usually the one with the smallest scope, the shortest lifetime, and the clearest revocation story. Everything else is a detail — important, but secondary.

If you take one thing from this article, make it this: **a JWT is a container, and the variant you choose is the security model**. Decide what you need to protect before you decide which token to mint.

## Further reading

- [RFC 7519 — JSON Web Token (JWT)](https://www.rfc-editor.org/rfc/rfc7519)
- [RFC 7515 — JSON Web Signature (JWS)](https://www.rfc-editor.org/rfc/rfc7515)
- [RFC 7516 — JSON Web Encryption (JWE)](https://www.rfc-editor.org/rfc/rfc7516)
- [RFC 7517 — JSON Web Key (JWK)](https://www.rfc-editor.org/rfc/rfc7517)
- [RFC 7518 — JSON Web Algorithms (JWA)](https://www.rfc-editor.org/rfc/rfc7518)
- [OWASP — JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [jose — JavaScript JOSE implementation](https://github.com/panva/jose)
