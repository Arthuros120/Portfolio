variable "domain" {
  description = "Sending domain, whose zone is served by Scaleway."
  type        = string
}

variable "dmarc_report_address" {
  description = "Address receiving DMARC aggregate reports, or empty for none."
  type        = string
  default     = ""
}
