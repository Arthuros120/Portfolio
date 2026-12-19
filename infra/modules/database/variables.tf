variable "name" {
  description = "Database name."
  type        = string
}

variable "project_id" {
  description = "Scaleway project the application key may reach."
  type        = string
}

variable "max_cpu" {
  description = "vCPU ceiling of the Serverless SQL Database, which caps the bill."
  type        = number
  default     = 2
}
