output "url" {
  description = "Canonical URL of the site."
  value       = "https://${var.domain}"
}

output "container_hostname" {
  description = "Scaleway hostname of the container, reachable before the DNS delegation."
  value       = module.site.default_hostname
}

output "migration_url" {
  description = "PostgreSQL URL of the migrations, read by the deployment. Empty while the private area is off."
  sensitive   = true
  value       = var.enable_private_area ? module.database[0].migration_url : ""
}
