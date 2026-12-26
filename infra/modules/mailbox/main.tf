# Mailbox of the domain, hosted by iCloud+ (Custom Email Domain): the records Apple's setup asks for.
# TXT values without quotes, as Scaleway expects them; host names with their final dot.
resource "scaleway_domain_record" "verification" {
  dns_zone = var.domain
  name     = ""
  type     = "TXT"
  data     = "apple-domain=${var.apple_domain_token}"
  ttl      = var.ttl
}

# One SPF record per domain is allowed: another sender at the apex joins this list.
resource "scaleway_domain_record" "spf" {
  dns_zone = var.domain
  name     = ""
  type     = "TXT"
  data     = "v=spf1 ${join(" ", [for sender in var.spf_includes : "include:${sender}"])} ~all"
  ttl      = var.ttl
}

resource "scaleway_domain_record" "mx" {
  for_each = toset(["mx01.mail.icloud.com.", "mx02.mail.icloud.com."])

  dns_zone = var.domain
  name     = ""
  type     = "MX"
  data     = each.value
  priority = 10
  ttl      = var.ttl
}

resource "scaleway_domain_record" "dkim" {
  dns_zone = var.domain
  name     = "sig1._domainkey"
  type     = "CNAME"
  data     = "sig1.dkim.${var.domain}.at.icloudmailadmin.com."
  ttl      = var.ttl
}

# Spec 22: DMARC starts at p=none until a test mail shows SPF and DKIM aligned, then moves to quarantine: seen at Gmail on 2026-12-26.
resource "scaleway_domain_record" "dmarc" {
  dns_zone = var.domain
  name     = "_dmarc"
  type     = "TXT"
  data     = "v=DMARC1; p=${var.dmarc_policy}"
  ttl      = var.ttl
}
