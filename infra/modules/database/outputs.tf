output "connection_url" {
  description = "PostgreSQL URL for the Nitro server, credentials included."
  sensitive   = true
  value = format(
    "postgres://%s:%s@%s",
    scaleway_iam_application.site.id,
    scaleway_iam_api_key.site.secret_key,
    trimprefix(scaleway_sdb_sql_database.this.endpoint, "postgres://"),
  )
}
