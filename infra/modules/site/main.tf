resource "scaleway_container_namespace" "this" {
  name        = var.name
  description = "Portfolio Nitro server (Nuxt hybrid rendering)."
}

resource "scaleway_container" "this" {
  name                   = var.name
  namespace_id           = scaleway_container_namespace.this.id
  image                  = var.image
  port                   = 3000
  min_scale              = var.min_scale
  max_scale              = var.max_scale
  memory_limit           = var.memory_limit_mb
  privacy                = "public"
  https_connections_only = true

  environment_variables = merge(
    {
      NODE_ENV             = "production"
      NUXT_PUBLIC_SITE_URL = "https://${var.canonical_host}"
    },
    var.environment,
  )
  secret_environment_variables = var.secret_environment

  liveness_probe {
    failure_threshold = 3
    interval          = "30s"
    timeout           = "5s"
    http {
      path = "/"
    }
  }
}

# The end of the retention of personal data (Spec 21): a container that sleeps has no clock of its own. The route answers
# 404 to whoever does not hold the secret.
resource "scaleway_container_trigger" "purge" {
  count = var.enable_purge ? 1 : 0

  container_id = scaleway_container.this.id
  name         = "${var.name}-purge"
  description  = "Deletes every night what is no longer kept."

  destination_config {
    http_path   = "/api/internal/purge"
    http_method = "post"
  }

  cron {
    schedule = "17 4 * * *"
    timezone = "Europe/Paris"
    headers  = { Authorization = "Bearer ${var.purge_secret}" }
  }
}
