# Verifying signed images

> [!NOTE]
> **Coming in the next release.** Published, signed images are planned. Until then, build from source with
> `build: ./aperture`, which needs no signature check. The commands below are placeholders and will be finalised
> with the first signed release.

Signed images let you check that an image was built by the project's GitHub Actions workflow from the public source,
and not altered afterwards. Aperture plans to use [Sigstore cosign](https://docs.sigstore.dev/) with keyless
signing, so there is no long-lived key to trust or leak.

## 1. Install cosign

```sh
brew install cosign        # macOS
# or see https://docs.sigstore.dev/cosign/system_config/installation/
```

## 2. Verify the signature

```sh
cosign verify ghcr.io/anrew3/aperture:<VERSION> \
  --certificate-identity-regexp '^https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI/\.github/workflows/<RELEASE_WORKFLOW>\.yml@refs/tags/v' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

A successful check prints the verified claims, including the repository and the workflow that signed it. Any other
output means **do not run the image**.

## 3. Pin the digest

Tags can move. Digests can't. Resolve the tag you verified to its digest and use that in compose:

```sh
docker buildx imagetools inspect ghcr.io/anrew3/aperture:<VERSION> --format '{{.Manifest.Digest}}'
```

```yaml
  aperture:
    image: ghcr.io/anrew3/aperture@sha256:<DIGEST>
```

## 4. Check the build provenance (optional)

```sh
cosign verify-attestation ghcr.io/anrew3/aperture@sha256:<DIGEST> \
  --type slsaprovenance \
  --certificate-identity-regexp '^https://github.com/Anrew3/Aperture---SelfHosted-TeslaMate-Modern-UI/' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## Read-only and control-capable images

If both variants are published, they will have different tags. Make sure you verify the one you run, and check
`car_control_reason` in the health output: a read-only image reports `"not compiled in"`.
