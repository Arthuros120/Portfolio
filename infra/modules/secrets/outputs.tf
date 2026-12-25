output "environment" {
  description = "The secrets by the name of their environment variable, for the container."
  sensitive   = true
  value       = local.values
}
