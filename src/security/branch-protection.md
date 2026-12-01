# Branch protection for forks

Running your own fork is a good way to pin exactly the code you trust. Protect it, so a stolen token or a careless
merge can't change what runs next to your car's data.

## Recommended rules for `main`

| Rule | Why |
|---|---|
| Require a pull request before merging | No direct pushes, even from you |
| Require status checks: `secret-scan` and the build/test workflow | Leaked keys and broken builds never reach `main` |
| Require branches to be up to date | Checks run against what will actually merge |
| Require signed commits | Every commit is tied to a key you control |
| Require linear history | Easy to audit and to revert |
| Block force pushes and deletions | History can't be rewritten |
| Do not allow bypassing the above | Applies to admins too |

## Apply them with `gh`

```sh
gh api -X PUT repos/<YOUR_USER>/<YOUR_FORK>/branches/main/protection \
  -H "Accept: application/vnd.github+json" \
  --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["gitleaks"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON

gh api -X POST repos/<YOUR_USER>/<YOUR_FORK>/branches/main/protection/required_signatures
```

Add the names of your other workflow jobs to `contexts` once they have run at least once.

## Repository settings

- **Secret scanning and push protection:** *Settings → Code security* → turn both on.
- **Dependabot alerts and security updates:** on.
- **Actions → General → Workflow permissions:** *Read repository contents*. Grant `write` per job only where needed.
- **Actions → General → Allow actions:** only GitHub-created and verified actions, or an explicit list.
- **Pin actions by commit SHA** in your workflows, not by tag.

## Watch the security-sensitive paths

Add a `CODEOWNERS` file so changes here always need your review:

```text
/backend/src/egress.rs      @<YOUR_USER>
/backend/clippy.toml        @<YOUR_USER>
/backend/src/auth.rs        @<YOUR_USER>
/backend/src/proxy_auth.rs  @<YOUR_USER>
/backend/src/cf_access.rs   @<YOUR_USER>
/backend/src/control/       @<YOUR_USER>
/deploy/                    @<YOUR_USER>
/Dockerfile                 @<YOUR_USER>
/.github/                   @<YOUR_USER>
/.gitleaks.toml             @<YOUR_USER>
```

Then turn on *Require review from Code Owners* in the branch rule.

## Keep the secret scanner on

The main repository ships a gitleaks pre-commit hook and a CI workflow. Keep both in your fork:

```sh
brew install gitleaks
git config core.hooksPath .githooks
```

Never commit with `--no-verify`.
