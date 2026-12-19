output "default_hostname" {
  description = "Scaleway hostname of the container, target of the ALIAS and CNAME records."
  value       = trimprefix(scaleway_container.this.public_endpoint, "https://")
}

output "container_id" {
  description = "Container identifier, used by the release workflow to roll out a new image."
  value       = scaleway_container.this.id
}
