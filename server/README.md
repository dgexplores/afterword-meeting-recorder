# Optional local processor

This service is a legacy development tool. The Afterword mobile app does not call it; production Android builds have no Internet permission, and the app processes meetings offline. Do not send institute recordings to this service.

## Local-only run

1. Install the Python dependencies and local speech models using `setup-local.sh` and the model instructions in the repository.
2. Set `PROCESSING_TOKEN` to a randomly generated value of at least 24 characters in `server/.env`.
3. Run `npm run server` from the repository root. The default `HOST=127.0.0.1` serves HTTP only on this computer.

## Network binding

Non-loopback HTTP is rejected at startup. To bind directly with HTTPS, set `HOST` to the intended interface, set `TLS_CERT_FILE` and `TLS_KEY_FILE` to certificate and private-key files, and set `PROCESSING_TOKEN`. The service enforces TLS 1.2 or newer. Keep the private key readable only by the service account. Alternatively, keep the service bound to loopback and place a maintained TLS reverse proxy on the same host.

## Not an organization service

HTTPS protects data in transit; it does not provide institute identity or per-person authorization. The endpoint uses one shared bearer token, keeps no user or access audit, does not persist uploads, and has no approved retention/deletion controls, administrative lifecycle, monitoring, backups, incident procedures, or supported mobile integration. Upload bytes are held in memory and passed to a local worker. These controls are insufficient for production or real organizational recordings. Do not deploy it beyond synthetic or otherwise approved test data until the institute defines the service owner, identity, authorization, retention, incident response, and data-processing policy and funds a security review.
