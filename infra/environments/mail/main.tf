# Mail of the domain, apart from the site: its own state, applied by hand, never touched by a site deployment.
module "mailbox" {
  source = "../../modules/mailbox"

  domain             = var.domain
  apple_domain_token = "eYGDXsdt3fuQcwh0"
}

# OVHcloud sends the site's outgoing mail from the domain (Spec 22); iCloud keeps receiving it. Its ownership check
# asks for this record. SPF and DKIM for OVHcloud follow with the values its console gives.
resource "scaleway_domain_record" "ovh_verification" {
  dns_zone = var.domain
  name     = "ovh-zimbra-72q3xh97"
  type     = "CNAME"
  data     = "ovh.com."
  ttl      = 3600
}
