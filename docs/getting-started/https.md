---
id: https
title: HTTPS
sidebar_label: HTTPS
sidebar_position: 6
---

# HTTPS

The Docker setup puts homeCore's web app behind **https on port 8443** from the
first start: open `https://<this machine>:8443`. The plain address,
`http://<this machine>:3001`, keeps working for wall tablets and bookmarks
that already use it.

https keeps sign-ins and everything else on the page from being read on your
network, and browsers allow some things only on https pages.

The `proxy` container (Caddy, `ghcr.io/homecore-io/hc-proxy`) does this. Its
settings go in the `.env` file next to `compose.yml`. After changing one, run
`docker compose up -d` again.

## Which certificate

| `HC_TLS_MODE` | Certificate | Browser warning | You need |
|---|---|---|---|
| `self-signed` (default) | One homeCore makes for itself | Until each device trusts it | Nothing |
| `dns` | Let's Encrypt, renewed on its own | None | A domain name and a DNS provider's API token |
| `http` | Let's Encrypt, renewed on its own | None | A domain name, and port 80 open to the internet |
| `files` | Your own | Depends on who made it | A certificate and key, renewed by you |

For a house that only you reach, `dns` is the one to aim for: a real
certificate, nothing open to the internet, and it keeps renewing itself.
Until then, `self-signed` encrypts everything.

## Self-signed (the default)

homeCore makes one certificate at first start, for:

- this machine's name, and that name with `.local`
- `homecore.local` and `localhost`
- this machine's IPv4 addresses
- anything listed in `HC_ADDRESSES`, such as `HC_ADDRESSES=house.lan,fd00::5`

It can only vouch for those names. It isn't a certificate authority for other
sites, even if its key were copied.

Browsers warn the first time ("Your connection is not private"). You can click
through the warning, or trust the certificate on each device once to make it
go away.

**Check it's yours.** Before clicking through or trusting it, compare its
fingerprint with the one in the proxy's log:

```bash
docker logs hc-proxy 2>&1 | grep fingerprint
```

In Chrome or Safari, the fingerprint is under the padlock (or the warning)
› certificate details, as **SHA-256**.

**Give the machine a fixed address.** The certificate is remade when the
machine gets an address it doesn't hold, and each device then has to trust
the new one. Reserving the address in your router (a DHCP reservation)
avoids that. The certificate is also renewed 30 days before it runs out,
every two years or so.

### Trusting it on a device

Download it from `https://<this machine>:8443/.well-known/homecore/certificate.crt`,
then:

- **iPhone and iPad:**
  1. Open the link in Safari and allow the download.
  2. Settings › **Profile Downloaded** › Install.
  3. Settings › General › About › **Certificate Trust Settings**: turn the
     homeCore certificate on.
- **Android:** Settings › Security › More security settings › Encryption and
  credentials › **Install a certificate** › CA certificate, then pick the
  file. The menu names differ a little between phones.
- **Mac:**
  1. Open the file. Keychain Access adds it to the login keychain.
  2. Double-click it there, open **Trust**, and set "When using this
     certificate" to **Always Trust**.
- **Windows:**
  1. Open the file and choose **Install Certificate**.
  2. Pick Current User, then "Place all certificates in the following store".
  3. Choose **Trusted Root Certification Authorities**.
- **Firefox** on Linux keeps its own list: Settings › Privacy & Security ›
  Certificates › View Certificates › Authorities › Import.

## Let's Encrypt through your DNS provider (`dns`)

Let's Encrypt asks for proof that you own the domain. The proxy gives it by
adding a record at your DNS provider. Nothing has to reach your house from the
internet, and the domain can point at the machine's home address, such as
`10.0.0.20`.

1. Get a domain. A name from DuckDNS is free. Any domain at a supported
   provider works.
2. At the provider, point the name (an A record) at this machine's home
   address.
3. Make an API token that can edit the domain's DNS records. For
   Cloudflare, give it Zone › DNS › Edit on that one zone.
4. In `.env`:

   ```bash
   HC_TLS_MODE=dns
   HC_DOMAIN=home.example.com
   HC_DNS_PROVIDER=cloudflare
   HC_DNS_TOKEN=<the token>
   ```

5. Run `docker compose up -d`, then open `https://home.example.com:8443`.

