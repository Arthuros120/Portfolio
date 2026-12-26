module "database" {
  source = "../../modules/database"
  count  = var.enable_private_area ? 1 : 0

  name       = "portfolio"
  project_id = var.project_id
  min_cpu    = var.database_min_cpu
}

# Secrets of the private area (Spec 21). infra/README.md says how to rotate each.
module "secrets" {
  source = "../../modules/secrets"
  count  = var.enable_private_area ? 1 : 0

  path = "/portfolio-production"
  generated = {
    NUXT_APP_SECRET   = 1
    NUXT_IP_HASH_KEY  = 1
    NUXT_PURGE_SECRET = 1
  }
  provided = merge(
    {
      NUXT_DATABASE_URL    = module.database[0].connection_url
      NUXT_SUPPRESSION_KEY = random_password.suppression_key[0].result
    },
    var.private_area_secrets,
  )
}

# Apart from the others because it must outlive them all: without it, the addresses that objected can no longer be
# recognised, and would be written to again.
resource "random_password" "suppression_key" {
  count = var.enable_private_area ? 1 : 0

  length  = 64
  special = false

  lifecycle {
    prevent_destroy = true
  }
}

module "site" {
  source = "../../modules/site"

  name               = "portfolio-production"
  image              = var.image
  canonical_host     = var.domain
  secret_environment = var.enable_private_area ? module.secrets[0].environment : {}
  # The mailbox at OVHcloud the e-mails leave from (Spec 22). Its password is NUXT_MAIL_PASSWORD, in private_area_secrets.
  environment = var.enable_private_area ? {
    NUXT_MAIL_FROM = "bonjour@${var.domain}"
    NUXT_MAIL_HOST = "ssl0.ovh.net"
  } : {}
  enable_purge = var.enable_private_area
  purge_secret = var.enable_private_area ? module.secrets[0].environment["NUXT_PURGE_SECRET"] : ""
}

module "dns" {
  source = "../../modules/dns"

  domain             = var.domain
  container_hostname = module.site.default_hostname
}

# Custom domains last: Scaleway issues their certificates through an HTTP-01
# challenge, which needs the DNS records in place.
resource "scaleway_container_domain" "this" {
  for_each = toset([var.domain, "www.${var.domain}"])

  container_id = module.site.container_id
  hostname     = each.value

  depends_on = [module.dns]
}
