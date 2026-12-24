output "smtp_host" {
  description = "SMTP host of Scaleway TEM (the site may also use the HTTP API)."
  value       = scaleway_tem_domain.this.smtp_host
}

output "domain_id" {
  description = "TEM domain identifier."
  value       = scaleway_tem_domain.this.id
}
