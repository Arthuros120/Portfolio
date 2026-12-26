# Mail of the domain, apart from the site: its own state, applied by hand, never touched by a site deployment.
module "mailbox" {
  source = "../../modules/mailbox"

  domain             = var.domain
  apple_domain_token = "eYGDXsdt3fuQcwh0"
  spf_includes       = ["icloud.com", "mx.ovh.com"]
  dmarc_policy       = "quarantine"
}

# OVHcloud sends the site's outgoing mail from the domain (Spec 22); iCloud keeps receiving it. Its ownership check
# asks for this record. The MX stay at iCloud although its console reports them as wrong.
resource "scaleway_domain_record" "ovh_verification" {
  dns_zone = var.domain
  name     = "ovh-zimbra-72q3xh97"
  type     = "CNAME"
  data     = "ovh.com."
  ttl      = 3600
}

# Signing keys of OVHcloud, with the values its console gives for this domain.
resource "scaleway_domain_record" "ovh_dkim" {
  for_each = {
    "ovhmo-selector-1" = "5285777"
    "ovhmo-selector-2" = "5285778"
  }

  dns_zone = var.domain
  name     = "${each.key}._domainkey"
  type     = "CNAME"
  data     = "${each.key}._domainkey.${each.value}.ox.dkim.mail.ovh.net."
  ttl      = 3600
}
