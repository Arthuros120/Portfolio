variable "project_id" {
  description = "Scaleway project holding the portfolio."
  type        = string
}

variable "state_bucket" {
  description = "Globally unique name of the bucket holding the Terraform states."
  type        = string
  default     = "arthurhamelin-tfstate"
}
