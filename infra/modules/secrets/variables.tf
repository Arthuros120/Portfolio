variable "path" {
  description = "Folder of the secrets in Secret Manager (for example /portfolio-production)."
  type        = string
}

variable "generated" {
  description = "Secrets drawn here, by the name of their environment variable, each with its generation: raising the number draws a new value."
  type        = map(number)
}

variable "provided" {
  description = "Secrets that come from elsewhere, by the name of their environment variable."
  type        = map(string)
  sensitive   = true
  default     = {}
}
