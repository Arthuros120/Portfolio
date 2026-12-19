# Same module as production, on staging.<domain>: the release is checked here
# before production moves to the same tag.
module "site" {
  source = "../../modules/site"

  name           = "portfolio-staging"
  image          = var.image
  canonical_host = local.hostname
  environment = {
    # Keeps staging out of search engines (read by the site's robots rules).
    NUXT_PUBLIC_INDEXABLE = "false"
  }
}

locals {
  hostname = "staging.${var.domain}"
}

resource "scaleway_domain_record" "staging" {
  dns_zone = var.domain
  name     = "staging"
  type     = "CNAME"
  data     = "${module.site.default_hostname}."
  ttl      = 3600
}

resource "scaleway_container_domain" "staging" {
  container_id = module.site.container_id
  hostname     = local.hostname

  depends_on = [scaleway_domain_record.staging]
}
