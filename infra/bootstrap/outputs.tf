output "state_bucket" {
  description = "Bucket to write in the backend blocks."
  value       = scaleway_object_bucket.state.name
}
