module "database" {
  source = "../../modules/database"
  count  = var.enable_private_area ? 1 : 0

  name       = "portfolio"
  project_id = var.project_id
}

module "site" {
  source = "../../modules/site"

  name           = "portfolio-production"
  image          = var.image
  canonical_host = var.domain
  secret_environment = var.enable_private_area ? {
    DATABASE_URL = module.database[0].connection_url
  } : {}
}

module "dns" {
  source = "../../modules/dns"

  domain             = var.domain
  container_hostname = module.site.default_hostname
}

module "email" {
  source = "../../modules/email"
  count  = var.enable_private_area ? 1 : 0

  domain = module.dns.zone
}

# Custom domains last: Scaleway issues their certificates through an HTTP-01
# challenge, which needs the DNS records in place.
resource "scaleway_container_domain" "this" {
  for_each = toset([var.domain, "www.${var.domain}"])

  container_id = module.site.container_id
  hostname     = each.value

  depends_on = [module.dns]
}
