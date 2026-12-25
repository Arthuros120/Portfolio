variable "name" {
  description = "Database name."
  type        = string
}

variable "project_id" {
  description = "Scaleway project the application key may reach."
  type        = string
}

variable "postgresql_version" {
  description = "Major version of PostgreSQL, the one of compose.yaml and of the tests."
  type        = string
  default     = "16"
}

variable "min_cpu" {
  description = "vCPU kept awake. 0 lets the database sleep when idle: free, but the first query then waits a few seconds."
  type        = number
  default     = 0
}

variable "max_cpu" {
  description = "vCPU ceiling of the Serverless SQL Database, which caps the bill."
  type        = number
  default     = 2
}
