#!/usr/bin/env python3
"""Check an extracted internal IPA's provisioning profile and signing entitlements."""
import argparse
import datetime
import hashlib
import plistlib
from pathlib import Path


def verify(profile, entitlements, certificate, team, bundle, now=None):
    now = now or datetime.datetime.now(datetime.timezone.utc)
    expiry = profile.get("ExpirationDate")
    if not isinstance(expiry, datetime.datetime):
        raise ValueError("Provisioning profile has no expiration date.")
    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=datetime.timezone.utc)
    if expiry <= now:
        raise ValueError("Provisioning profile has expired.")
    if team not in profile.get("TeamIdentifier", []):
        raise ValueError("Provisioning profile belongs to a different team.")
    allowed = profile.get("Entitlements", {})
    prefixes = profile.get("ApplicationIdentifierPrefix", [])
    app_id = allowed.get("application-identifier")
    if not any(app_id == f"{prefix}.{bundle}" for prefix in prefixes):
        raise ValueError("An explicit provisioning identifier for this bundle is required.")
    if entitlements.get("application-identifier") != app_id:
        raise ValueError("Signed application identifier does not match the profile.")
    team_key = "com.apple.developer.team-identifier"
    if allowed.get(team_key) != team or entitlements.get(team_key) != team:
        raise ValueError("Signed team entitlement does not match the profile.")
    if entitlements.get("get-task-allow", False) and not allowed.get("get-task-allow", False):
        raise ValueError("Signed debugging entitlement exceeds the profile.")
    certs = profile.get("DeveloperCertificates", [])
    fingerprint = hashlib.sha256(certificate).digest()
    if not certificate or not any(isinstance(cert, bytes) and hashlib.sha256(cert).digest() == fingerprint for cert in certs):
        raise ValueError("Signing certificate is not included in the provisioning profile.")


def main():
    parser = argparse.ArgumentParser()
    for name in ("profile", "entitlements", "certificate", "team", "bundle"):
        parser.add_argument("--" + name, required=True)
    args = parser.parse_args()
    try:
        with open(args.profile, "rb") as stream:
            profile = plistlib.load(stream)
        with open(args.entitlements, "rb") as stream:
            entitlements = plistlib.load(stream)
        verify(profile, entitlements, Path(args.certificate).read_bytes(), args.team, args.bundle)
    except (OSError, ValueError, TypeError, plistlib.InvalidFileException) as error:
        parser.exit(1, f"Provisioning verification failed. {error}\n")
    print("Provisioning profile, signed entitlements and certificate verified.")


if __name__ == "__main__":
    main()
