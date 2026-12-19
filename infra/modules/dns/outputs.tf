output "zone" {
  description = "DNS zone managed by Scaleway, reused by the email module."
  value       = var.domain
}
