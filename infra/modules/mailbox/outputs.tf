output "spf" {
  description = "SPF value written at the apex."
  value       = scaleway_domain_record.spf.data
}
