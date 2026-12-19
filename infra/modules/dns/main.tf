# The domain stays registered at OVHcloud, but its zone is served by Scaleway:
# the apex must point to a container hostname, which needs an ALIAS record,
# and the OVHcloud zone has no ALIAS type.
resource "ovh_domain_name_servers" "this" {
  domain = var.domain

  dynamic "servers" {
    for_each = var.scaleway_nameservers
    content {
      host = servers.value
    }
  }
}

resource "scaleway_domain_record" "apex" {
  dns_zone = var.domain
  name     = ""
  type     = "ALIAS"
  data     = "${var.container_hostname}."
  ttl      = var.ttl
}

resource "scaleway_domain_record" "www" {
  dns_zone = var.domain
  name     = "www"
  type     = "CNAME"
  data     = "${var.container_hostname}."
  ttl      = var.ttl
}
