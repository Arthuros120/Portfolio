variable "domain" {
  description = "Domain registered at OVHcloud whose DNS is delegated to Scaleway (arthurhamelin.fr)."
  type        = string
}

variable "scaleway_nameservers" {
  description = "Scaleway Domains and DNS nameservers set at the OVHcloud registrar."
  type        = list(string)
  default     = ["ns0.dom.scw.cloud", "ns1.dom.scw.cloud"]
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
