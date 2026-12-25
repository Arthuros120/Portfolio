locals {
  connection_urls = {
    for account in keys(local.accounts) : account => format(
      "postgres://%s:%s@%s",
      scaleway_iam_application.this[account].id,
      scaleway_iam_api_key.this[account].secret_key,
      trimprefix(scaleway_sdb_sql_database.this.endpoint, "postgres://"),
    )
  }
}

output "connection_url" {
  description = "PostgreSQL URL for the Nitro server, credentials included."
  sensitive   = true
  value       = local.connection_urls.site
}

output "migration_url" {
  description = "PostgreSQL URL for the migrations, credentials included. Never given to the container."
  sensitive   = true
  value       = local.connection_urls.migrations
}
