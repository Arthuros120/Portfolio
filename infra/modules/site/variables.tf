variable "name" {
  description = "Name shared by the namespace and the container (for example portfolio-production)."
  type        = string
}

variable "image" {
  description = "Full image reference published by the site repository, pinned to a version tag (ghcr.io/arthuros120/portfolio:1.0.0)."
  type        = string
}

variable "canonical_host" {
  description = "Canonical hostname of the site (no scheme), used for absolute URLs."
  type        = string
}

variable "min_scale" {
  description = "Instances kept warm. 0 lets the container sleep when nobody visits (cold start on the next visit)."
  type        = number
  default     = 0
}

variable "max_scale" {
  description = "Upper bound on instances, which caps the bill during a traffic spike."
  type        = number
  default     = 2
}

variable "memory_limit_mb" {
  description = "Memory per instance in MB. Scaleway derives the vCPU share from it."
  type        = number
  default     = 256
}

variable "environment" {
  description = "Plain environment variables passed to the Nitro server."
  type        = map(string)
  default     = {}
}

variable "secret_environment" {
  description = "Secret environment variables (database credentials, mail keys). Encrypted at rest by Scaleway, never printed."
  type        = map(string)
  default     = {}
  sensitive   = true
}

variable "enable_purge" {
  description = "Calls the purge of the personal data every night. Needs the private area and purge_secret."
  type        = bool
  default     = false
}

variable "purge_secret" {
  description = "What the nightly call sends, the NUXT_PURGE_SECRET of the container."
  type        = string
  default     = ""
  sensitive   = true
}
