# Run once, by hand, with local state: it creates what the other
# configurations need before they can start.

# Versioned, so a broken apply can be rolled back to the previous state.
resource "scaleway_object_bucket" "state" {
  name = var.state_bucket

  versioning {
    enabled = true
  }

  lifecycle_rule {
    id      = "expire-old-states"
    enabled = true
    noncurrent_version_expiration {
      noncurrent_days = 90
    }
  }
}

# Proves to Scaleway that the domain is ours, before the zone is delegated.
resource "ovh_domain_zone_record" "scaleway_challenge" {
  zone      = var.domain
  subdomain = "_scaleway-challenge"
  fieldtype = "TXT"
  ttl       = 300
  target    = "\"${var.scaleway_challenge}\""
}