| `HC_DNS_PROVIDER` | `HC_DNS_TOKEN` | Also |
|---|---|---|
| `cloudflare` | API token | |
| `duckdns` | Your DuckDNS token | |
| `desec` | API token | |
| `porkbun` | API key | `HC_DNS_SECRET`: the secret API key |
| `route53` | Not used | Add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and `AWS_REGION` to the proxy's `environment` |

The certificate renews itself. If it can't, the proxy logs why. Set
`HC_ACME_EMAIL` to have Let's Encrypt email you too.

The machine's plain addresses keep the self-signed certificate, so
`https://<address>:8443` still works with its warning.

**If the name doesn't load at home,** your router may be blocking it. Some
routers and DNS filters (Pi-hole, AdGuard) refuse a public name that points at
a home address, as protection against "DNS rebinding". Allow the domain in
that setting, or add the name as a local DNS entry on the router.

## Let's Encrypt over port 80 (`http`)

Only for a machine the internet can already reach. Forward port 80 from your
router to this machine, then set `HC_TLS_MODE=http` and `HC_DOMAIN`. To reach
it from outside, forward 8443 too. This puts homeCore's sign-in page on the
internet. Prefer `dns`, or Tailscale below.

## Your own certificate (`files`)

Put the certificate (with its chain) and key in a folder, mount it in the
proxy's `volumes` (`- ./certs:/certs:ro`), and set:

```bash
HC_TLS_MODE=files
HC_CERT_FILE=/certs/home.crt
HC_KEY_FILE=/certs/home.key
```

Replace the files before they run out: the proxy picks up new ones within
five minutes, and warns from 14 days before the end.

## Versions

The proxy has its own version numbers, apart from the app's. It gets a new
one only when the proxy itself changes, so it updates far less often than
the app. `hc-proxy:latest` is always the newest.

## Compression

Since hc-proxy v0.1.114, the app's pages, homeCore's answers and plugin
screens are compressed; a house's device list is about eight times smaller.
Live events, video and pictures pass through as they are.

## More pages behind the same certificate

`HC_PROXY_ROUTES` serves more ports, each passed to its own address, comma
separated. For ESPHome's Device Builder on this machine:

```bash
HC_PROXY_ROUTES=6443=127.0.0.1:6052
```

Then `https://<this machine>:6443` opens it, with the same certificate as the
app. See [ESPHome](../plugins/esphome.md#https-in-front-of-the-device-builder).

## From away from home: Tailscale

[Tailscale](https://tailscale.com) gives the machine a name on your own
private network, reachable from your phone anywhere, and its own trusted
certificate. On the machine:

```bash
tailscale serve --bg 3001
```

Then open `https://<machine>.<tailnet>.ts.net` on any device signed in to your
Tailscale. Turn on HTTPS for your tailnet first, in Tailscale's admin console
(DNS › HTTPS Certificates).

## Settings

| Setting | Default | |
|---|---|---|
| `HC_HTTPS_PORT` | `8443` | The https port |
| `HC_TLS_MODE` | `self-signed` | `self-signed`, `dns`, `http` or `files` |
| `HC_ADDRESSES` | | More names and addresses for the self-signed certificate |
| `HC_PROXY_ROUTES` | | More ports: `<port>=<address>:<port>`, comma separated |
| `HC_DOMAIN` | | The name for Let's Encrypt |
| `HC_DNS_PROVIDER`, `HC_DNS_TOKEN`, `HC_DNS_SECRET` | | For `dns` |
| `HC_ACME_EMAIL` | | Let's Encrypt's renewal warnings |
| `HC_HTTP_PORT` | `80` | For `http` |
| `HC_UPSTREAM` | `127.0.0.1:3001` | Where the app is, if you moved it |
| `HC_CERT_FILE`, `HC_KEY_FILE` | | For `files`, as paths inside the container |

The proxy uses host networking: it needs to see the machine's own name and
addresses. Docker Desktop on a Mac or Windows supports that from version 4.34,
with **Enable host networking** turned on in its settings.

## When something's wrong

`docker logs hc-proxy` says what the proxy did and why. A setting it can't use
stops it with a message naming the setting. A certificate it can't get or
renew is a warning in the log. `/data/public/status.json` in the container
shows the certificates being served and any problem.
