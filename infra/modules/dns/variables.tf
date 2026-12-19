variable "domain" {
  description = "Domain registered at Scaleway (arthurhamelin.fr)."
  type        = string
}

variable "container_hostname" {
  description = "Default hostname of the production container, target of the apex ALIAS and of www."
  type        = string
}


variable "ttl" {
  description = "TTL in seconds of the web records."
  type        = number
  default     = 3600
}
