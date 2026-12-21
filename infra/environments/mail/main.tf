# Mail of the domain, apart from the site: its own state, applied by hand, never touched by a site deployment.
module "mailbox" {
  source = "../../modules/mailbox"

  domain             = var.domain
  apple_domain_token = "eYGDXsdt3fuQcwh0"
}
