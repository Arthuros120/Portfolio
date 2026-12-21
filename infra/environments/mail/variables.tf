variable "project_id" {
  description = "Scaleway project holding the portfolio."
  type        = string
}

variable "domain" {
  description = "Domain whose zone is served by Scaleway."
  type        = string
  default     = "arthurhamelin.fr"
}
