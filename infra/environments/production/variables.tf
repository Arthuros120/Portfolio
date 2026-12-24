variable "project_id" {
  description = "Scaleway project holding the portfolio."
  type        = string
}

variable "domain" {
  description = "Canonical domain of the site."
  type        = string
  default     = "arthurhamelin.fr"
}

variable "image" {
  description = "Released image of the site, pinned to its version tag."
  type        = string
}

variable "enable_private_area" {
  description = "Creates the database and the mail domain of lot 2 (private area)."
  type        = bool
  default     = false
}
