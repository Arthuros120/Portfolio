# Transactional Email (TEM) sends the private area's mails (sign-in links,
# generated documents). Records are written here rather than by autoconfig,
# so the whole zone reads in one place.
resource "scaleway_tem_domain" "this" {
  name       = var.domain
  accept_tos = true
  autoconfig = false
}

resource "scaleway_domain_record" "spf" {
  dns_zone = var.domain
  name     = ""
  type     = "TXT"
  data     = scaleway_tem_domain.this.spf_value
  ttl      = 3600
}

resource "scaleway_domain_record" "dkim" {
  dns_zone = var.domain
  name     = scaleway_tem_domain.this.dkim_name
  type     = "TXT"
  data     = scaleway_tem_domain.this.dkim_config
  ttl      = 3600
}

resource "scaleway_domain_record" "dmarc" {
  dns_zone = var.domain
  name     = scaleway_tem_domain.this.dmarc_name
  type     = "TXT"
  data = var.dmarc_report_address == "" ? scaleway_tem_domain.this.dmarc_config : format(
    "%s; rua=mailto:%s", scaleway_tem_domain.this.dmarc_config, var.dmarc_report_address,
  )
  ttl = 3600
}

# The domain receives no mail: its MX points to Scaleway's blackhole, which
# TEM checks for a good sending reputation.
# TODO lot 2: the domain now receives mail through iCloud (modules/mailbox), so
# this MX and the SPF above must merge with that module's records first.
resource "scaleway_domain_record" "mx" {
  dns_zone = var.domain
  name     = ""
  type     = "MX"
  data     = scaleway_tem_domain.this.mx_config
  priority = scaleway_tem_domain.this.mx_priority
  ttl      = 3600
}

resource "scaleway_tem_domain_validation" "this" {
  domain_id = scaleway_tem_domain.this.id
  timeout   = 600

  depends_on = [
    scaleway_domain_record.spf,
    scaleway_domain_record.dkim,
    scaleway_domain_record.dmarc,
    scaleway_domain_record.mx,
  ]
}
