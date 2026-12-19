# The domain is registered at Scaleway, whose DNS is free for its own domains.
# The apex points to the container through an ALIAS record (a CNAME cannot
# sit at the apex).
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
