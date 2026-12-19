---
title: "Infrastructure as code on Scaleway"
labels: [phase-6, chore]
milestone: "Lot 1"
depends_on: []
branch: chore/106-infrastructure
---

# Infrastructure as code on Scaleway

**Goal.** Describe the hosting of the site as Terraform code in `infra/`, so the infrastructure is reviewed, versioned and shown like the rest of the code (Arthur, 2026-12-19: Scaleway serverless, chosen after a benchmark that counted the showcase value of the Terraform).

**Specs:** GLOBAL, 15, 17 (in `docs/specs/`). **Depends on:** none to write it; applying it needs #47 and #48.

## Scope
- `infra/bootstrap`: state bucket (Scaleway Object Storage, versioned) and the ownership record of the domain
- `infra/modules`: `site` (Serverless Container from the GHCR image), `dns` (zone delegated from OVHcloud to Scaleway, ALIAS on the apex), `database` (Serverless SQL Database + IAM key, lot 2), `email` (Transactional Email + SPF, DKIM, DMARC, lot 2)
- `infra/environments`: `production` (arthurhamelin.fr, www) and `staging` (staging.arthurhamelin.fr, not indexed)
- Workflow `terraform.yml`, only on changes under `infra/`: fmt, validate, TFLint, Trivy; plan commented on PRs; apply only on `main`, behind the `production` environment approval
- Specs: GLOBAL and 15 no longer send deployment to a separate repository; 17 names the host

## Acceptance criteria
- [ ] `terraform validate`, `tflint` and `trivy config` pass on every configuration
- [ ] Nothing is applied without Arthur's request (plan rule: nothing is published without his explicit request)
- [ ] No secret in the repository: state in the bucket, keys in GitHub secrets

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (`chore(infra): describe the hosting on Scaleway in Terraform (#106)`), closing it.
