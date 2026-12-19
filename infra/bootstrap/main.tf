# Run once, by hand, with local state: it creates the bucket that holds the
# state of the other configurations.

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
