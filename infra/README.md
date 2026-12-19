# Portfolio infrastructure

Terraform code that runs [arthurhamelin.fr](https://arthurhamelin.fr) on Scaleway, in Paris. The site is the Nuxt app at the root of this repository: its public pages are prerendered and served by a Nitro server, published as a container image on GHCR (#47, #48). Tool versions are in `mise.toml` (`mise install` in this folder).

## Architecture

```mermaid
flowchart LR
  visitor((Visitor)) -->|HTTPS| dns
  subgraph ovh[OVHcloud]
    registrar[Registrar<br/>arthurhamelin.fr]
  end
  subgraph scw[Scaleway, fr-par]
    dns[Domains and DNS<br/>ALIAS @, CNAME www]
    container[Serverless Container<br/>Nitro server, scales to zero]
    sql[(Serverless SQL Database<br/>PostgreSQL)]
    tem[Transactional Email<br/>SPF, DKIM, DMARC]
    state[(Object Storage<br/>Terraform state, versioned)]
  end
  ghcr[GHCR image<br/>released by the site repo] -->|pulled at deploy| container
  registrar -->|NS delegation| dns
  dns --> container
  container -->|IAM key, lot 2| sql
  container -->|sign-in links, lot 2| tem
```

| Piece | Why |
| --- | --- |
| Serverless Container | Runs the image of the site, sleeps when nobody visits, costs nothing inside the free tier. |
| DNS at Scaleway, domain at OVHcloud | The canonical host is the bare domain; it needs an `ALIAS` record, which the OVHcloud zone does not offer. |
| Serverless SQL Database | PostgreSQL billed per second of query, for the private area (lot 2). Off until `enable_private_area = true`. |
| Transactional Email | Mails of the private area. Off until `enable_private_area = true`. |
| Object Storage | Remote state, versioned, locked with a lock file. |

Security headers are set by the Nitro server inside the image, not here.

## Layout

```
bootstrap/                 one-off: state bucket, domain ownership record
modules/site/              namespace + container
modules/dns/               registrar delegation, web records
modules/database/          Serverless SQL Database + IAM application and key
modules/email/             TEM domain + SPF, DKIM, DMARC, MX records
environments/production/   arthurhamelin.fr and www
environments/staging/      staging.arthurhamelin.fr, same module, not indexed
```

## First setup

1. Create a Scaleway project and an API key; create OVHcloud API credentials limited to `/domain/arthurhamelin.fr/*`.
2. In the Scaleway console, add `arthurhamelin.fr` to Domains and DNS with **Manage as external** and copy the challenge token.
3. `cd infra/bootstrap && terraform init && terraform apply -var project_id=… -var scaleway_challenge=…`: creates the state bucket and the `_scaleway-challenge` TXT record at OVHcloud.
4. Once Scaleway shows the domain as validated: `cd infra/environments/production`, copy `terraform.tfvars.example` to `terraform.tfvars`, then `terraform init && terraform plan`.
5. `terraform apply`: delegates the zone to Scaleway, creates the container and binds the domains.

Credentials come from the environment: `SCW_ACCESS_KEY`, `SCW_SECRET_KEY`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (the same Scaleway key, for the S3 backend), `OVH_APPLICATION_KEY`, `OVH_APPLICATION_SECRET`, `OVH_CONSUMER_KEY`.

## Continuous integration

`.github/workflows/terraform.yml` runs only when `infra/` changes. Every pull request runs `fmt`, `validate`, TFLint and a Trivy configuration scan, then comments the production plan. A merge to `main` applies it after approval on the `production` GitHub environment. A new release of the site is deployed by setting the `PRODUCTION_IMAGE` repository variable to the new tag, then running the workflow by hand on `main`.

## Cost

Inside the free tiers for the public site. The private area adds the database (per second of query) and mails beyond the free 300.
