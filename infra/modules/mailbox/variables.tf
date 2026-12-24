variable "domain" {
  description = "Domain whose mail iCloud+ receives; its zone is served by Scaleway."
  type        = string
}

variable "apple_domain_token" {
  description = "Token of the apple-domain verification record, from Apple's setup mail. Public once in DNS."
  type        = string
}

variable "spf_includes" {
  description = "Senders allowed by the SPF record."
  type        = list(string)
  default     = ["icloud.com"]
}

variable "ttl" {
  description = "Time to live of the records, in seconds."
  type        = number
  default     = 3600
}

variable "dmarc_policy" {
  description = "DMARC policy: none while checking alignment, then quarantine (Spec 22)."
  type        = string
  default     = "none"

  validation {
    condition     = contains(["none", "quarantine", "reject"], var.dmarc_policy)
    error_message = "dmarc_policy is none, quarantine or reject."
  }
}
