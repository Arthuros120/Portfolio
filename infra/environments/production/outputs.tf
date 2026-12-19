output "url" {
  description = "Canonical URL of the site."
  value       = "https://${var.domain}"
}

output "container_hostname" {
  description = "Scaleway hostname of the container, reachable before the DNS delegation."
  value       = module.site.default_hostname
}
