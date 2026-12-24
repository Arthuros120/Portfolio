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
