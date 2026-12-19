variable "project_id" {
  description = "Scaleway project holding the portfolio."
  type        = string
}

variable "state_bucket" {
  description = "Globally unique name of the bucket holding the Terraform states."
  type        = string
  default     = "arthurhamelin-tfstate"
}

variable "domain" {
  description = "Domain registered at OVHcloud."
  type        = string
  default     = "arthurhamelin.fr"
}

variable "scaleway_challenge" {
  description = "Token shown by Scaleway Domains and DNS when the domain is added as external (Manage as external)."
  type        = string
}
