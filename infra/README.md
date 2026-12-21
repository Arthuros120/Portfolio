# Portfolio infrastructure

Terraform code that runs [arthurhamelin.fr](https://arthurhamelin.fr) on Scaleway, in Paris. The site is the Nuxt app at the root of this repository: its public pages are prerendered and served by a Nitro server, published as a container image on GHCR (#47, #48). Tool versions are in the root `mise.toml` (`mise install` at the root of the repository).

## Architecture

```mermaid
flowchart LR
  visitor((Visitor)) -->|HTTPS| dns
  subgraph scw[Scaleway, fr-par]
    dns[Domains and DNS<br/>arthurhamelin.fr<br/>ALIAS @, CNAME www]
    container[Serverless Container<br/>Nitro server, scales to zero]
    sql[(Serverless SQL Database<br/>PostgreSQL)]
    tem[Transactional Email<br/>SPF, DKIM, DMARC]
    state[(Object Storage<br/>Terraform state, versioned)]
  end
  ghcr[GHCR image<br/>released by the site repo] -->|pulled at deploy| container
  dns --> container
  container -->|IAM key, lot 2| sql
  container -->|sign-in links, lot 2| tem
```

| Piece | Why |
| --- | --- |
| Serverless Container | Runs the image of the site, sleeps when nobody visits, costs nothing inside the free tier. |
| Domain and DNS at Scaleway | The canonical host is the bare domain, which needs an `ALIAS` record; DNS hosting is free for domains registered at Scaleway. |
| Serverless SQL Database | PostgreSQL billed per second of query, for the private area (lot 2). Off until `enable_private_area = true`. |
| Transactional Email | Mails of the private area. Off until `enable_private_area = true`. |
| Object Storage | Remote state, versioned, locked with a lock file. |

Security headers are set by the Nitro server inside the image, not here.

## Layout

```
bootstrap/                 one-off: state bucket
modules/site/              namespace + container
modules/dns/               web records (ALIAS @, CNAME www)
modules/database/          Serverless SQL Database + IAM application and key
modules/email/             TEM domain + SPF, DKIM, DMARC, MX records
modules/mailbox/           iCloud+ mailbox: verification, SPF, MX, DKIM records
environments/production/   arthurhamelin.fr and www
environments/staging/      staging.arthurhamelin.fr, same module, not indexed
environments/mail/         the domain's mailbox records, own state, applied by hand
```

## First setup

1. Create a Scaleway project and an API key.
2. Transfer `arthurhamelin.fr` to Scaleway Domains and DNS (auth code from the previous registrar), then set its name servers to Scaleway's.
3. `cd infra/bootstrap && terraform init && terraform apply -var project_id=…`: creates the state bucket.
4. Once the transfer is done: `cd infra/environments/production`, copy `terraform.tfvars.example` to `terraform.tfvars`, then `terraform init && terraform plan`.
5. `terraform apply`: creates the container, the DNS records, and binds the domains.

Credentials come from the environment: `SCW_ACCESS_KEY`, `SCW_SECRET_KEY`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (the same Scaleway key, for the S3 backend).

On a Mac, keep the key in the Keychain rather than in a file or the shell history. Store it once (each command prompts for the value):

```sh
security add-generic-password -U -s portfolio-scaleway -a access_key -w
security add-generic-password -U -s portfolio-scaleway -a secret_key -w
security add-generic-password -U -s portfolio-scaleway -a project_id -w
```

Then, in each new terminal, from the repository root: `source infra/scripts/scw-env.sh`. It exports the four variables above, plus `SCW_DEFAULT_PROJECT_ID` and `TF_VAR_project_id`, so `-var project_id=…` is no longer needed. After rotating the key in the console, run the first two commands again (`-U` replaces the old value).

## Staging

`staging.arthurhamelin.fr` runs a preview image: content placeholders allowed, every page noindex (built with `SITE_INDEXABLE=false`). It is deployed by hand, never by CI:

1. Push a `preview-*` tag on the commit to preview (`git tag preview-1 && git push origin preview-1`). The **Preview** workflow pushes `ghcr.io/arthuros120/portfolio:preview-<commit>` (12 characters of the commit).
2. The GHCR package must be public: Serverless Containers only pull from public external registries.
3. From the repository root: `source infra/scripts/scw-env.sh`, then `cd infra/environments/staging && terraform init && terraform apply -var image=ghcr.io/arthuros120/portfolio:preview-<commit>`.

## Mail

The domain's mailbox is hosted by iCloud+ (Custom Email Domain). Its records live in `environments/mail`, with their own state, so a site deployment never touches them:

```sh
source infra/scripts/scw-env.sh
cd infra/environments/mail && terraform init && terraform apply
```

Before the private area (lot 2) is turned on, `modules/email` must change: a domain has one SPF record (add Transactional Email to `spf_includes` of `modules/mailbox` instead of writing a second one), and its blackhole MX would take the domain's mail away from iCloud.

## Continuous integration

`.github/workflows/terraform.yml` runs only when `infra/` changes. Every pull request runs `fmt`, `validate`, TFLint and a Trivy configuration scan, then comments the production plan. A merge to `main` applies it after approval on the `production` GitHub environment. A new release of the site is deployed by setting the `PRODUCTION_IMAGE` repository variable to the new tag, then running the workflow by hand on `main`.

## Cost

Inside the free tiers for the public site. The private area adds the database (per second of query) and mails beyond the free 300.
